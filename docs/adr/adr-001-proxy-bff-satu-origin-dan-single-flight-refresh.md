# ADR-001: Proxy BFF Satu Origin dan Single-Flight Refresh Token

Tanggal: 2026-12-19
Status: Diterima

## Konteks

Aplikasi web `erp-saas-id/frontend` (Next.js App Router, React 19, TypeScript) melayani banyak perusahaan lewat pola subdomain (`{tenant-slug}.{baseDomain}`) serta host apex untuk pendaftaran tenant baru. Di sisi backend, layanan API Rust menerbitkan `access_token` dan opaque `refresh_token` lewat cookie `HttpOnly` sekaligus menerapkan deteksi pemakaian ulang refresh token di Redis yang langsung mencabut seluruh family sesi jika token lama dikirim dua kali.

Jika browser memanggil backend lintas origin secara langsung atau mengizinkan beberapa query paralel memanggil `/api/v1/auth/refresh-token` secara bersamaan saat `access_token` kedaluwarsa, dua risiko langsung muncul: cookie lintas origin rentan terblokir oleh aturan peramban serta header `X-Tenant-Slug` dapat dimanipulasi dari sisi klien, dan pembaruan token paralel akan memicu deteksi reuse pada backend sehingga sesi pengguna langsung dicabut.

## Alternatif

1. **Pemanggilan API langsung dari browser ke backend lintas port/origin**: Memerlukan konfigurasi CORS yang lebih longgar serta memaksa browser menyisipkan header `X-Tenant-Slug` dari JavaScript atau mengandalkan port berbeda untuk pengiriman cookie `SameSite`.
2. **Menyimpan Access JWT di `localStorage` dan mengirim melalui header `Authorization: Bearer`**: Membuka paparan pencurian token lewat celah XSS di sisi klien dan menyulitkan isolasi sesi per subdomain.
3. **Lapisan perantara BFF satu origin di Route Handler `/api/v1/[...path]` digabung single-flight refresh pada klien HTTP**: Browser hanya berkomunikasi ke origin Next.js sendiri, sementara server Next.js meresolusi `Host`, menyuntikkan `x-tenant-slug`, dan meneruskan cookie `HttpOnly` ke `API_INTERNAL_URL`, serta menggabungkan pembaruan token paralel ke satu promise aktif.

## Keputusan

1. Pertahankan `src/app/api/v1/[...path]/route.ts` dan `forwardToBackend` (`src/lib/api/bff-proxy.ts`) sebagai proxy BFF satu origin menuju `API_INTERNAL_URL` (default `http://127.0.0.1:28080`), yang membaca `Host` lewat `resolveHostContext` (`src/lib/tenant/resolve-host.ts`), hanya menyisipkan `x-tenant-slug` di sisi server untuk rute non-apex (`APEX_ONLY_API_PATHS`), membatasi daftar header yang diteruskan (`ALLOWED_FORWARD_HEADERS`), dan meneruskan multi-header `set-cookie` tanpa modifikasi ke peramban.
2. Pertahankan pembagian rute pada `src/proxy.ts` agar jalur operasional tenant (`TENANT_ONLY_PREFIXES`) diarahkan ke host apex bila diakses dari apex, sedangkan `/register` diarahkan ke apex bila diakses dari subdomain tenant.
3. Pertahankan mekanisme single-flight refresh pada `refreshSessionOnce` (`src/lib/api/client.ts`) melalui variabel `activeRefreshPromise`, yang menampung satu pemanggilan `POST /api/v1/auth/refresh-token` untuk seluruh permintaan `401` paralel dan hanya mengulang tiap permintaan asal persis satu kali (`!hasRetried`) di luar jalur `AUTH_NO_REFRESH_PATHS`.
4. Kunci kontrak `API_INTERNAL_URL` sebagai titik sambung tunggal menuju `services/api-gateway` saat evolusi backend ke multi-service berjalan nanti, sedangkan struktur tipe DTO di `frontend` disiapkan untuk mengonsumsi snapshot hasil generasi OpenAPI 3.1 pada paket evolusi berikutnya.

## Konsekuensi

- Pengujian dan pengembangan `frontend` tetap terisolasi dari perubahan topologi internal di balik `127.0.0.1:28080` selama `api-gateway` menjaga kontrak `/api/v1` dan header `Set-Cookie`.
- Beban I/O pada server Next.js bertambah satu hop lokal menuju `API_INTERNAL_URL`, sehingga handler `forwardToBackend` wajib menghindari buffering tak perlu dan meneruskan status kode serta `X-Request-Id` apa adanya.
- Pembaruan sesi berjalan di satu tab tetap konsisten lewat `activeRefreshPromise`, sementara pembatalan akses paksa atau kegagalan refresh membersihkan cache klien via `unauthorizedHandler`.

## Status Implementasi

Diterima dan selaras dengan implementasi aktif pada `src/proxy.ts`, `src/lib/tenant/resolve-host.ts`, `src/lib/api/bff-proxy.ts`, serta `src/lib/api/client.ts` beserta dokumentasi `docs/STATE_MANAGEMENT_MAP.md` dan `docs/MODULE_BOUNDARY_MAP.md`.
