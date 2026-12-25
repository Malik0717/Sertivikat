import express, { type Request, type Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { db, initDatabase } from './server/db';
import {
  AuthenticatedRequest,
  getAdminPasscodeEnv,
  hasAnyUser,
  hashPassword,
  requireAuth,
  safeCompareStrings,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from './server/auth';

dotenv.config();
initDatabase();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const UPLOADS_DIR = path.resolve(process.cwd(), 'data', 'uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

app.set('trust proxy', 1);
app.use(express.json({ limit: '12mb' }));

// Validated image upload storage (strict MIME + extension + size limit)
const ALLOWED_IMAGE_MIME: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
};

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

const ALLOWED_SHEET_MIME = new Set([
  'text/csv',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
]);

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
  const raw = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `CS-${year}-${raw}`;
}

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
  const header = req.headers.authorization;
  let user = null;
  if (header && header.startsWith('Bearer ')) {
    user = verifySessionToken(header.slice('Bearer '.length).trim());
  }
  res.json({
    authenticated: Boolean(user),
    user,
    needsSetup,
    passcodeOverride,
  });
});

// First-run atomic admin claim when no ADMIN_PASSCODE and no user exists yet
app.post('/api/auth/setup', (req: Request, res: Response) => {
  if (getAdminPasscodeEnv().length > 0) {
    res.status(400).json({ error: 'Mode ADMIN_PASSCODE aktif di server. Gunakan login biasa.' });
    return;
  }
  if (hasAnyUser()) {
    res.status(409).json({ error: 'Akun admin sudah dikonfigurasi. Silakan login.' });
    return;
  }
  const username = String(req.body?.username || 'admin').trim().toLowerCase();
  const displayName = String(req.body?.displayName || 'Admin Percetakan').trim();
  const password = String(req.body?.password || '');

  if (username.length < 3 || username.length > 40 || !/^[a-z0-9._@-]+$/.test(username)) {
    res.status(400).json({ error: 'Username harus 3-40 karakter alfanumerik.' });
    return;
  }
  if (password.length < 6 || password.length > 128) {
    res.status(400).json({ error: 'Kata sandi minimal 6 karakter.' });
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
  const token = signSessionToken(user);
  res.status(201).json({ token, user });
});

app.post('/api/auth/login', (req: Request, res: Response) => {
  const username = String(req.body?.username || 'admin').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const envPasscode = getAdminPasscodeEnv();

  if (envPasscode.length > 0 && safeCompareStrings(password, envPasscode)) {
    const user = {
      id: 'env-admin',
      username: username || 'admin',
      displayName: 'Admin CetakStudio',
      role: 'admin',
    };
    const token = signSessionToken(user);
    res.json({ token, user });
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
    res.status(401).json({ error: 'Username atau kata sandi tidak cocok.' });
    return;
  }

  const user = {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    role: row.role,
  };
  const token = signSessionToken(user);
  res.json({ token, user });
});

// ================= TEMPLATES =================
app.get('/api/templates', (_req: Request, res: Response) => {
  const rows = db
    .prepare(
      'SELECT id, name, category, description, is_system, doc_json, created_at, updated_at FROM templates ORDER BY is_system DESC, updated_at DESC'
    )
    .all() as Array<{
    id: string;
    name: string;
    category: string;
    description: string;
    is_system: number;
    doc_json: string;
    created_at: string;
    updated_at: string;
  }>;

  res.json(
    rows.map((r) => ({
      id: r.id,
      name: r.name,
      category: r.category,
      description: r.description,
      isSystem: Boolean(r.is_system),
      doc: JSON.parse(r.doc_json),
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }))
  );
});

app.post('/api/templates', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const name = String(req.body?.name || '').trim();
  const category = String(req.body?.category || 'sertifikat');
  const description = String(req.body?.description || '').trim();
  const doc = req.body?.doc;

  if (!name || !doc || typeof doc !== 'object') {
    res.status(400).json({ error: 'Nama template dan struktur dokumen wajib diisi.' });
    return;
  }
  const id = genId('tpl');
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO templates (id, name, category, description, is_system, doc_json, created_at, updated_at)
     VALUES (?, ?, ?, ?, 0, ?, ?, ?)`
  ).run(id, name.slice(0, 120), category, description.slice(0, 400), JSON.stringify(doc), now, now);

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

app.post('/api/templates/:id/duplicate', requireAuth, (req: AuthenticatedRequest, res: Response) => {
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
  const copyName = `${source.name} (Salinan)`.slice(0, 120);
  db.prepare(
    `INSERT INTO templates (id, name, category, description, is_system, doc_json, created_at, updated_at)
     VALUES (?, ?, ?, ?, 0, ?, ?, ?)`
  ).run(id, copyName, source.category, source.description, source.doc_json, now, now);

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
});

app.delete('/api/templates/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const id = String(req.params.id || '');
  const existing = db.prepare('SELECT is_system FROM templates WHERE id = ?').get(id) as
    | { is_system: number }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Template tidak ditemukan.' });
    return;
  }
  if (existing.is_system) {
    res.status(400).json({ error: 'Template bawaan sistem tidak dapat dihapus.' });
    return;
  }
  db.prepare('DELETE FROM templates WHERE id = ?').run(id);
  res.json({ deleted: true, id });
});

// ================= PROJECTS =================
app.get('/api/projects', (_req: Request, res: Response) => {
  const rows = db
    .prepare(
      'SELECT id, name, category, template_id, doc_json, created_at, updated_at FROM projects ORDER BY updated_at DESC'
    )
    .all() as Array<{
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
  const id = req.body?.id ? String(req.body.id) : genId('prj');
  const name = String(req.body?.name || 'Proyek Tanpa Judul').trim().slice(0, 120);
  const category = String(req.body?.category || 'sertifikat');
  const templateId = req.body?.templateId ? String(req.body.templateId) : null;
  const doc = req.body?.doc;

  if (!doc || typeof doc !== 'object') {
    res.status(400).json({ error: 'Struktur dokumen tidak valid.' });
    return;
  }
  const now = new Date().toISOString();
  const exists = db.prepare('SELECT id, created_at FROM projects WHERE id = ?').get(id) as
    | { id: string; created_at: string }
    | undefined;

  if (exists) {
    db.prepare(
      'UPDATE projects SET name = ?, category = ?, template_id = ?, doc_json = ?, updated_at = ? WHERE id = ?'
    ).run(name, category, templateId, JSON.stringify(doc), now, id);
    res.json({ id, name, category, templateId, doc, createdAt: exists.created_at, updatedAt: now });
    return;
  }

  db.prepare(
    `INSERT INTO projects (id, name, category, template_id, doc_json, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(id, name, category, templateId, JSON.stringify(doc), now, now);

  res.status(201).json({ id, name, category, templateId, doc, createdAt: now, updatedAt: now });
});

app.delete('/api/projects/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  db.prepare('DELETE FROM projects WHERE id = ?').run(String(req.params.id || ''));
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
  const id = req.body?.id ? String(req.body.id) : genId('hol');
  db.prepare(
    `INSERT OR REPLACE INTO calendar_holidays (id, date, name, type, is_custom)
     VALUES (?, ?, ?, ?, 1)`
  ).run(id, date, name, type);

  res.status(201).json({ id, date, name, type, isCustom: true });
});

