import Database from 'better-sqlite3';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { DEFAULT_INDONESIAN_HOLIDAYS } from '../src/lib/calendar';
import { SEED_TEMPLATES } from '../src/data/seedTemplates';

const defaultDbPath = path.resolve(process.cwd(), 'data', 'cetakstudio.db');
export const DB_PATH = process.env.SQLITE_DB_PATH
  ? path.resolve(process.cwd(), process.env.SQLITE_DB_PATH)
  : defaultDbPath;

export const DATA_DIR = path.dirname(DB_PATH);
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
export const BACKUPS_DIR = path.resolve(DATA_DIR, 'backups');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.mkdirSync(BACKUPS_DIR, { recursive: true });

export const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.pragma('busy_timeout = 5000');

for (const dbFile of [DB_PATH, `${DB_PATH}-wal`, `${DB_PATH}-shm`]) {
  try {
    if (fs.existsSync(dbFile)) {
      fs.chmodSync(dbFile, 0o600);
    }
  } catch {
    // Ignore on filesystems that do not support POSIX chmod
  }
}

interface Migration {
  version: number;
  name: string;
  up: () => void;
}

const MIGRATIONS: Migration[] = [
  {
    version: 1,
    name: 'initial_schema',
    up: () => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          username TEXT UNIQUE NOT NULL,
          display_name TEXT NOT NULL,
          password_hash TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'admin',
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS templates (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          category TEXT NOT NULL,
          description TEXT NOT NULL DEFAULT '',
          is_system INTEGER NOT NULL DEFAULT 0,
          doc_json TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS projects (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          category TEXT NOT NULL,
          template_id TEXT,
          doc_json TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          FOREIGN KEY (template_id) REFERENCES templates(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS bulk_batches (
          id TEXT PRIMARY KEY,
          project_name TEXT NOT NULL,
          number_pattern TEXT NOT NULL,
          total_records INTEGER NOT NULL DEFAULT 0,
          export_format TEXT NOT NULL DEFAULT 'pdf',
          doc_snapshot_json TEXT NOT NULL,
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS certificates (
          id TEXT PRIMARY KEY,
          batch_id TEXT,
          verify_code TEXT UNIQUE NOT NULL,
          cert_number TEXT NOT NULL,
          recipient_name TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT '',
          organization TEXT NOT NULL DEFAULT '',
          issued_date TEXT NOT NULL DEFAULT '',
          event_title TEXT NOT NULL DEFAULT '',
          extra_data_json TEXT NOT NULL DEFAULT '{}',
          download_count INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL,
          FOREIGN KEY (batch_id) REFERENCES bulk_batches(id) ON DELETE SET NULL
        );

        CREATE INDEX IF NOT EXISTS idx_certificates_code ON certificates(verify_code);
        CREATE INDEX IF NOT EXISTS idx_certificates_name ON certificates(recipient_name);

        CREATE TABLE IF NOT EXISTS calendar_holidays (
          id TEXT PRIMARY KEY,
          date TEXT NOT NULL,
          name TEXT NOT NULL,
          type TEXT NOT NULL DEFAULT 'nasional',
          is_custom INTEGER NOT NULL DEFAULT 0
        );
      `);
    },
  },
  {
    version: 2,
    name: 'sessions_and_audit',
    up: () => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS sessions (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          username TEXT NOT NULL,
          display_name TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'admin',
          refresh_token_hash TEXT UNIQUE NOT NULL,
          user_agent TEXT NOT NULL DEFAULT '',
          ip TEXT NOT NULL DEFAULT '',
          expires_at TEXT NOT NULL,
          revoked_at TEXT,
          created_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
        CREATE INDEX IF NOT EXISTS idx_sessions_refresh_hash ON sessions(refresh_token_hash);

        CREATE TABLE IF NOT EXISTS app_meta (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );
      `);
    },
  },
  {
    version: 3,
    name: 'template_query_indexes',
    up: () => {
      db.exec(`
        CREATE INDEX IF NOT EXISTS idx_templates_category_sort
          ON templates(category, is_system DESC, updated_at DESC);
        CREATE INDEX IF NOT EXISTS idx_templates_name
          ON templates(name);
        CREATE INDEX IF NOT EXISTS idx_projects_updated
          ON projects(updated_at DESC);
        CREATE INDEX IF NOT EXISTS idx_batches_created
          ON bulk_batches(created_at DESC);
      `);
    },
  },
  {
    version: 4,
    name: 'persistent_login_lockouts',
    up: () => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS login_lockouts (
          lock_key TEXT PRIMARY KEY,
          failures INTEGER NOT NULL DEFAULT 0,
          locked_until INTEGER NOT NULL DEFAULT 0,
          last_attempt_at INTEGER NOT NULL DEFAULT 0
        );
        CREATE INDEX IF NOT EXISTS idx_login_lockouts_last_attempt
          ON login_lockouts(last_attempt_at);
      `);
    },
  },
  {
    version: 5,
    name: 'resource_ownership_columns',
    up: () => {
      const addColumnIfMissing = (table: string, column: string, def: string) => {
        const cols = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
        if (!cols.some((c) => c.name === column)) {
          db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${def}`);
        }
      };
      addColumnIfMissing('templates', 'owner_id', 'TEXT');
      addColumnIfMissing('projects', 'owner_id', 'TEXT');
      addColumnIfMissing('calendar_holidays', 'owner_id', 'TEXT');
      db.exec(`
        CREATE INDEX IF NOT EXISTS idx_projects_owner ON projects(owner_id);
        CREATE INDEX IF NOT EXISTS idx_templates_owner ON templates(owner_id);
      `);
    },
  },
];

