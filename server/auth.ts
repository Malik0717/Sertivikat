import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { db } from './db';

const rawSessionSecret = (process.env.SESSION_SECRET || '').trim();
if (process.env.REQUIRE_SESSION_SECRET === 'true' && rawSessionSecret.length < 32) {
  throw new Error('SESSION_SECRET wajib minimal 32 karakter ketika REQUIRE_SESSION_SECRET=true.');
}
if (process.env.NODE_ENV === 'production' && rawSessionSecret.length < 32) {
  console.warn(
    '[CetakStudio] Peringatan: SESSION_SECRET belum disetel (>= 32 karakter). Menggunakan kunci acak sementara di memori.'
  );
}
const SESSION_SECRET =
  rawSessionSecret.length > 0 ? rawSessionSecret : crypto.randomBytes(32).toString('hex');

const rawAdminPasscode = (process.env.ADMIN_PASSCODE || '').trim();
if (rawAdminPasscode.length > 0 && rawAdminPasscode.length < 12) {
  console.warn(
    '[CetakStudio] Peringatan: ADMIN_PASSCODE disarankan minimal 12 karakter agar tahan brute-force.'
  );
}

const ACCESS_TTL_MS = 1000 * 60 * 15; // 15 minutes
const REFRESH_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export const ACCESS_COOKIE_NAME = 'cs_access';
export const REFRESH_COOKIE_NAME = 'cs_refresh';

export interface AuthUser {
  id: string;
  username: string;
  displayName: string;
  role: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
  authViaCookie?: boolean;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  const candidate = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (candidate.length !== original.length) return false;
  return crypto.timingSafeEqual(candidate, original);
}

