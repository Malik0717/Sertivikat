import express, { type Request, type Response } from 'express';
import cookieParser from 'cookie-parser';
import crypto from 'crypto';
import fs from 'fs';
import helmet from 'helmet';
import path from 'path';
import multer from 'multer';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { pathToFileURL } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  backupDatabase,
  db,
  getSchemaVersion,
  initDatabase,
  listBackups,
  UPLOADS_DIR,
} from './server/db';
import {
  AuthenticatedRequest,
  checkLoginLockout,
  clearAuthCookies,
  clearFailedLogins,
  createSession,
  getAdminPasscodeEnv,
  hasAnyUser,
  hashPassword,
  readAuthFromRequest,
  recordFailedLogin,
  REFRESH_COOKIE_NAME,
  requireAuth,
  revokeSession,
  rotateSession,
  safeCompareStrings,
  setAuthCookies,
  verifyCsrfForCookieMutation,
  verifyPassword,
} from './server/auth';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const ALLOWED_IMAGE_MIME: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
};

const ALLOWED_SHEET_MIME = new Set([
  'text/csv',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
]);

function detectImageTypeByMagicBytes(buf: Buffer): 'image/png' | 'image/jpeg' | 'image/webp' | null {
  if (buf.length < 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png';
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_MIME[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error('Format gambar harus PNG, JPG, atau WEBP (maksimal 5 MB).'));
    }
  },
});

const sheetUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ALLOWED_SHEET_MIME.has(file.mimetype) || ext === '.csv' || ext === '.xlsx') {
      cb(null, true);
    } else {
      cb(new Error('Format file data harus CSV atau Excel (.xlsx) maksimal 10 MB.'));
    }
  },
});

function genId(prefix: string): string {
  return `${prefix}-${crypto.randomBytes(6).toString('hex')}`;
}

function genVerifyCode(): string {
  const year = new Date().getFullYear();
  const raw = crypto.randomBytes(6).toString('hex').toUpperCase();
  return `CS-${year}-${raw}`;
}

const COMMON_WEAK_PASSWORDS = new Set([
  'password',
  'password123',
  '12345678',
  '123456789',
  '1234567890',
  'admin123',
  'admin1234',
  'admin12345',
  'qwerty123',
  'qwertyuiop',
  'cetakstudio',
]);

class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function getClientIp(req: Request): string {
  return String(req.ip || req.socket.remoteAddress || 'unknown').slice(0, 80);
}

const VALID_CATEGORIES = new Set(['sertifikat', 'flyer', 'banner', 'kalender']);

export interface CreateAppOptions {
  skipInitDb?: boolean;
  disableRateLimit?: boolean;
}

