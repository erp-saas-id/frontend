# ERP SaaS ID Frontend

Aplikasi web client multi-tenant untuk platform ERP SaaS ID menggunakan Next.js App Router, React 19, TypeScript, Tailwind CSS, Shadcn/ui, TanStack Query, dan Zustand di atas runtime Bun.

## Ringkasan Arsitektur

- Resolusi identitas perusahaan dijalankan dari subdomain host (`{tenant-slug}.localhost` atau `{tenant-slug}.domain.com`).
- Host apex (`localhost:23000`) menyajikan halaman pengantar, pengarah ruang kerja perusahaan, dan pendaftaran perusahaan baru.
- Subdomain tenant (`{slug}.localhost:23000`) menyajikan halaman masuk dan seluruh ruang kerja operasional ERP sesuai 38 izin atomik pengguna.
- Permintaan ke layanan backend API diteruskan satu origin lewat Route Handler `/api/v1/[...path]`, sehingga cookie `HttpOnly` (`access_token` dan `refresh_token`) tetap terisolasi per subdomain dan header `X-Tenant-Slug` hanya dibentuk di sisi server dari `Host`.
- Klien HTTP mengantrekan pembaruan token pada respons `401` melalui mekanisme single-flight agar beberapa permintaan paralel tidak memicu deteksi pemakaian ulang refresh token di backend.

## Prasyarat Lingkungan

- Bun `1.4.5` atau lebih baru
- Layanan backend Rust (`erp-backend`) berjalan pada `http://127.0.0.1:28080` bersama PostgreSQL 16 dan Redis 8

## Menjalankan Secara Lokal

Salin berkas contoh environment lalu sesuaikan bila port layanan berbeda:

```bash
cp .env.example .env.local
```

Variabel utama di `.env.local`:

```text
API_INTERNAL_URL=http://127.0.0.1:28080
NEXT_PUBLIC_BASE_DOMAIN=localhost
NEXT_PUBLIC_APP_PORT=23000
```

Pasang dependensi dan nyalakan server pengembangan pada port `23000`:

```bash
bun install
bun run dev
```

Aplikasi apex dapat dibuka melalui `http://localhost:23000`, sedangkan ruang kerja perusahaan diakses melalui `http://{tenant-slug}.localhost:23000`.

## Pengujian dan Verifikasi Kualitas

Aktifkan Git hook repositori satu kali dari direktori `frontend/`:

```bash
git config core.hooksPath .githooks
```

Perintah pemeriksaan mutu kode, tipe, pengujian unit, dan build produksi:

```bash
bun run check
bun run typecheck
bun run test
bun run build
```

## Repositori Terkait

- Workspace multi-repo dan orkestrasi layanan pendukung lokal: [erp-saas-id/workspace](https://github.com/erp-saas-id/workspace)
- Layanan REST API Rust, kontrak `/api/v1`, dan diagram skema basis data: [erp-saas-id/backend](https://github.com/erp-saas-id/backend)
