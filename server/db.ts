import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { DEFAULT_INDONESIAN_HOLIDAYS } from '../src/lib/calendar';
import { SEED_TEMPLATES } from '../src/data/seedTemplates';

const defaultDbPath = path.resolve(process.cwd(), 'data', 'cetakstudio.db');
const configuredPath = process.env.SQLITE_DB_PATH
  ? path.resolve(process.cwd(), process.env.SQLITE_DB_PATH)
  : defaultDbPath;

fs.mkdirSync(path.dirname(configuredPath), { recursive: true });

export const db = new Database(configuredPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase(): void {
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

  const upsertTemplate = db.prepare(`
    INSERT OR REPLACE INTO templates (id, name, category, description, is_system, doc_json, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const upsertHoliday = db.prepare(`
    INSERT OR IGNORE INTO calendar_holidays (id, date, name, type, is_custom)
    VALUES (?, ?, ?, ?, 0)
  `);

  const seedTx = db.transaction(() => {
    for (const oldId of legacyIds) {
      deleteLegacy.run(oldId);
    }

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

    for (const h of DEFAULT_INDONESIAN_HOLIDAYS) {
      upsertHoliday.run(h.id, h.date, h.name, h.type);
    }
  });

  seedTx();
}