export function createApp(options: CreateAppOptions = {}) {
  if (!options.skipInitDb) {
    initDatabase();
  }
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Security headers (CSP tuned for offline bundled fonts, Canvas/Blob/Data URL exports, and iframe preview compatibility)
  const isProd = process.env.NODE_ENV === 'production';
  const configuredFrameAncestors = (process.env.ALLOWED_FRAME_ANCESTORS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const frameAncestors =
    configuredFrameAncestors.length > 0
      ? ["'self'", ...configuredFrameAncestors]
      : isProd
        ? ["'self'"]
        : ["'self'", 'https://aistudio.google.com', 'https://*.google.com', 'https://*.googleusercontent.com'];
  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: false,
        directives: {
          defaultSrc: ["'self'"],
          baseUri: ["'self'"],
          objectSrc: ["'none'"],
          imgSrc: ["'self'", 'data:', 'blob:'],
          fontSrc: ["'self'", 'data:'],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: isProd ? ["'self'"] : ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
          connectSrc: ["'self'", 'data:', 'blob:'],
          workerSrc: ["'self'", 'blob:'],
          formAction: ["'self'"],
          frameAncestors,
        },
      },
      // Rely on CSP frame-ancestors instead of legacy X-Frame-Options so configured preview iframes stay compatible
      frameguard: false,
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: 'same-origin' },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: '12mb' }));

  const noopMiddleware = (_req: Request, _res: Response, next: express.NextFunction) => next();

  const apiLimiter = options.disableRateLimit
    ? noopMiddleware
    : rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 400,
        standardHeaders: true,
        legacyHeaders: false,
        message: { error: 'Terlalu banyak permintaan. Silakan coba lagi beberapa saat.' },
      });

  const authLimiter = options.disableRateLimit
    ? noopMiddleware
    : rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 40,
        standardHeaders: true,
        legacyHeaders: false,
        message: { error: 'Terlalu banyak percobaan login. Tunggu 15 menit lalu coba lagi.' },
      });

  const portalLimiter = options.disableRateLimit
    ? noopMiddleware
    : rateLimit({
        windowMs: 60 * 1000,
        max: 30,
        standardHeaders: true,
        legacyHeaders: false,
        message: { error: 'Batas pencarian verifikasi tercapai. Coba lagi dalam 1 menit.' },
      });

  app.use('/api', apiLimiter);

  // Health endpoint (non-sensitive operational check)
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, schemaVersion: getSchemaVersion() });
  });

  // Serve uploaded images safely with path boundary check
  app.get('/api/uploads/:filename', (req: Request, res: Response) => {
    const rawName = String(req.params.filename || '');
    if (!/^[a-zA-Z0-9._-]+$/.test(rawName)) {
      res.status(400).json({ error: 'Nama file tidak valid.' });
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, rawName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(403).json({ error: 'Akses file ditolak.' });
      return;
    }
    if (!fs.existsSync(resolved)) {
      res.status(404).json({ error: 'File tidak ditemukan.' });
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(resolved);
  });

  // ================= AUTH ROUTES =================
  app.get('/api/auth/status', (req: Request, res: Response) => {
    const passcodeOverride = getAdminPasscodeEnv().length > 0;
    const needsSetup = !passcodeOverride && !hasAnyUser();
    const { user } = readAuthFromRequest(req);
    res.json({
      authenticated: Boolean(user),
      user,
      needsSetup,
      passcodeOverride,
    });
  });

  app.post('/api/auth/setup', authLimiter, (req: Request, res: Response) => {
    if (!verifyCsrfForCookieMutation(req)) {
      res.status(403).json({ error: 'Permintaan lintas domain tidak diizinkan.' });
      return;
    }
    if (getAdminPasscodeEnv().length > 0) {
      res.status(400).json({ error: 'Mode ADMIN_PASSCODE aktif di server. Gunakan login biasa.' });
      return;
    }
    if (hasAnyUser()) {
      res.status(409).json({ error: 'Akun admin sudah dikonfigurasi. Silakan login.' });
      return;
    }
    const username = String(req.body?.username || 'admin').trim().toLowerCase();
    const displayName = String(req.body?.displayName || 'Admin Percetakan').trim().slice(0, 80);
    const password = String(req.body?.password || '');

    if (username.length < 3 || username.length > 40 || !/^[a-z0-9._@-]+$/.test(username)) {
      res.status(400).json({ error: 'Username harus 3-40 karakter alfanumerik.' });
      return;
    }
    if (password.length < 10 || password.length > 128) {
      res.status(400).json({ error: 'Kata sandi minimal 10 karakter.' });
      return;
    }
    if (COMMON_WEAK_PASSWORDS.has(password.toLowerCase()) || password.toLowerCase() === username) {
      res.status(400).json({ error: 'Kata sandi terlalu mudah ditebak. Gunakan kombinasi unik.' });
      return;
    }

    const id = genId('usr');
    const now = new Date().toISOString();
    const passwordHash = hashPassword(password);
    db.prepare(
      `INSERT INTO users (id, username, display_name, password_hash, role, created_at)
       VALUES (?, ?, ?, ?, 'admin', ?)`
    ).run(id, username, displayName, passwordHash, now);

    const user = { id, username, displayName, role: 'admin' };
    const { accessToken, refreshToken } = createSession(user, req);
    setAuthCookies(req, res, accessToken, refreshToken);
    res.status(201).json({ token: accessToken, user });
  });

  app.post('/api/auth/login', authLimiter, (req: Request, res: Response) => {
    if (!verifyCsrfForCookieMutation(req)) {
      res.status(403).json({ error: 'Permintaan lintas domain tidak diizinkan.' });
      return;
    }
    const ip = getClientIp(req);
    const username = String(req.body?.username || 'admin').trim().toLowerCase();
    const password = String(req.body?.password || '');

    const lock = checkLoginLockout(ip, username);
    if (lock.locked) {
      res.setHeader('Retry-After', String(lock.retryAfterSec));
      res.status(429).json({
        error: `Terlalu banyak percobaan gagal. Akun dikunci sementara selama ${Math.ceil(
          lock.retryAfterSec / 60
        )} menit.`,
        retryAfterSec: lock.retryAfterSec,
      });
      return;
    }

    const envPasscode = getAdminPasscodeEnv();
    if (envPasscode.length > 0 && safeCompareStrings(password, envPasscode)) {
      clearFailedLogins(ip, username);
      const user = {
        id: 'env-admin',
        username: username || 'admin',
        displayName: 'Admin CetakStudio',
        role: 'admin',
      };
      const { accessToken, refreshToken } = createSession(user, req);
      setAuthCookies(req, res, accessToken, refreshToken);
      res.json({ token: accessToken, user });
      return;
    }

    const row = db
      .prepare(
        'SELECT id, username, display_name, password_hash, role FROM users WHERE username = ?'
      )
      .get(username) as
      | { id: string; username: string; display_name: string; password_hash: string; role: string }
      | undefined;

    if (!row || !verifyPassword(password, row.password_hash)) {
      const state = recordFailedLogin(ip, username);
      if (state.locked) {
        res.setHeader('Retry-After', String(state.retryAfterSec));
        res.status(429).json({
          error: `Terlalu banyak percobaan gagal. Akun dikunci sementara selama ${Math.ceil(
            state.retryAfterSec / 60
          )} menit.`,
          retryAfterSec: state.retryAfterSec,
        });
        return;
      }
      res.status(401).json({
        error: `Username atau kata sandi tidak cocok. (${state.remainingAttempts} percobaan tersisa)`,
      });
      return;
    }

    clearFailedLogins(ip, username);
    const user = {
      id: row.id,
      username: row.username,
      displayName: row.display_name,
      role: row.role,
    };
    const { accessToken, refreshToken } = createSession(user, req);
    setAuthCookies(req, res, accessToken, refreshToken);
    res.json({ token: accessToken, user });
  });

  app.post('/api/auth/refresh', authLimiter, (req: Request, res: Response) => {
    if (!verifyCsrfForCookieMutation(req)) {
      res.status(403).json({ error: 'Permintaan lintas domain tidak diizinkan.' });
      return;
    }
    const rawRefresh = String(req.cookies?.[REFRESH_COOKIE_NAME] || '');
    if (!rawRefresh) {
      clearAuthCookies(req, res);
      res.status(401).json({ error: 'Refresh token tidak ditemukan.' });
      return;
    }
    const rotated = rotateSession(rawRefresh, req);
    if (!rotated) {
      clearAuthCookies(req, res);
      res.status(401).json({ error: 'Sesi sudah berakhir. Silakan login kembali.' });
      return;
    }
    setAuthCookies(req, res, rotated.accessToken, rotated.refreshToken);
    res.json({ token: rotated.accessToken, user: rotated.user });
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    if (!verifyCsrfForCookieMutation(req)) {
      res.status(403).json({ error: 'Permintaan lintas domain tidak diizinkan.' });
      return;
    }
    const rawRefresh = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    revokeSession(rawRefresh);
    clearAuthCookies(req, res);
    res.json({ ok: true });
  });

  // ================= ADMIN BACKUP =================
  app.get('/api/admin/backups', requireAuth, (_req: AuthenticatedRequest, res: Response) => {
    res.json({
      schemaVersion: getSchemaVersion(),
      backups: listBackups(),
    });
  });

  app.post('/api/admin/backup', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const reason = String(req.body?.reason || 'admin').slice(0, 24);
      const result = await backupDatabase(reason);
      res.status(201).json(result);
    } catch (err) {
      console.error('[CetakStudio] Backup gagal:', err);
      res.status(500).json({
        error: 'Gagal membuat backup database. Periksa log server.',
      });
    }
  });

  // ================= TEMPLATES (PAGINATED) =================
  app.get('/api/templates', (req: Request, res: Response) => {
    const categoryRaw = String(req.query.category || 'all').toLowerCase().trim();
    const category = VALID_CATEGORIES.has(categoryRaw) ? categoryRaw : 'all';
    const q = String(req.query.q || '').trim().toLowerCase().slice(0, 120);
    const presetFilter = String(req.query.preset || '').trim();
    const styleFilter = String(req.query.style || '').trim();
    const sortBy = String(req.query.sort || 'curated');
    const includeDoc = req.query.includeDoc !== '0';

    const requestedLimit = Number(req.query.limit ?? 30);
    const limit = Number.isFinite(requestedLimit)
      ? Math.min(Math.max(Math.trunc(requestedLimit), 1), 100)
      : 30;
    const requestedOffset = Number(req.query.offset ?? 0);
    const offset = Number.isFinite(requestedOffset) ? Math.max(Math.trunc(requestedOffset), 0) : 0;

    // Category totals
    const countRows = db
      .prepare('SELECT category, COUNT(*) as total FROM templates GROUP BY category')
      .all() as Array<{ category: string; total: number }>;
    const counts: Record<string, number> = {
      all: 0,
      sertifikat: 0,
      flyer: 0,
      banner: 0,
      kalender: 0,
    };
    for (const r of countRows) {
      counts[r.category] = r.total;
      counts.all += r.total;
    }

    const clauses: string[] = [];
    const params: unknown[] = [];

    if (category !== 'all') {
      clauses.push('category = ?');
      params.push(category);
    }
    if (q) {
      clauses.push('(LOWER(name) LIKE ? OR LOWER(description) LIKE ?)');
      params.push(`%${q}%`, `%${q}%`);
    }
    if (styleFilter && styleFilter !== 'all') {
      clauses.push('description LIKE ?');
      params.push(`%${styleFilter}%`);
    }
    if (presetFilter && presetFilter !== 'all') {
      clauses.push("json_extract(doc_json, '$.spec.presetName') = ?");
      params.push(presetFilter);
    }

    const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const orderSql =
      sortBy === 'name-asc'
        ? 'ORDER BY name ASC'
        : sortBy === 'name-desc'
          ? 'ORDER BY name DESC'
          : 'ORDER BY is_system DESC, updated_at DESC, name ASC';

    const totalRow = db
      .prepare(`SELECT COUNT(*) as total FROM templates ${whereSql}`)
      .get(...params) as { total: number };

    const selectCols = includeDoc
      ? 'id, name, category, description, is_system, doc_json, created_at, updated_at'
      : "id, name, category, description, is_system, json_extract(doc_json, '$.spec') as spec_json, json_array_length(json_extract(doc_json, '$.slides')) as slide_count, json_extract(doc_json, '$.doubleSided') as double_sided, created_at, updated_at";

    const rows = db
      .prepare(`SELECT ${selectCols} FROM templates ${whereSql} ${orderSql} LIMIT ? OFFSET ?`)
      .all(...params, limit, offset) as Array<Record<string, unknown>>;

    const presetWhere = category !== 'all' ? 'WHERE category = ?' : '';
    const presetParams = category !== 'all' ? [category] : [];
    const presetRows = db
      .prepare(
        `SELECT DISTINCT json_extract(doc_json, '$.spec.presetName') as preset_name FROM templates ${presetWhere} ORDER BY preset_name ASC`
      )
      .all(...presetParams) as Array<{ preset_name: string | null }>;

    const items = rows.map((r) => {
      if (includeDoc) {
        return {
          id: String(r.id),
          name: String(r.name),
          category: String(r.category),
          description: String(r.description),
          isSystem: Boolean(r.is_system),
          doc: JSON.parse(String(r.doc_json)),
          createdAt: String(r.created_at),
          updatedAt: String(r.updated_at),
        };
      }
      return {
        id: String(r.id),
        name: String(r.name),
        category: String(r.category),
        description: String(r.description),
        isSystem: Boolean(r.is_system),
        spec: r.spec_json ? JSON.parse(String(r.spec_json)) : null,
        slideCount: Number(r.slide_count || 1),
        doubleSided: Boolean(r.double_sided),
        createdAt: String(r.created_at),
        updatedAt: String(r.updated_at),
      };
    });

    res.json({
      items,
      total: totalRow.total,
      offset,
      limit,
      hasMore: offset + items.length < totalRow.total,
      counts,
      presets: presetRows.map((p) => p.preset_name).filter(Boolean),
    });
  });

  app.get('/api/templates/:id', (req: Request, res: Response) => {
    const id = String(req.params.id || '').trim();
    const r = db
      .prepare(
        'SELECT id, name, category, description, is_system, doc_json, created_at, updated_at FROM templates WHERE id = ?'
      )
      .get(id) as
      | {
          id: string;
          name: string;
          category: string;
          description: string;
          is_system: number;
          doc_json: string;
          created_at: string;
          updated_at: string;
        }
      | undefined;

    if (!r) {
      res.status(404).json({ error: 'Template tidak ditemukan.' });
      return;
    }

    res.json({
      id: r.id,
      name: r.name,
      category: r.category,
      description: r.description,
      isSystem: Boolean(r.is_system),
      doc: JSON.parse(r.doc_json),
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    });
  });

  app.post('/api/templates', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const name = String(req.body?.name || '').trim();
    const categoryRaw = String(req.body?.category || 'sertifikat');
    const category = VALID_CATEGORIES.has(categoryRaw) ? categoryRaw : 'sertifikat';
    const description = String(req.body?.description || '').trim();
    const doc = req.body?.doc;

    if (!name || !doc || typeof doc !== 'object') {
      res.status(400).json({ error: 'Nama template dan struktur dokumen wajib diisi.' });
      return;
    }
    const id = genId('tpl');
    const now = new Date().toISOString();
    const ownerId = req.user?.id || null;
    db.prepare(
      `INSERT INTO templates (id, name, category, description, is_system, owner_id, doc_json, created_at, updated_at)
       VALUES (?, ?, ?, ?, 0, ?, ?, ?, ?)`
    ).run(id, name.slice(0, 120), category, description.slice(0, 400), ownerId, JSON.stringify(doc), now, now);

    res.status(201).json({
      id,
      name: name.slice(0, 120),
      category,
      description: description.slice(0, 400),
      isSystem: false,
      doc,
      createdAt: now,
      updatedAt: now,
    });
  });

  app.post(
    '/api/templates/:id/duplicate',
    requireAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const sourceId = String(req.params.id || '');
      const source = db
        .prepare('SELECT name, category, description, doc_json FROM templates WHERE id = ?')
        .get(sourceId) as
        | { name: string; category: string; description: string; doc_json: string }
        | undefined;
      if (!source) {
        res.status(404).json({ error: 'Template sumber tidak ditemukan.' });
        return;
      }
      const id = genId('tpl');
      const now = new Date().toISOString();
      const ownerId = req.user?.id || null;
      const copyName = `${source.name} (Salinan)`.slice(0, 120);
      db.prepare(
        `INSERT INTO templates (id, name, category, description, is_system, owner_id, doc_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, 0, ?, ?, ?, ?)`
      ).run(id, copyName, source.category, source.description, ownerId, source.doc_json, now, now);

      res.status(201).json({
        id,
        name: copyName,
        category: source.category,
        description: source.description,
        isSystem: false,
        doc: JSON.parse(source.doc_json),
        createdAt: now,
        updatedAt: now,
      });
    }
  );

  app.delete('/api/templates/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const id = String(req.params.id || '');
    const existing = db
      .prepare('SELECT is_system, owner_id FROM templates WHERE id = ?')
      .get(id) as { is_system: number; owner_id: string | null } | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Template tidak ditemukan.' });
      return;
    }
    if (existing.is_system) {
      res.status(400).json({ error: 'Template bawaan sistem tidak dapat dihapus.' });
      return;
    }
    if (
      existing.owner_id &&
      req.user?.role !== 'admin' &&
      existing.owner_id !== req.user?.id
    ) {
      res.status(403).json({ error: 'Anda tidak memiliki izin untuk menghapus template ini.' });
      return;
    }
    db.prepare('DELETE FROM templates WHERE id = ?').run(id);
    res.json({ deleted: true, id });
  });

  // ================= PROJECTS (AUTH REQUIRED + OWNERSHIP) =================
  app.get('/api/projects', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const isAdmin = req.user?.role === 'admin';
    const rows = (
      isAdmin
        ? db
            .prepare(
              'SELECT id, name, category, template_id, doc_json, created_at, updated_at FROM projects ORDER BY updated_at DESC LIMIT 200'
            )
            .all()
        : db
            .prepare(
              'SELECT id, name, category, template_id, doc_json, created_at, updated_at FROM projects WHERE owner_id = ? ORDER BY updated_at DESC LIMIT 200'
            )
            .all(req.user?.id || '')
    ) as Array<{
      id: string;
      name: string;
      category: string;
      template_id: string | null;
      doc_json: string;
      created_at: string;
      updated_at: string;
    }>;

    res.json(
      rows.map((r) => ({
        id: r.id,
        name: r.name,
        category: r.category,
        templateId: r.template_id,
        doc: JSON.parse(r.doc_json),
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      }))
    );
  });

  app.post('/api/projects', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const requestedId = req.body?.id ? String(req.body.id).trim() : '';
    if (requestedId && !/^[a-zA-Z0-9_-]{3,80}$/.test(requestedId)) {
      res.status(400).json({ error: 'Format ID proyek tidak valid.' });
      return;
    }
    const id = requestedId || genId('prj');
    const name = String(req.body?.name || 'Proyek Tanpa Judul').trim().slice(0, 120);
    const categoryRaw = String(req.body?.category || 'sertifikat');
    const category = VALID_CATEGORIES.has(categoryRaw) ? categoryRaw : 'sertifikat';
    const templateId = req.body?.templateId ? String(req.body.templateId).slice(0, 80) : null;
    const doc = req.body?.doc;
    const ownerId = req.user?.id || null;

    if (!doc || typeof doc !== 'object') {
      res.status(400).json({ error: 'Struktur dokumen tidak valid.' });
      return;
    }
    const now = new Date().toISOString();
    const exists = db
      .prepare('SELECT id, owner_id, created_at FROM projects WHERE id = ?')
      .get(id) as { id: string; owner_id: string | null; created_at: string } | undefined;

    if (exists) {
      if (
        exists.owner_id &&
        req.user?.role !== 'admin' &&
        exists.owner_id !== req.user?.id
      ) {
        res.status(403).json({ error: 'Anda tidak memiliki izin untuk mengubah proyek ini.' });
        return;
      }
      db.prepare(
        'UPDATE projects SET name = ?, category = ?, template_id = ?, owner_id = COALESCE(owner_id, ?), doc_json = ?, updated_at = ? WHERE id = ?'
      ).run(name, category, templateId, ownerId, JSON.stringify(doc), now, id);
      res.json({ id, name, category, templateId, doc, createdAt: exists.created_at, updatedAt: now });
      return;
    }

    db.prepare(
      `INSERT INTO projects (id, name, category, template_id, owner_id, doc_json, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(id, name, category, templateId, ownerId, JSON.stringify(doc), now, now);

    res.status(201).json({ id, name, category, templateId, doc, createdAt: now, updatedAt: now });
  });

  app.delete('/api/projects/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const id = String(req.params.id || '');
    const existing = db.prepare('SELECT owner_id FROM projects WHERE id = ?').get(id) as
      | { owner_id: string | null }
      | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Proyek tidak ditemukan.' });
      return;
    }
    if (
      existing.owner_id &&
      req.user?.role !== 'admin' &&
      existing.owner_id !== req.user?.id
    ) {
      res.status(403).json({ error: 'Anda tidak memiliki izin untuk menghapus proyek ini.' });
      return;
    }
    db.prepare('DELETE FROM projects WHERE id = ?').run(id);
    res.json({ deleted: true });
  });

  // ================= HOLIDAYS =================
  app.get('/api/holidays', (_req: Request, res: Response) => {
    const rows = db
      .prepare('SELECT id, date, name, type, is_custom FROM calendar_holidays ORDER BY date ASC')
      .all() as Array<{ id: string; date: string; name: string; type: string; is_custom: number }>;
    res.json(
      rows.map((r) => ({
        id: r.id,
        date: r.date,
        name: r.name,
        type: r.type,
        isCustom: Boolean(r.is_custom),
      }))
    );
  });

  app.post('/api/holidays', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const date = String(req.body?.date || '').trim();
    const name = String(req.body?.name || '').trim().slice(0, 120);
    const type = ['nasional', 'cuti', 'catatan'].includes(req.body?.type)
      ? String(req.body.type)
      : 'catatan';

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !name) {
      res.status(400).json({ error: 'Format tanggal YYYY-MM-DD dan nama wajib diisi.' });
      return;
    }
    const requestedId = req.body?.id ? String(req.body.id).trim() : '';
    if (requestedId && !/^[a-zA-Z0-9_-]{3,80}$/.test(requestedId)) {
      res.status(400).json({ error: 'Format ID hari libur tidak valid.' });
      return;
    }
    const id = requestedId || genId('hol');
    const ownerId = req.user?.id || null;
    const existing = db
      .prepare('SELECT id, owner_id, is_custom FROM calendar_holidays WHERE id = ?')
      .get(id) as { id: string; owner_id: string | null; is_custom: number } | undefined;

    if (existing) {
      if (!existing.is_custom && req.user?.role !== 'admin') {
        res.status(403).json({ error: 'Hari libur bawaan tidak dapat diubah.' });
        return;
      }
      if (
        existing.owner_id &&
        req.user?.role !== 'admin' &&
        existing.owner_id !== req.user?.id
      ) {
        res.status(403).json({ error: 'Anda tidak memiliki izin untuk mengubah catatan ini.' });
        return;
      }
      db.prepare(
        'UPDATE calendar_holidays SET date = ?, name = ?, type = ?, owner_id = COALESCE(owner_id, ?) WHERE id = ?'
      ).run(date, name, type, ownerId, id);
      res.json({ id, date, name, type, isCustom: true });
      return;
    }

    db.prepare(
      `INSERT INTO calendar_holidays (id, date, name, type, is_custom, owner_id)
       VALUES (?, ?, ?, ?, 1, ?)`
    ).run(id, date, name, type, ownerId);

    res.status(201).json({ id, date, name, type, isCustom: true });
  });

  app.delete('/api/holidays/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const id = String(req.params.id || '');
    const existing = db
      .prepare('SELECT owner_id, is_custom FROM calendar_holidays WHERE id = ?')
      .get(id) as { owner_id: string | null; is_custom: number } | undefined;
    if (!existing) {
      res.status(404).json({ error: 'Catatan hari libur tidak ditemukan.' });
      return;
    }
    if (!existing.is_custom && req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Hari libur bawaan tidak dapat dihapus.' });
      return;
    }
    if (
      existing.owner_id &&
      req.user?.role !== 'admin' &&
      existing.owner_id !== req.user?.id
    ) {
      res.status(403).json({ error: 'Anda tidak memiliki izin untuk menghapus catatan ini.' });
      return;
    }
    db.prepare('DELETE FROM calendar_holidays WHERE id = ?').run(id);
    res.json({ deleted: true });
  });

  // ================= FILE UPLOAD VALIDATION (WITH MAGIC BYTES CHECK) =================
  app.post(
    '/api/uploads/image',
    requireAuth,
    imageUpload.single('file'),
    (req: AuthenticatedRequest, res: Response) => {
      if (!req.file) {
        res.status(400).json({ error: 'Tidak ada file gambar yang diunggah.' });
        return;
      }
      const detectedMime = detectImageTypeByMagicBytes(req.file.buffer);
      if (!detectedMime) {
        res.status(400).json({
          error: 'Isi file bukan gambar PNG, JPG, atau WEBP yang valid.',
        });
        return;
      }
      const ext = ALLOWED_IMAGE_MIME[detectedMime];
      const filename = `${crypto.randomBytes(10).toString('hex')}${ext}`;
      const targetPath = path.resolve(UPLOADS_DIR, filename);
      if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
        res.status(400).json({ error: 'Lokasi penyimpanan tidak valid.' });
        return;
      }
      fs.writeFileSync(targetPath, req.file.buffer);
      res.status(201).json({
        url: `/api/uploads/${filename}`,
        size: req.file.size,
        mimeType: detectedMime,
      });
    }
  );

  app.post(
    '/api/uploads/validate-sheet',
    requireAuth,
    sheetUpload.single('file'),
    (req: AuthenticatedRequest, res: Response) => {
      if (!req.file) {
        res.status(400).json({ error: 'File spreadsheet tidak ditemukan.' });
        return;
      }
      res.json({
        valid: true,
        filename: path.basename(req.file.originalname),
        size: req.file.size,
        mimeType: req.file.mimetype,
      });
    }
  );

  // ================= BULK BATCHES & CERTIFICATES (AUTH REQUIRED) =================
  app.get('/api/batches', requireAuth, (_req: AuthenticatedRequest, res: Response) => {
    const rows = db
      .prepare(
        'SELECT id, project_name, number_pattern, total_records, export_format, doc_snapshot_json, created_at FROM bulk_batches ORDER BY created_at DESC LIMIT 30'
      )
      .all() as Array<{
      id: string;
      project_name: string;
      number_pattern: string;
      total_records: number;
      export_format: string;
      doc_snapshot_json: string;
      created_at: string;
    }>;

    res.json(
      rows.map((r) => ({
        id: r.id,
        projectName: r.project_name,
        numberPattern: r.number_pattern,
        totalRecords: r.total_records,
        exportFormat: r.export_format,
        docSnapshot: JSON.parse(r.doc_snapshot_json),
        createdAt: r.created_at,
      }))
    );
  });

  app.get('/api/certificates', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const q = String(req.query.q || '').trim();
    const pattern = `%${q}%`;
    const rows = q
      ? (db
          .prepare(
            `SELECT id, batch_id, verify_code, cert_number, recipient_name, role, organization, issued_date, event_title, download_count, created_at
             FROM certificates
             WHERE recipient_name LIKE ? OR verify_code LIKE ? OR cert_number LIKE ? OR organization LIKE ?
             ORDER BY created_at DESC LIMIT 100`
          )
          .all(pattern, pattern, pattern, pattern) as Array<Record<string, unknown>>)
      : (db
          .prepare(
            `SELECT id, batch_id, verify_code, cert_number, recipient_name, role, organization, issued_date, event_title, download_count, created_at
             FROM certificates ORDER BY created_at DESC LIMIT 100`
          )
          .all() as Array<Record<string, unknown>>);

    res.json(
      rows.map((r) => ({
        id: r.id,
        batchId: r.batch_id,
        verifyCode: r.verify_code,
        certNumber: r.cert_number,
        recipientName: r.recipient_name,
        role: r.role,
        organization: r.organization,
        issuedDate: r.issued_date,
        eventTitle: r.event_title,
        downloadCount: r.download_count,
        createdAt: r.created_at,
      }))
    );
  });

  app.post('/api/batches', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const projectName = String(req.body?.projectName || 'Batch Cetak Massal').trim().slice(0, 120);
    const numberPattern = String(req.body?.numberPattern || '001/PAN-EVT/XII/2026').slice(0, 120);
    const exportFormat = String(req.body?.exportFormat || 'pdf').slice(0, 32);
    const docSnapshot = req.body?.docSnapshot;
    const records = Array.isArray(req.body?.records) ? req.body.records : [];

    if (!docSnapshot || records.length === 0) {
      res.status(400).json({ error: 'Snapshot desain dan data penerima wajib diisi.' });
      return;
    }
    if (records.length > 5000) {
      res.status(400).json({ error: 'Maksimal 5000 baris per batch.' });
      return;
    }

    const batchId = genId('bat');
    const now = new Date().toISOString();

    const insertBatch = db.prepare(
      `INSERT INTO bulk_batches (id, project_name, number_pattern, total_records, export_format, doc_snapshot_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    const insertCert = db.prepare(
      `INSERT INTO certificates
       (id, batch_id, verify_code, cert_number, recipient_name, role, organization, issued_date, event_title, extra_data_json, download_count, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`
    );

    const createdCerts: Array<{ verifyCode: string; recipientName: string; certNumber: string }> = [];

    const tx = db.transaction(() => {
      insertBatch.run(
        batchId,
        projectName,
        numberPattern,
        records.length,
        exportFormat,
        JSON.stringify(docSnapshot),
        now
      );

      for (const raw of records) {
        const rawCode =
          raw.kode && /^[A-Z0-9-]+$/i.test(String(raw.kode))
            ? String(raw.kode).toUpperCase().slice(0, 64)
            : '';
        const certId = genId('crt');
        const certNumber = String(raw.nomor || '').slice(0, 120);
        const recipientName = String(raw.nama || 'Tanpa Nama').slice(0, 160);
        const role = String(raw.peran || '').slice(0, 120);
        const organization = String(raw.instansi || '').slice(0, 160);
        const issuedDate = String(raw.tanggal || '').slice(0, 80);

        let assignedCode = rawCode || genVerifyCode();
        let inserted = false;
        const maxAttempts = rawCode ? 1 : 5;

        for (let attempt = 0; attempt < maxAttempts; attempt++) {
          try {
            insertCert.run(
              certId,
              batchId,
              assignedCode,
              certNumber,
              recipientName,
              role,
              organization,
              issuedDate,
              projectName,
              '{}',
              now
            );
            inserted = true;
            break;
          } catch (err) {
            const code = (err as { code?: string })?.code || '';
            if (code === 'SQLITE_CONSTRAINT_UNIQUE' || code === 'SQLITE_CONSTRAINT') {
              if (rawCode) {
                throw new HttpError(
                  409,
                  `Kode verifikasi "${rawCode}" sudah terdaftar. Batch dibatalkan agar sertifikat lama tidak tertimpa.`
                );
              }
              assignedCode = genVerifyCode();
              continue;
            }
            throw err;
          }
        }

        if (!inserted) {
          throw new HttpError(500, 'Gagal membuat kode verifikasi unik. Silakan coba lagi.');
        }

        createdCerts.push({ verifyCode: assignedCode, recipientName, certNumber });
      }
    });

    try {
      tx();
    } catch (err) {
      if (err instanceof HttpError) {
        res.status(err.status).json({ error: err.message });
        return;
      }
      throw err;
    }

    res.status(201).json({
      batchId,
      totalRecords: records.length,
      createdAt: now,
      certificates: createdCerts,
    });
  });

  // ================= PUBLIC QR VERIFICATION & RESTRICTED SEARCH =================
  app.get('/api/verify/:code', portalLimiter, (req: Request, res: Response) => {
    const code = String(req.params.code || '').trim().toUpperCase();
    if (!code || code.length > 64 || !/^[A-Z0-9-]+$/.test(code)) {
      res.status(400).json({ error: 'Kode verifikasi tidak valid.' });
      return;
    }

    const row = db
      .prepare(
        `SELECT c.verify_code, c.cert_number, c.recipient_name, c.role,
                c.organization, c.issued_date, c.event_title,
                c.download_count, c.created_at, b.doc_snapshot_json
         FROM certificates c
         LEFT JOIN bulk_batches b ON b.id = c.batch_id
         WHERE UPPER(c.verify_code) = ?`
      )
      .get(code) as
      | {
          verify_code: string;
          cert_number: string;
          recipient_name: string;
          role: string;
          organization: string;
          issued_date: string;
          event_title: string;
          download_count: number;
          created_at: string;
          doc_snapshot_json: string | null;
        }
      | undefined;

    if (!row) {
      res.status(404).json({
        verified: false,
        error: 'Sertifikat dengan kode tersebut tidak ditemukan dalam registri.',
      });
      return;
    }

    res.json({
      verified: true,
      certificate: {
        verifyCode: row.verify_code,
        certNumber: row.cert_number,
        recipientName: row.recipient_name,
        role: row.role,
        organization: row.organization,
        issuedDate: row.issued_date,
        eventTitle: row.event_title,
        downloadCount: row.download_count,
        createdAt: row.created_at,
      },
      docSnapshot: row.doc_snapshot_json ? JSON.parse(row.doc_snapshot_json) : null,
    });
  });

  // Prevent recipient enumeration: require an exact verify code OR >= 3-char query
  app.get('/api/portal/search', portalLimiter, (req: Request, res: Response) => {
    const q = String(req.query.q || '').trim().slice(0, 120);
    const isExactCode = /^CS-\d{4}-[A-Z0-9]{4,}$/i.test(q);
    if (!q || (!isExactCode && q.length < 3)) {
      res.status(400).json({
        error:
          'Masukkan kode verifikasi lengkap (mis. CS-2026-XXXXXX) atau minimal 3 karakter nama/nomor sertifikat.',
      });
      return;
    }

    const rows = isExactCode
      ? (db
          .prepare(
            `SELECT verify_code, cert_number, recipient_name, role, organization, issued_date, event_title, download_count, created_at
             FROM certificates
             WHERE UPPER(verify_code) = ?
             LIMIT 1`
          )
          .all(q.toUpperCase()) as Array<Record<string, unknown>>)
      : (db
          .prepare(
            `SELECT verify_code, cert_number, recipient_name, role, organization, issued_date, event_title, download_count, created_at
             FROM certificates
             WHERE recipient_name LIKE ? OR cert_number LIKE ? OR UPPER(verify_code) = ?
             ORDER BY created_at DESC LIMIT 10`
          )
          .all(`%${q}%`, `%${q}%`, q.toUpperCase()) as Array<Record<string, unknown>>);

    res.json(
      rows.map((r) => ({
        verifyCode: r.verify_code,
        certNumber: r.cert_number,
        recipientName: r.recipient_name,
        role: r.role,
        organization: r.organization,
        issuedDate: r.issued_date,
        eventTitle: r.event_title,
        downloadCount: r.download_count,
        createdAt: r.created_at,
      }))
    );
  });

  app.post('/api/verify/:code/downloaded', portalLimiter, (req: Request, res: Response) => {
    const code = String(req.params.code || '').trim().toUpperCase();
    if (!code || code.length > 64 || !/^[A-Z0-9-]+$/.test(code)) {
      res.status(400).json({ error: 'Kode verifikasi tidak valid.' });
      return;
    }
    db.prepare(
      'UPDATE certificates SET download_count = download_count + 1 WHERE UPPER(verify_code) = ?'
    ).run(code);
    res.json({ updated: true });
  });

  // Return JSON 404 for unknown /api/* routes instead of falling through to SPA index.html
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'Endpoint API tidak ditemukan.' });
  });

  // Error handler (hide internal details & stack traces from clients)
  app.use((err: Error, _req: Request, res: Response, _next: express.NextFunction) => {
    if (err instanceof HttpError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    if (err instanceof multer.MulterError) {
      const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
      const msg =
        err.code === 'LIMIT_FILE_SIZE'
          ? 'Ukuran file melebihi batas yang diizinkan.'
          : 'Unggahan file tidak valid.';
      res.status(status).json({ error: msg });
      return;
    }
    const errCode = (err as { code?: string })?.code || '';
    if (errCode.startsWith('SQLITE_CONSTRAINT')) {
      res.status(409).json({ error: 'Data bertabrakan dengan catatan yang sudah ada.' });
      return;
    }
    if (err.message && /^Format (gambar|file data)/.test(err.message)) {
      res.status(400).json({ error: err.message });
      return;
    }
    if ((err as { type?: string })?.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Format JSON tidak valid.' });
      return;
    }
    console.error('[CetakStudio] Unhandled error:', err);
    res.status(500).json({ error: 'Terjadi kesalahan pada server.' });
  });

  return app;
}

async function startServer() {
  const app = createApp();
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CetakStudio server running on http://localhost:${PORT}`);
  });
}

const isEntrypoint =
  process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isEntrypoint) {
  startServer().catch((err) => {
    console.error('Failed to start CetakStudio server:', err);
    process.exit(1);
  });
}
