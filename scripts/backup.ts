import dotenv from 'dotenv';
import { backupDatabase, initDatabase } from '../server/db';

dotenv.config();
initDatabase();

async function main() {
  const reason = process.argv[2] || 'cli';
  const result = await backupDatabase(reason);
  console.log(
    `Backup selesai: data/backups/${result.filename} (${Math.round(result.sizeBytes / 1024)} KB, schema v${result.schemaVersion}, ${result.uploadsCount} file upload tercatat)`
  );
}

main().catch((err) => {
  console.error('Gagal membuat backup database:', err);
  process.exit(1);
});
