# Standar Arsitektur Frontend, TypeScript, BFF Proxy, & Aksesibilitas

## 1. TypeScript Strict & Batas Tanggung Jawab Berkas

- Wajib mengaktifkan `strict: true`, `noImplicitAny: true`, dan `noUncheckedIndexedAccess: true` di `tsconfig.json`. Dilarang memakai tipe `any`; gunakan `unknown` dengan penyempitan tipe eksplisit dan pakai `import type` untuk impor tipe.
- Patuhi batas ukuran berkas pada `src/`: komponen penyaji UI dan custom hook maksimal `200` baris, halaman dan layout App Router maksimal `350` baris, fungsi bantu murni maksimal `50` baris, dan modul klien atau layanan API maksimal `450` baris.
- Pisahkan setiap domain pada `src/features/<domain>/` menjadi `types.ts`, `schemas.ts`, `api.ts`, `hooks.ts`, utilitas domain jika ada, serta sub-komponen kohesif di `components/`.
- Ketergantungan impor berjalan searah (`src/app -> src/features -> src/components / src/lib / src/stores`); modul di `src/features/` dilarang mengimpor dari `src/app/`.

## 2. Isolasi Multi-Tenant BFF Proxy & Single-Flight Refresh

- Komponen klien hanya memanggil endpoint relatif `/api/v1/...` melalui `src/lib/api/client.ts` dan dilarang mengirim header `X-Tenant-Slug` dari browser.
- `src/lib/api/bff-proxy.ts` wajib membuang seluruh header `X-Tenant-Slug` kiriman klien luar dan menurunkan slug murni dari header `Host` sisi server, serta tidak menyertakan `X-Tenant-Slug` untuk host apex maupun rute `health` dan `auth/register`. Seluruh `Set-Cookie` dari backend diteruskan utuh melalui `getSetCookie()`.
- Pembaruan sesi HTTP `401` wajib melewati antrean tunggal `refreshSessionOnce` menuju `POST /api/v1/auth/refresh-token` untuk mencegah rotasi ganda memicu pencabutan family token di Redis.
- Kueri dasbor dan tombol aksi wajib mematuhi evaluasi izin atomik `module:resource:action` (`hasAllPermissions`) agar akun berizin terbatas tidak membanjiri API dengan respons `403`.

## 3. Presisi Data, Desain Visual, & Aksesibilitas

- Seluruh nilai moneter memakai integer Rupiah utuh tanpa pecahan desimal floating-point (`formatRupiah` dan `tabular-nums` pada angka maupun tabel).
- Terapkan tema terang kertas buku besar sebagai bawaan beserta tema gelap kontras tinggi WCAG AA (`4.5:1` teks normal). Jangan memakai gradien dekoratif, kartu bertumpuk bersarang, atau garis tepi samping berwarna lebih dari `1px`.
- Setiap tombol ikon wajib menyertakan `aria-label` Bahasa Indonesia yang jelas, kontrol sentuh di layar sempit minimal berukuran `44x44px`, dan animasi wajib menghormati `prefers-reduced-motion`.