export function safeCompareStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function hashToken(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

export function signAccessToken(user: AuthUser): string {
  const payload = {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
    typ: 'access',
    exp: Date.now() + ACCESS_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

// Kept as alias for backwards compatibility with existing imports
export const signSessionToken = signAccessToken;

export function verifySessionToken(token: string): AuthUser | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  if (!safeCompareStrings(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      id: string;
      username: string;
      displayName: string;
      role: string;
      exp: number;
    };
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return {
      id: parsed.id,
      username: parsed.username,
      displayName: parsed.displayName,
      role: parsed.role,
    };
  } catch {
    return null;
  }
}

export function isHttpsRequest(req: Request): boolean {
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
  return req.secure || proto === 'https';
}

function appendCookie(res: Response, cookieValue: string): void {
  const existing = res.getHeader('Set-Cookie');
  if (!existing) {
    res.setHeader('Set-Cookie', [cookieValue]);
  } else if (Array.isArray(existing)) {
    res.setHeader('Set-Cookie', [...existing, cookieValue]);
  } else {
    res.setHeader('Set-Cookie', [String(existing), cookieValue]);
  }
}

function formatCookie(
  name: string,
  value: string,
  options: { maxAgeSec: number; secure: boolean; path?: string }
): string {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    `Max-Age=${options.maxAgeSec}`,
    `Path=${options.path || '/'}`,
    'HttpOnly',
  ];
  const configuredSameSite = (process.env.COOKIE_SAMESITE || '').trim().toLowerCase();
  if (options.secure) {
    parts.push('Secure');
    if (configuredSameSite === 'strict') {
      parts.push('SameSite=Strict');
    } else if (configuredSameSite === 'lax') {
      parts.push('SameSite=Lax');
    } else {
      parts.push('SameSite=None', 'Partitioned');
    }
  } else {
    parts.push(configuredSameSite === 'lax' ? 'SameSite=Lax' : 'SameSite=Strict');
  }
  return parts.join('; ');
}

export function setAuthCookies(
  req: Request,
  res: Response,
  accessToken: string,
  refreshToken: string
): void {
  const secure = isHttpsRequest(req);
  appendCookie(
    res,
    formatCookie(ACCESS_COOKIE_NAME, accessToken, {
      maxAgeSec: Math.floor(ACCESS_TTL_MS / 1000),
      secure,
      path: '/',
    })
  );
  appendCookie(
    res,
    formatCookie(REFRESH_COOKIE_NAME, refreshToken, {
      maxAgeSec: Math.floor(REFRESH_TTL_MS / 1000),
      secure,
      path: '/api/auth',
    })
  );
}

export function clearAuthCookies(req: Request, res: Response): void {
  const secure = isHttpsRequest(req);
  appendCookie(res, formatCookie(ACCESS_COOKIE_NAME, '', { maxAgeSec: 0, secure, path: '/' }));
  appendCookie(
    res,
    formatCookie(REFRESH_COOKIE_NAME, '', { maxAgeSec: 0, secure, path: '/api/auth' })
  );
}

export function createSession(
  user: AuthUser,
  req: Request
): { accessToken: string; refreshToken: string; expiresAt: string } {
  const id = `ses-${crypto.randomBytes(8).toString('hex')}`;
  const refreshToken = crypto.randomBytes(32).toString('base64url');
  const refreshHash = hashToken(refreshToken);
  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + REFRESH_TTL_MS).toISOString();
  const userAgent = String(req.headers['user-agent'] || '').slice(0, 240);
  const ip = String(req.ip || req.socket.remoteAddress || '').slice(0, 80);

  // Clean up expired sessions & long-revoked tokens opportunistically (keep recent revoked rows for reuse detection)
  const retentionCutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  db.prepare('DELETE FROM sessions WHERE expires_at < ? OR (revoked_at IS NOT NULL AND revoked_at < ?)').run(
    now,
    retentionCutoff
  );

  db.prepare(
    `INSERT INTO sessions (id, user_id, username, display_name, role, refresh_token_hash, user_agent, ip, expires_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    user.id,
    user.username,
    user.displayName,
    user.role,
    refreshHash,
    userAgent,
    ip,
    expiresAt,
    now
  );

  return { accessToken: signAccessToken(user), refreshToken, expiresAt };
}

export function rotateSession(
  rawRefreshToken: string,
  req: Request
): { user: AuthUser; accessToken: string; refreshToken: string } | null {
  if (!rawRefreshToken || rawRefreshToken.length < 20) return null;
  const oldHash = hashToken(rawRefreshToken);
  const row = db
    .prepare(
      `SELECT id, user_id, username, display_name, role, expires_at, revoked_at
       FROM sessions WHERE refresh_token_hash = ?`
    )
    .get(oldHash) as
    | {
        id: string;
        user_id: string;
        username: string;
        display_name: string;
        role: string;
        expires_at: string;
        revoked_at: string | null;
      }
    | undefined;

  if (!row) return null;
  const nowIso = new Date().toISOString();

  // Reuse detection: replaying an already-revoked token revokes the user's active sessions
  if (row.revoked_at) {
    db.prepare('UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL').run(
      nowIso,
      row.user_id
    );
    return null;
  }

  if (new Date(row.expires_at).getTime() <= Date.now()) {
    db.prepare('UPDATE sessions SET revoked_at = ? WHERE id = ?').run(nowIso, row.id);
    return null;
  }

  const user: AuthUser = {
    id: row.user_id,
    username: row.username,
    displayName: row.display_name,
    role: row.role,
  };
  const nextRefresh = crypto.randomBytes(32).toString('base64url');
  const nextHash = hashToken(nextRefresh);
  const nextExpiry = new Date(Date.now() + REFRESH_TTL_MS).toISOString();
  const userAgent = String(req.headers['user-agent'] || '').slice(0, 240);
  const ip = String(req.ip || req.socket.remoteAddress || '').slice(0, 80);
  const nextId = `ses-${crypto.randomBytes(8).toString('hex')}`;

  // Mark old token revoked & insert rotated replacement so replays are detected
  const tx = db.transaction(() => {
    db.prepare('UPDATE sessions SET revoked_at = ? WHERE id = ?').run(nowIso, row.id);
    db.prepare(
      `INSERT INTO sessions (id, user_id, username, display_name, role, refresh_token_hash, user_agent, ip, expires_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      nextId,
      user.id,
      user.username,
      user.displayName,
      user.role,
      nextHash,
      userAgent,
      ip,
      nextExpiry,
      nowIso
    );
  });
  tx();

  return {
    user,
    accessToken: signAccessToken(user),
    refreshToken: nextRefresh,
  };
}

export function revokeSession(rawRefreshToken: string | undefined): void {
  if (!rawRefreshToken) return;
  const hash = hashToken(rawRefreshToken);
  db.prepare('UPDATE sessions SET revoked_at = ? WHERE refresh_token_hash = ?').run(
    new Date().toISOString(),
    hash
  );
}

