# CetakStudio

Studio desain dan cetak massal profesional untuk **sertifikat, flyer multi-slide, banner, dan kalender Indonesia** (lengkap dengan pasaran Jawa & tanggal merah nasional), siap dipakai di **web** maupun dibungkus sebagai **APK Android (Capacitor)**.

Seluruh font dibundel lokal menggunakan `@fontsource/*` sehingga tampilan tetap identik saat digunakan offline tanpa CDN eksternal.

## Fitur Utama

- **Galeri 3.100 Template Siap Cetak** (1.000 Sertifikat, 700 Flyer, 700 Banner, 700 Kalender) dengan **pagination server-side** agar ringan di HP/APK.
- **Editor Visual & Bolak-Balik**: Drag & drop elemen, teks dinamis (`{{nama}}`, `{{nomor}}`, dsb.), tabel ala Excel tanpa batas kolom/baris, tanda tangan, stempel/watermark, crop/filter, dan hapus latar gambar.
- **Kalender 1 Tahun Otomatis**: Dukungan kalender dinding 12 lembar, kalender duduk 6 lembar bolak-balik, lengkap dengan hari libur nasional & pasaran Jawa.
- **Flyer Multi-Slide**: Tambah, duplikasi, dan ekspor banyak slide ke satu PDF atau ZIP PNG/JPG.
- **Cetak Massal (CSV/Excel)**: Generate ratusan hingga ribuan sertifikat PDF/PNG/JPG + penerbitan kode verifikasi QR unik.
- **Portal Verifikasi QR Aman**: Pencarian publik wajib kode verifikasi lengkap (`CS-2026-XXXXXX`) atau minimal 3 karakter nama/nomor agar data penerima tidak dapat di-enumerate secara terbuka.
- **Mode Lokal & Mode Server SQLite**: Tetap nyaman dipakai offline via IndexedDB, serta mendukung sinkronisasi SQLite aman saat admin login.

## Struktur Proyek

```text
.
├── server.ts                 # Express API server (security headers, rate limit, pagination, auth)
├── server/
│   ├── auth.ts               # scrypt hashing, rotating HttpOnly refresh cookie, CSRF check, lockout
│   └── db.ts                 # SQLite WAL, migrasi schema berversi, sesi, dan online backup
├── scripts/
│   └── backup.ts             # Utilitas backup database & manifest uploads (npm run backup)
├── src/
│   ├── components/           # StudioHeader, SlideBar, MobileBottomBar, TemplateGalleryView, modal editor
│   ├── hooks/                # useAuth, useEditorHistory
│   ├── lib/                  # api.ts, calendar.ts, bulkExport.ts, canvasRenderer.ts, indexedDb.ts
│   └── data/                 # Preset kertas dan library template
├── tests/                    # Automated tests (node:test via tsx)
└── .github/workflows/ci.yml  # CI otomatis (lint, test, build)
```

## Menjalankan Secara Lokal

1. **Pasang dependensi**
   ```bash
   npm install
   ```
2. **Salin konfigurasi environment**
   ```bash
   cp .env.example .env
   ```
   Sesuaikan nilai `.env` bila perlu:
   - `APP_URL`: URL publik aplikasi untuk tautan QR verifikasi.
   - `ADMIN_PASSCODE`: Passcode admin opsional dari environment. Jika dikosongkan, halaman pertama akan menampilkan form pembuatan akun admin satu kali.
   - `SESSION_SECRET`: Secret HMAC acak minimal 32 karakter (jika kosong, dibangkitkan acak di memori saat boot).
   - `SQLITE_DB_PATH`: Lokasi khusus file SQLite (default: `data/cetakstudio.db`).
   - `ALLOWED_ORIGINS`: Daftar origin tepercaya dipisahkan koma (opsional untuk deployment lintas domain).

3. **Jalankan mode pengembangan**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000`.

## Skrip Tersedia

| Perintah | Keterangan |
|---|---|
| `npm run dev` | Menjalankan server Express + Vite middleware |
| `npm run lint` | Pemeriksaan tipe TypeScript (`tsc --noEmit`) |
| `npm test` | Menjalankan unit & API security test suite |
| `npm run build` | Membangun bundle produksi ke folder `dist/` |
| `npm run backup` | Membuat backup SQLite online + manifest `data/uploads` di `data/backups/` |

## Keamanan & Backup Database

- **Keamanan API**: Security headers (`helmet` + CSP `frame-ancestors`), `X-Powered-By` dimatikan, pembatasan laju permintaan (`express-rate-limit`), lockout login persisten di SQLite setelah 5 percobaan gagal (15 menit), validasi *magic bytes* pada upload gambar, serta respons `404` JSON untuk rute `/api/*` yang tidak dikenal.
- **Integritas Sertifikat**: Kode verifikasi server memakai entropi 48-bit (`CS-YYYY-XXXXXXXXXXXX`); penyimpanan batch memakai `INSERT` atomik (anti menimpa sertifikat lama — mengembalikan `409 Conflict` bila kode duplikat bertabrakan).
- **Sesi & Privasi**: Kata sandi di-hash dengan `scrypt` + `timingSafeEqual`; sesi memakai **rotating `HttpOnly` refresh cookie** tersimpan hash-nya di tabel `sessions` SQLite dilengkapi **reuse detection** (pemakaian ulang token lama mencabut seluruh sesi aktif akun) dan proteksi CSRF (`X-Requested-With` / validasi `Origin`). Endpoint privat (`/api/projects`, `/api/batches`, `/api/certificates`, `/api/admin/backup`) wajib login.
- **Checklist Deployment Produksi**:
  - Jalankan di belakang reverse proxy **HTTPS/TLS 1.2+** dengan header **HSTS** dan `X-Forwarded-Proto` yang benar.
  - Setel `SESSION_SECRET` (acak ≥ 32 karakter), `REQUIRE_SESSION_SECRET=true`, `COOKIE_SAMESITE=strict` (untuk domain mandiri non-iframe), dan `ADMIN_PASSCODE` panjang bila dipakai.
  - Kunci izin file database & backup di server: `chmod 600 data/*.db* data/backups/*` dan pastikan folder `data/` tidak pernah disajikan ke publik.
  - Enkripsi salinan backup sebelum diunggah offsite dan batasi masa retensi sesuai kebutuhan.
- **Migrasi & Backup**: Skema database dikelola lewat tabel `schema_migrations` berversi dan idempoten. Jalankan `npm run backup` (atau tombol **Backup Database** di modal Admin) untuk menyimpan salinan aman di `data/backups/` (otomatis menyimpan 10 backup terbaru dengan izin file ketat `0600`).
- **Catatan Audit Dependensi**: Paket `xlsx@0.18.5` digunakan hanya di sisi browser untuk impor/ekspor spreadsheet (sudah diberi batas ukuran 10 MB, batas baris/sheet, dan netralisasi injeksi formula saat ekspor). Pastikan hanya mengimpor file `.xlsx`/`.csv` dari sumber tepercaya; untuk pengerasan lanjutan, ganti dengan rilis resmi SheetJS ≥ 0.20.2 dari `cdn.sheetjs.com`.

## Build APK Android (Capacitor)

```bash
npm install -D @capacitor/cli @capacitor/android
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

Di Android Studio, pilih **Build > Build Bundle(s) / APK(s) > Build APK(s)**.

## Lisensi

Dilisensikan di bawah [MIT License](./LICENSE).
