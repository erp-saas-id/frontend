# Alur Kerja Implementasi & Verifikasi Frontend

Dokumen ini menjadi urutan kerja baku sebelum menyusun Pull Request pada repositori `frontend/`.

## 1. Siklus Kerja per Tugas

1. Pastikan cabang aktif berada di `main` yang bersih dan tersinkron dengan `origin/main`, lalu buat cabang baru `<type>/<kebab-case-bahasa-indonesia>`.
2. Pastikan kontrak endpoint dan struktur payload sesuai `../backend/docs/API_CONTRACT.md` sebelum menulis atau mengubah `types.ts`, `schemas.ts`, dan `api.ts` pada modul fitur.
3. Susun atau perbarui pengujian Vitest terlebih dahulu atau berdampingan untuk setiap alur kritis (resolusi host, proxy BFF, *single-flight* refresh `401`, pemetaan galat `422`, penyaringan izin, kalkulasi integer, dan alur status bisnis).
4. Pastikan komponen baru tetap terpecah rapi di bawah batas baris tanggung jawab tunggal dan seluruh berkas lolos pemeriksaan kualitas.

## 2. Gerbang Verifikasi Lokal Wajib

Jalankan seluruh perintah berikut dari root `frontend/` sebelum commit, push, dan membuat Pull Request:

```bash
bun run check
bun run typecheck
bun run test
bun run build
```

Seluruh perintah di atas wajib keluar dengan kode `0` tanpa galat maupun peringatan tipe, sementara server aplikasi pengembangan tidak dijalankan sebagai daemon latar belakang otomatis.