export function runMigrations(): { applied: string[]; currentVersion: number } {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL
    );
  `);

  const appliedRows = db
    .prepare('SELECT version FROM schema_migrations ORDER BY version ASC')
    .all() as Array<{ version: number }>;
  const appliedVersions = new Set(appliedRows.map((r) => r.version));
  const applied: string[] = [];

  for (const migration of MIGRATIONS) {
    if (appliedVersions.has(migration.version)) continue;
    const tx = db.transaction(() => {
      migration.up();
      db.prepare(
        'INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)'
      ).run(migration.version, migration.name, new Date().toISOString());
    });
    tx();
    applied.push(`${migration.version}_${migration.name}`);
  }

  const latest = MIGRATIONS[MIGRATIONS.length - 1]?.version ?? 0;
  return { applied, currentVersion: latest };
}

export function getSchemaVersion(): number {
  try {
    const row = db
      .prepare('SELECT MAX(version) as version FROM schema_migrations')
      .get() as { version: number | null };
    return row?.version ?? 0;
  } catch {
    return 0;
  }
}

function computeSeedFingerprint(): string {
  const hash = crypto.createHash('sha256');
  hash.update(String(SEED_TEMPLATES.length));
  for (const tpl of SEED_TEMPLATES) {
    hash.update(`|${tpl.id}:${tpl.updatedAt}`);
  }
  return hash.digest('hex').slice(0, 24);
}

export function initDatabase(options?: { forceSeed?: boolean }): void {
  runMigrations();

  const fingerprint = computeSeedFingerprint();
  const metaRow = db
    .prepare("SELECT value FROM app_meta WHERE key = 'seed_fingerprint'")
    .get() as { value: string } | undefined;
  const templateCount = (
    db.prepare('SELECT COUNT(*) as total FROM templates WHERE is_system = 1').get() as {
      total: number;
    }
  ).total;

  const shouldSeedTemplates =
    options?.forceSeed ||
    metaRow?.value !== fingerprint ||
    templateCount !== SEED_TEMPLATES.length;

  const legacyIds = [
    'tpl-cert-classic',
    'tpl-cert-modern',
    'tpl-flyer-workshop',
    'tpl-flyer-ig',
    'tpl-banner-rollup',
    'tpl-banner-outdoor',
    'tpl-cal-desk-2027',
    'tpl-cal-wall-12',
  ];
  const deleteLegacy = db.prepare('DELETE FROM templates WHERE id = ? AND is_system = 1');
  const deleteOldPro = db.prepare(
    "DELETE FROM templates WHERE (id LIKE 'tpl-pro-%' OR id LIKE 'pro-%') AND is_system = 1"
  );
  const deleteOldVioletMedia = db.prepare(
    "DELETE FROM templates WHERE (id LIKE 'violet-flyer-%' OR id LIKE 'violet-banner-%' OR id LIKE 'violet-cal-%') AND is_system = 1"
  );

  const upsertTemplate = db.prepare(`
    INSERT OR REPLACE INTO templates (id, name, category, description, is_system, doc_json, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const upsertHoliday = db.prepare(`
    INSERT OR IGNORE INTO calendar_holidays (id, date, name, type, is_custom)
    VALUES (?, ?, ?, ?, 0)
  `);

  const upsertMeta = db.prepare(`
    INSERT OR REPLACE INTO app_meta (key, value, updated_at)
    VALUES (?, ?, ?)
  `);

  const seedTx = db.transaction(() => {
    if (shouldSeedTemplates) {
      for (const oldId of legacyIds) {
        deleteLegacy.run(oldId);
      }
      deleteOldPro.run();
      deleteOldVioletMedia.run();

      for (const tpl of SEED_TEMPLATES) {
        upsertTemplate.run(
          tpl.id,
          tpl.name,
          tpl.category,
          tpl.description,
          tpl.isSystem ? 1 : 0,
          JSON.stringify(tpl.doc),
          tpl.createdAt,
          tpl.updatedAt
        );
      }

      upsertMeta.run('seed_fingerprint', fingerprint, new Date().toISOString());
    }

    for (const h of DEFAULT_INDONESIAN_HOLIDAYS) {
      upsertHoliday.run(h.id, h.date, h.name, h.type);
    }
  });

  seedTx();
}