export function getAdminPasscodeEnv(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

export function hasAnyUser(): boolean {
  const row = db.prepare('SELECT COUNT(*) as total FROM users').get() as { total: number };
  return row.total > 0;
}

export function verifyCsrfForCookieMutation(req: Request): boolean {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return true;

  // Custom header check (browsers block cross-site custom headers without CORS preflight)
  const requestedWith = String(req.headers['x-requested-with'] || '');
  if (requestedWith === 'CetakStudio') return true;

  const origin = req.headers.origin ? String(req.headers.origin) : '';
  if (!origin) return true; // Non-browser clients / same-origin form posts without Origin

  const forwardedHost = String(req.headers['x-forwarded-host'] || '')
    .split(',')[0]
    .trim();
  const host = forwardedHost || String(req.headers.host || '').trim();
  const allowedOriginsEnv = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (allowedOriginsEnv.includes(origin)) return true;

  try {
    const parsed = new URL(origin);
    return parsed.host === host;
  } catch {
    return false;
  }
}

export function readAuthFromRequest(req: Request): {
  user: AuthUser | null;
  viaCookie: boolean;
} {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const token = header.slice('Bearer '.length).trim();
    const user = verifySessionToken(token);
    if (user) return { user, viaCookie: false };
  }

  const cookieToken = (req.cookies?.[ACCESS_COOKIE_NAME] as string | undefined) || '';
  if (cookieToken) {
    const user = verifySessionToken(cookieToken);
    if (user) return { user, viaCookie: true };
  }

  return { user: null, viaCookie: false };
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const { user, viaCookie } = readAuthFromRequest(req);
  if (!user) {
    res.status(401).json({ error: 'Sesi login Admin/Desainer diperlukan.' });
    return;
  }
  if (viaCookie && !verifyCsrfForCookieMutation(req)) {
    res.status(403).json({ error: 'Permintaan lintas domain tidak diizinkan.' });
    return;
  }
  req.user = user;
  req.authViaCookie = viaCookie;
  next();
}

// ================= LOGIN LOCKOUT TRACKER (SQLITE-PERSISTED) =================
const MAX_FAILED_LOGINS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes
const LOCKOUT_RESET_WINDOW_MS = 30 * 60 * 1000; // 30 minutes

function getLockoutKey(ip: string, username: string): string {
  return `${ip}|${username.toLowerCase().trim()}`;
}

function getLockoutRow(key: string): {
  failures: number;
  locked_until: number;
  last_attempt_at: number;
} | undefined {
  return db
    .prepare(
      'SELECT failures, locked_until, last_attempt_at FROM login_lockouts WHERE lock_key = ?'
    )
    .get(key) as
    | { failures: number; locked_until: number; last_attempt_at: number }
    | undefined;
}

export function checkLoginLockout(
  ip: string,
  username: string
): { locked: boolean; retryAfterSec: number } {
  const key = getLockoutKey(ip, username);
  const now = Date.now();
  const entry = getLockoutRow(key);
  if (!entry) return { locked: false, retryAfterSec: 0 };

  if (entry.locked_until > now) {
    return { locked: true, retryAfterSec: Math.ceil((entry.locked_until - now) / 1000) };
  }
  if (now - entry.last_attempt_at > LOCKOUT_RESET_WINDOW_MS) {
    db.prepare('DELETE FROM login_lockouts WHERE lock_key = ?').run(key);
  }
  return { locked: false, retryAfterSec: 0 };
}

export function recordFailedLogin(ip: string, username: string): {
  locked: boolean;
  retryAfterSec: number;
  remainingAttempts: number;
} {
  const key = getLockoutKey(ip, username);
  const now = Date.now();

  // Opportunistically prune stale lockout rows
  db.prepare('DELETE FROM login_lockouts WHERE last_attempt_at < ? AND locked_until < ?').run(
    now - LOCKOUT_RESET_WINDOW_MS,
    now
  );

  const prev = getLockoutRow(key);
  const failures =
    prev && now - prev.last_attempt_at <= LOCKOUT_RESET_WINDOW_MS ? prev.failures + 1 : 1;

  if (failures >= MAX_FAILED_LOGINS) {
    const lockedUntil = now + LOCKOUT_DURATION_MS;
    db.prepare(
      `INSERT INTO login_lockouts (lock_key, failures, locked_until, last_attempt_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(lock_key) DO UPDATE SET
         failures = excluded.failures,
         locked_until = excluded.locked_until,
         last_attempt_at = excluded.last_attempt_at`
    ).run(key, failures, lockedUntil, now);
    return {
      locked: true,
      retryAfterSec: Math.ceil(LOCKOUT_DURATION_MS / 1000),
      remainingAttempts: 0,
    };
  }

  db.prepare(
    `INSERT INTO login_lockouts (lock_key, failures, locked_until, last_attempt_at)
     VALUES (?, ?, 0, ?)
     ON CONFLICT(lock_key) DO UPDATE SET
       failures = excluded.failures,
       locked_until = 0,
       last_attempt_at = excluded.last_attempt_at`
  ).run(key, failures, now);
  return {
    locked: false,
    retryAfterSec: 0,
    remainingAttempts: MAX_FAILED_LOGINS - failures,
  };
}

export function clearFailedLogins(ip: string, username: string): void {
  db.prepare('DELETE FROM login_lockouts WHERE lock_key = ?').run(getLockoutKey(ip, username));
}

export function resetAllLoginLockouts(): void {
  db.prepare('DELETE FROM login_lockouts').run();
}
