# CetakStudio

Studio desain dan cetak massal profesional untuk **sertifikat, flyer multi-slide, banner, dan kalender Indonesia** (lengkap dengan pasaran Jawa & tanggal merah nasional), siap dipakai di **web** maupun dibungkus sebagai **APK Android (Capacitor)**.

Seluruh font dibundel lokal menggunakan `@fontsource/*` sehingga tampilan tetap identik saat digunakan offline tanpa CDN eksternal.

## Fitur Utama

- **Galeri 2.300 Template Siap Cetak** (Sertifikat, Flyer, Banner, Kalender) dengan **pagination server-side** agar ringan di HP/APK.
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

- **Keamanan API**: Security headers (`helmet` + CSP), pembatasan laju permintaan (`express-rate-limit`), lockout otomatis setelah 5 percobaan login gagal (15 menit), dan validasi *magic bytes* pada upload gambar.
- **Sesi & Privasi**: Kata sandi di-hash dengan `scrypt` + `timingSafeEqual`; sesi bertahan setelah refresh memakai **rotating `HttpOnly` refresh cookie** tersimpan hash-nya di tabel `sessions` SQLite, dilengkapi proteksi CSRF (`X-Requested-With` / validasi `Origin`). Endpoint privat (`/api/projects`, `/api/batches`, `/api/certificates`, `/api/admin/backup`) wajib login.
- **Migrasi & Backup**: Skema database dikelola lewat tabel `schema_migrations` berversi dan idempoten. Jalankan `npm run backup` (atau tombol **Backup Database** di modal Admin) untuk menyimpan salinan aman di `data/backups/` (otomatis menyimpan 10 backup terbaru).
- **Catatan Audit Dependensi**: Paket `xlsx@0.18.5` digunakan di sisi browser untuk impor/ekspor spreadsheet; pastikan hanya mengimpor file `.xlsx`/`.csv` dari sumber tepercaya.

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