export interface BackupResult {
  filename: string;
  manifestFilename: string;
  sizeBytes: number;
  uploadsCount: number;
  schemaVersion: number;
  reason: string;
  createdAt: string;
}

export async function backupDatabase(reason = 'manual'): Promise<BackupResult> {
  fs.mkdirSync(BACKUPS_DIR, { recursive: true });
  const safeReason = reason.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'manual';
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `cetakstudio-${stamp}-${safeReason}.db`;
  const manifestFilename = `cetakstudio-${stamp}-${safeReason}.manifest.json`;
  const destDbPath = path.resolve(BACKUPS_DIR, filename);
  const destManifestPath = path.resolve(BACKUPS_DIR, manifestFilename);

  if (
    !destDbPath.startsWith(BACKUPS_DIR + path.sep) ||
    !destManifestPath.startsWith(BACKUPS_DIR + path.sep)
  ) {
    throw new Error('Lokasi file backup tidak valid.');
  }

  await db.backup(destDbPath);
  try {
    fs.chmodSync(destDbPath, 0o600);
  } catch {
    // Ignore on filesystems that do not support POSIX chmod
  }

  const uploadFiles = fs.existsSync(UPLOADS_DIR)
    ? fs
        .readdirSync(UPLOADS_DIR)
        .filter((f) => fs.statSync(path.join(UPLOADS_DIR, f)).isFile())
        .map((f) => {
          const stat = fs.statSync(path.join(UPLOADS_DIR, f));
          return { name: f, sizeBytes: stat.size, modifiedAt: stat.mtime.toISOString() };
        })
    : [];

  const stat = fs.statSync(destDbPath);
  const createdAt = new Date().toISOString();
  const schemaVersion = getSchemaVersion();

  const manifest = {
    filename,
    reason: safeReason,
    createdAt,
    schemaVersion,
    dbSizeBytes: stat.size,
    uploadsCount: uploadFiles.length,
    uploads: uploadFiles,
  };
  fs.writeFileSync(destManifestPath, JSON.stringify(manifest, null, 2), {
    encoding: 'utf8',
    mode: 0o600,
  });
  try {
    fs.chmodSync(destManifestPath, 0o600);
  } catch {
    // Ignore on filesystems that do not support POSIX chmod
  }

  // Keep only the latest 10 backup pairs to prevent unbounded disk growth
  const existingDbs = fs
    .readdirSync(BACKUPS_DIR)
    .filter((f) => f.endsWith('.db'))
    .sort()
    .reverse();
  for (const oldFile of existingDbs.slice(10)) {
    const oldDb = path.resolve(BACKUPS_DIR, oldFile);
    const oldManifest = path.resolve(BACKUPS_DIR, oldFile.replace(/\.db$/, '.manifest.json'));
    if (oldDb.startsWith(BACKUPS_DIR + path.sep) && fs.existsSync(oldDb)) {
      fs.unlinkSync(oldDb);
    }
    if (oldManifest.startsWith(BACKUPS_DIR + path.sep) && fs.existsSync(oldManifest)) {
      fs.unlinkSync(oldManifest);
    }
  }

  return {
    filename,
    manifestFilename,
    sizeBytes: stat.size,
    uploadsCount: uploadFiles.length,
    schemaVersion,
    reason: safeReason,
    createdAt,
  };
}

export function listBackups(): Array<{
  filename: string;
  sizeBytes: number;
  createdAt: string;
}> {
  if (!fs.existsSync(BACKUPS_DIR)) return [];
  return fs
    .readdirSync(BACKUPS_DIR)
    .filter((f) => f.endsWith('.db'))
    .sort()
    .reverse()
    .map((filename) => {
      const stat = fs.statSync(path.join(BACKUPS_DIR, filename));
      return {
        filename,
        sizeBytes: stat.size,
        createdAt: stat.mtime.toISOString(),
      };
    });
}
