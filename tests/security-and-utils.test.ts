import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import type { Server } from 'node:http';
import { getCalendarSlidePlan, getJavanesePasaran } from '../src/lib/calendar';
import { sanitizeSpreadsheetCell } from '../src/lib/spreadsheetSafety';

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cetakstudio-test-'));
const tempDbPath = path.join(tempDir, 'test.db');
process.env.SQLITE_DB_PATH = tempDbPath;
process.env.ADMIN_PASSCODE = '';
process.env.NODE_ENV = 'test';

let server: Server;
let baseUrl = '';
let accessToken = '';
let refreshCookie = '';
let accessCookie = '';
let seededVerifyCode = '';
let sampleTemplateId = '';

function extractCookies(res: Response): Map<string, string> {
  const map = new Map<string, string>();
  const setCookies =
    typeof res.headers.getSetCookie === 'function'
      ? res.headers.getSetCookie()
      : res.headers.get('set-cookie')
        ? [res.headers.get('set-cookie') as string]
        : [];
  for (const raw of setCookies) {
    const first = raw.split(';')[0];
    const eq = first.indexOf('=');
    if (eq > 0) {
      map.set(first.slice(0, eq).trim(), first.slice(eq + 1).trim());
    }
  }
  return map;
}

describe('CetakStudio utilities & security suite', () => {
  before(async () => {
    const { initDatabase } = await import('../server/db');
    const { createApp } = await import('../server');
    initDatabase();
    const app = createApp({ skipInitDb: true, disableRateLimit: true });
    await new Promise<void>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => resolve());
    });
    const addr = server.address();
    assert.ok(addr && typeof addr === 'object');
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    const { db } = await import('../server/db');
    db.close();
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('computes Indonesian calendar slide plan covering Jan-Des and Pasaran Jawa', () => {
    const wallSlides = getCalendarSlidePlan('wall-12');
    assert.equal(wallSlides.length, 12);
    assert.equal(wallSlides[0].startMonth, 1);
    assert.equal(wallSlides[11].startMonth, 12);

    const biMonthlySlides = getCalendarSlidePlan('wall-6');
    assert.equal(biMonthlySlides.length, 6);

    const singlePoster = getCalendarSlidePlan('wall-1');
    assert.equal(singlePoster.length, 1);

    const pasaran = getJavanesePasaran(2026, 0, 1);
    assert.ok(['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon'].includes(pasaran));
  });

  it('applies SQLite migrations idempotently and produces valid backups', async () => {
    const { backupDatabase, getSchemaVersion, runMigrations } = await import('../server/db');
    assert.ok(getSchemaVersion() >= 5);
    const secondRun = runMigrations();
    assert.equal(secondRun.applied.length, 0);

    const backup = await backupDatabase('unit');
    const backupFile = path.join(path.dirname(tempDbPath), 'backups', backup.filename);
    const manifestFile = path.join(path.dirname(tempDbPath), 'backups', backup.manifestFilename);
    assert.ok(fs.existsSync(backupFile));
    assert.ok(fs.existsSync(manifestFile));
    assert.ok(backup.sizeBytes > 0);
  });

  it('sets hardened security headers including CSP frame-ancestors', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    const csp = res.headers.get('content-security-policy') || '';
    assert.ok(csp.includes("default-src 'self'"));
    assert.ok(csp.includes('frame-ancestors'));
    assert.equal(res.headers.get('x-powered-by'), null);
    assert.equal(res.headers.get('x-frame-options'), null);

    const notFound = await fetch(`${baseUrl}/api/route-yang-tidak-ada`);
    assert.equal(notFound.status, 404);
    assert.ok((notFound.headers.get('content-type') || '').includes('application/json'));
  });

  it('blocks unauthenticated access to private studio endpoints', async () => {
    const endpoints: Array<[string, string]> = [
      ['GET', '/api/projects'],
      ['GET', '/api/batches'],
      ['GET', '/api/certificates'],
      ['GET', '/api/admin/backups'],
      ['POST', '/api/admin/backup'],
    ];
    for (const [method, endpoint] of endpoints) {
      const res = await fetch(`${baseUrl}${endpoint}`, { method });
      assert.equal(res.status, 401, `${method} ${endpoint} should require auth`);
    }
  });

  it('enforces first-run admin setup password rules and issues HttpOnly session cookies', async () => {
    const weak = await fetch(`${baseUrl}/api/auth/setup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'CetakStudio' },
      body: JSON.stringify({ username: 'admin', displayName: 'Admin', password: '123' }),
    });
    assert.equal(weak.status, 400);

    const common = await fetch(`${baseUrl}/api/auth/setup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'CetakStudio' },
      body: JSON.stringify({ username: 'admin', displayName: 'Admin', password: 'password123' }),
    });
    assert.equal(common.status, 400);

    const setup = await fetch(`${baseUrl}/api/auth/setup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'CetakStudio' },
      body: JSON.stringify({
        username: 'admin',
        displayName: 'Admin Percetakan',
        password: 'StrongPassword!2026',
      }),
    });
    assert.equal(setup.status, 201);
    const data = (await setup.json()) as { token: string; user: { username: string } };
    assert.ok(data.token);
    assert.equal(data.user.username, 'admin');
    accessToken = data.token;

    const cookies = extractCookies(setup);
    assert.ok(cookies.get('cs_access'));
    assert.ok(cookies.get('cs_refresh'));
    accessCookie = cookies.get('cs_access')!;
    refreshCookie = cookies.get('cs_refresh')!;

    const secondSetup = await fetch(`${baseUrl}/api/auth/setup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'CetakStudio' },
      body: JSON.stringify({
        username: 'attacker',
        displayName: 'Attacker',
        password: 'AnotherStrongPassword!',
      }),
    });
    assert.equal(secondSetup.status, 409);
  });

  it('locks out brute-force login attempts with 429 and Retry-After', async () => {
    const { resetAllLoginLockouts } = await import('../server/auth');
    resetAllLoginLockouts();

    for (let i = 0; i < 4; i++) {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'CetakStudio' },
        body: JSON.stringify({ username: 'admin', password: `wrong-${i}` }),
      });
      assert.equal(res.status, 401);
    }

    const lockedRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'CetakStudio' },
      body: JSON.stringify({ username: 'admin', password: 'wrong-5' }),
    });
    assert.equal(lockedRes.status, 429);
    assert.ok(lockedRes.headers.get('retry-after'));

    const { db } = await import('../server/db');
    const lockRows = db
      .prepare('SELECT COUNT(*) as total FROM login_lockouts WHERE locked_until > ?')
      .get(Date.now()) as { total: number };
    assert.ok(lockRows.total >= 1);

    resetAllLoginLockouts();
  });

  it('rotates refresh cookie and revokes session on logout', async () => {
    const cookieAuthRes = await fetch(`${baseUrl}/api/projects`, {
      headers: { Cookie: `cs_access=${accessCookie}` },
    });
    assert.equal(cookieAuthRes.status, 200);

    const refreshRes = await fetch(`${baseUrl}/api/auth/refresh`, {
      method: 'POST',
      headers: {
        Cookie: `cs_refresh=${refreshCookie}`,
        'X-Requested-With': 'CetakStudio',
      },
    });
    assert.equal(refreshRes.status, 200);
    const rotatedCookies = extractCookies(refreshRes);
    const newRefresh = rotatedCookies.get('cs_refresh')!;
    assert.ok(newRefresh && newRefresh !== refreshCookie);

    // Old refresh token is now invalid AND triggers family revocation of rotated session
    const replayRes = await fetch(`${baseUrl}/api/auth/refresh`, {
      method: 'POST',
      headers: {
        Cookie: `cs_refresh=${refreshCookie}`,
        'X-Requested-With': 'CetakStudio',
      },
    });
    assert.equal(replayRes.status, 401);

    const afterReplay = await fetch(`${baseUrl}/api/auth/refresh`, {
      method: 'POST',
      headers: {
        Cookie: `cs_refresh=${newRefresh}`,
        'X-Requested-With': 'CetakStudio',
      },
    });
    assert.equal(afterReplay.status, 401);

    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: {
        Cookie: `cs_refresh=${newRefresh}`,
        'X-Requested-With': 'CetakStudio',
      },
    });
    assert.equal(logoutRes.status, 200);

    const afterLogout = await fetch(`${baseUrl}/api/auth/refresh`, {
      method: 'POST',
      headers: {
        Cookie: `cs_refresh=${newRefresh}`,
        'X-Requested-With': 'CetakStudio',
      },
    });
    assert.equal(afterLogout.status, 401);
  });

  it('paginates /api/templates and fetches single template doc via /api/templates/:id', async () => {
    const page = await fetch(`${baseUrl}/api/templates?category=sertifikat&limit=5&offset=0`);
    assert.equal(page.status, 200);
    const body = (await page.json()) as {
      items: Array<{ id: string; doc: unknown }>;
      total: number;
      limit: number;
      hasMore: boolean;
      counts: Record<string, number>;
    };
    assert.equal(body.items.length, 5);
    assert.equal(body.limit, 5);
    assert.equal(body.hasMore, true);
    assert.ok(body.counts.all >= 2000);
    sampleTemplateId = body.items[0].id;

    // Excessive limit must be capped at 100
    const capped = await fetch(`${baseUrl}/api/templates?limit=9999&includeDoc=0`);
    const cappedBody = (await capped.json()) as { items: unknown[]; limit: number };
    assert.equal(cappedBody.limit, 100);
    assert.ok(cappedBody.items.length <= 100);

    const single = await fetch(`${baseUrl}/api/templates/${encodeURIComponent(sampleTemplateId)}`);
    assert.equal(single.status, 200);
    const singleBody = (await single.json()) as { id: string; doc: Record<string, unknown> };
    assert.equal(singleBody.id, sampleTemplateId);
    assert.ok(singleBody.doc && typeof singleBody.doc === 'object');
  });

  it('blocks recipient enumeration on /api/portal/search and exposes only minimal verification info', async () => {
    const batchRes = await fetch(`${baseUrl}/api/batches`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        projectName: 'Seminar Nasional 2026',
        numberPattern: '001/SEM/2026',
        exportFormat: 'pdf',
        docSnapshot: { version: 1, spec: { category: 'sertifikat', widthMm: 297, heightMm: 210, presetName: 'A4', bleedMm: 3, orientation: 'landscape', backgroundColor: '#FAF8F4' }, elements: [] },
        records: [
          {
            nama: 'Fathian Raffasaya',
            nomor: '001/SEM/2026',
            peran: 'Peserta',
            instansi: 'Universitas Nusantara',
            tanggal: '2026-12-25',
            secretNote: 'INTERNAL-ONLY-DATA',
          },
        ],
      }),
    });
    assert.equal(batchRes.status, 201);
    const batchBody = (await batchRes.json()) as {
      certificates: Array<{ verifyCode: string }>;
    };
    seededVerifyCode = batchBody.certificates[0].verifyCode;
    assert.match(seededVerifyCode, /^CS-\d{4}-[A-F0-9]{12}$/);

    // Duplicate client-supplied verify code must return 409 and never overwrite existing certificate
    const dupBatchRes = await fetch(`${baseUrl}/api/batches`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        projectName: 'Batch Penimpaan',
        numberPattern: '999/DUP/2026',
        exportFormat: 'pdf',
        docSnapshot: { version: 1, spec: { category: 'sertifikat', widthMm: 297, heightMm: 210, presetName: 'A4', bleedMm: 3, orientation: 'landscape', backgroundColor: '#FAF8F4' }, elements: [] },
        records: [
          { nama: 'Penerima Palsu', nomor: '999/DUP/2026', kode: seededVerifyCode },
        ],
      }),
    });
    assert.equal(dupBatchRes.status, 409);

    // Empty and short queries rejected
    const emptyRes = await fetch(`${baseUrl}/api/portal/search`);
    assert.equal(emptyRes.status, 400);
    const shortRes = await fetch(`${baseUrl}/api/portal/search?q=fa`);
    assert.equal(shortRes.status, 400);

    // Valid name query finds certificate without leaking extraData/internal fields
    const okRes = await fetch(`${baseUrl}/api/portal/search?q=Fathian`);
    assert.equal(okRes.status, 200);
    const rows = (await okRes.json()) as Array<Record<string, unknown>>;
    assert.equal(rows.length, 1);
    assert.equal(rows[0].verifyCode, seededVerifyCode);
    assert.equal('extraData' in rows[0], false);
    assert.equal('batchId' in rows[0], false);

    // QR verification endpoint returns original recipient unchanged without extraData
    const verifyRes = await fetch(`${baseUrl}/api/verify/${seededVerifyCode}`);
    assert.equal(verifyRes.status, 200);
    const verifyBody = (await verifyRes.json()) as {
      verified: boolean;
      certificate: Record<string, unknown>;
    };
    assert.equal(verifyBody.verified, true);
    assert.equal(verifyBody.certificate.recipientName, 'Fathian Raffasaya');
    assert.equal('extraData' in verifyBody.certificate, false);
    assert.equal(JSON.stringify(verifyBody).includes('INTERNAL-ONLY-DATA'), false);

    // Ensure raw unexpected fields are not persisted in SQLite extra_data_json
    const { db } = await import('../server/db');
    const storedCert = db
      .prepare('SELECT extra_data_json FROM certificates WHERE verify_code = ?')
      .get(seededVerifyCode) as { extra_data_json: string };
    assert.equal(storedCert.extra_data_json, '{}');
  });

  it('neutralizes spreadsheet formula injection and validates resource IDs', async () => {
    assert.equal(sanitizeSpreadsheetCell('=CMD|"/C calc"!A0'), '\'=CMD|"/C calc"!A0');
    assert.equal(sanitizeSpreadsheetCell('+123'), "'+123");
    assert.equal(sanitizeSpreadsheetCell('-SUM(A1:A2)'), "'-SUM(A1:A2)");
    assert.equal(sanitizeSpreadsheetCell('@HYPERLINK("http://x")'), '\'@HYPERLINK("http://x")');
    assert.equal(sanitizeSpreadsheetCell('Budi Santoso'), 'Budi Santoso');

    const badId = await fetch(`${baseUrl}/api/projects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ id: '../evil id!', name: 'Test', doc: { spec: {}, elements: [] } }),
    });
    assert.equal(badId.status, 400);
  });

  it('rejects spoofed image uploads failing magic-byte validation and path traversal attempts', async () => {
    const form = new FormData();
    const fakePng = new Blob([Buffer.from('not-actually-a-png-file-payload')], {
      type: 'image/png',
    });
    form.append('file', fakePng, 'spoof.png');

    const uploadRes = await fetch(`${baseUrl}/api/uploads/image`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: form,
    });
    assert.equal(uploadRes.status, 400);

    const traversal = await fetch(`${baseUrl}/api/uploads/..%2F..%2Fpackage.json`);
    assert.ok([400, 403, 404].includes(traversal.status));
  });
});