app.delete('/api/holidays/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  db.prepare('DELETE FROM calendar_holidays WHERE id = ?').run(String(req.params.id || ''));
  res.json({ deleted: true });
});

// ================= FILE UPLOAD VALIDATION =================
app.post(
  '/api/uploads/image',
  requireAuth,
  imageUpload.single('file'),
  (req: AuthenticatedRequest, res: Response) => {
    if (!req.file) {
      res.status(400).json({ error: 'Tidak ada file gambar yang diunggah.' });
      return;
    }
    const ext = ALLOWED_IMAGE_MIME[req.file.mimetype] || '.png';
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
      mimeType: req.file.mimetype,
    });
  }
);

app.post(
  '/api/uploads/validate-sheet',
  sheetUpload.single('file'),
  (req: Request, res: Response) => {
    if (!req.file) {
      res.status(400).json({ error: 'File spreadsheet tidak ditemukan.' });
      return;
    }
    res.json({
      valid: true,
      filename: req.file.originalname,
      size: req.file.size,
      mimeType: req.file.mimetype,
    });
  }
);

// ================= BULK BATCHES & CERTIFICATES =================
app.get('/api/batches', (_req: Request, res: Response) => {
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
    `INSERT OR REPLACE INTO certificates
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
      const verifyCode =
        raw.kode && /^[A-Z0-9-]+$/i.test(String(raw.kode))
          ? String(raw.kode).toUpperCase()
          : genVerifyCode();
      const certId = genId('crt');
      const certNumber = String(raw.nomor || '').slice(0, 120);
      const recipientName = String(raw.nama || 'Tanpa Nama').slice(0, 160);
      const role = String(raw.peran || '').slice(0, 120);
      const organization = String(raw.instansi || '').slice(0, 160);
      const issuedDate = String(raw.tanggal || '').slice(0, 80);

      insertCert.run(
        certId,
        batchId,
        verifyCode,
        certNumber,
        recipientName,
        role,
        organization,
        issuedDate,
        projectName,
        JSON.stringify(raw),
        now
      );

      createdCerts.push({ verifyCode, recipientName, certNumber });
    }
  });

  tx();

  res.status(201).json({
    batchId,
    totalRecords: records.length,
    createdAt: now,
    certificates: createdCerts,
  });
});

// ================= PUBLIC QR VERIFICATION & SELF-DOWNLOAD PORTAL =================
app.get('/api/verify/:code', (req: Request, res: Response) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  if (!code || code.length > 64) {
    res.status(400).json({ error: 'Kode verifikasi tidak valid.' });
    return;
  }

  const row = db
    .prepare(
      `SELECT c.id, c.batch_id, c.verify_code, c.cert_number, c.recipient_name, c.role,
              c.organization, c.issued_date, c.event_title, c.extra_data_json,
              c.download_count, c.created_at, b.doc_snapshot_json
       FROM certificates c
       LEFT JOIN bulk_batches b ON b.id = c.batch_id
       WHERE UPPER(c.verify_code) = ?`
    )
    .get(code) as
    | {
        id: string;
        batch_id: string | null;
        verify_code: string;
        cert_number: string;
        recipient_name: string;
        role: string;
        organization: string;
        issued_date: string;
        event_title: string;
        extra_data_json: string;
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
      id: row.id,
      batchId: row.batch_id,
      verifyCode: row.verify_code,
      certNumber: row.cert_number,
      recipientName: row.recipient_name,
      role: row.role,
      organization: row.organization,
      issuedDate: row.issued_date,
      eventTitle: row.event_title,
      extraData: JSON.parse(row.extra_data_json || '{}'),
      downloadCount: row.download_count,
      createdAt: row.created_at,
    },
    docSnapshot: row.doc_snapshot_json ? JSON.parse(row.doc_snapshot_json) : null,
  });
});

app.get('/api/portal/search', (req: Request, res: Response) => {
  const q = String(req.query.q || '').trim();
  if (!q) {
    const recent = db
      .prepare(
        `SELECT id, batch_id, verify_code, cert_number, recipient_name, role, organization, issued_date, event_title, download_count, created_at
         FROM certificates ORDER BY created_at DESC LIMIT 20`
      )
      .all() as Array<Record<string, unknown>>;
    res.json(
      recent.map((r) => ({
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
    return;
  }

  const pattern = `%${q}%`;
  const rows = db
    .prepare(
      `SELECT id, batch_id, verify_code, cert_number, recipient_name, role, organization, issued_date, event_title, download_count, created_at
       FROM certificates
       WHERE recipient_name LIKE ? OR verify_code LIKE ? OR cert_number LIKE ? OR organization LIKE ?
       ORDER BY created_at DESC LIMIT 30`
    )
    .all(pattern, pattern, pattern, pattern) as Array<Record<string, unknown>>;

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

app.post('/api/verify/:code/downloaded', (req: Request, res: Response) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  db.prepare(
    'UPDATE certificates SET download_count = download_count + 1 WHERE UPPER(verify_code) = ?'
  ).run(code);
  res.json({ updated: true });
});

// Upload error handler
app.use((err: Error, _req: Request, res: Response, _next: express.NextFunction) => {
  res.status(400).json({ error: err.message || 'Permintaan tidak dapat diproses.' });
});

// ================= VITE / STATIC =================
async function startServer() {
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

startServer().catch((err) => {
  console.error('Failed to start CetakStudio server:', err);
  process.exit(1);
});
