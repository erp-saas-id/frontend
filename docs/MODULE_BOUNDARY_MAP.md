# Peta Batas Modul & Rute Aplikasi

Dokumen ini menetapkan batas grup rute App Router, arah ketergantungan antar lapisan kode, serta hak akses minimum untuk tiap halaman dan aksi antarmuka.

---

## 1. Struktur Grup Rute & Resolusi Host

Pemisahan konteks antara host apex dan subdomain perusahaan dijalankan di `src/proxy.ts` memakai `resolveHostContext` (`src/lib/tenant/resolve-host.ts`):

| Grup / Rute | Konteks Host | Peran Rute |
| :--- | :--- | :--- |
| `(apex)` (`/`, `/register`) | Host apex (`localhost`, `127.0.0.1`, `{BASE_DOMAIN}`) | Pengantar platform, peluncur subdomain perusahaan, dan pendaftaran perusahaan baru |
| `(tenant-public)` (`/login`) | Subdomain `{slug}.{baseDomain}` | Autentikasi pengguna pada perusahaan terkait |
| `(erp)` (`/dashboard`, `/access/*`, `/inventory/*`, `/sales/*`, `/accounting/*`, `/audit-logs`, `/settings/*`) | Subdomain `{slug}.{baseDomain}` | Ruang kerja ERP terautentikasi di dalam `ErpShell` |
| `/api/v1/[...path]` | Apex & Subdomain | Lapisan perantara BFF (`src/lib/api/bff-proxy.ts`) menuju `API_INTERNAL_URL` |

---

## 2. Arah Ketergantungan Kode (Searah)

```text
src/app/* -> src/features/<domain>/{components,hooks,api,schemas,types}
src/features/<domain>/* -> src/components/{ui,data-table,feedback,layout} & src/lib/* & src/stores/*
src/components/* -> src/lib/* & src/stores/*
```

Aturan batas impor:

- Halaman pada `src/app/` hanya bertugas menyusun metadata/parameter rute dan merender komponen kontainer dari `src/features/` tanpa memanggil `fetch` secara langsung.
- Modul fitur tidak boleh mengimpor berkas dari `src/app/`.
- Seluruh pemanggilan endpoint HTTP melalui `src/lib/api/client.ts` menuju jalur relatif `/api/v1/...`, dan tidak ada komponen browser yang boleh mengirim header `X-Tenant-Slug` sendiri.

---

## 3. Matriks Izin Atomik per Halaman & Aksi

| Rute Aplikasi | Izin Lihat Halaman | Izin Aksi Mutasi Terkait |
| :--- | :--- | :--- |
| `/dashboard` | Terautentikasi | Kartu neraca saldo membutuhkan `accounting:report:view`; kartu produk membutuhkan `inventory:product:view`; kartu faktur membutuhkan `accounting:invoice:view` |
| `/settings/tenant` | `tenant:profile:view` | `tenant:profile:update` |
| `/access/roles` | `rbac:role:view` | `rbac:role:create`, `rbac:role:update`, `rbac:role:delete` |
| `/access/roles/[id]` | `rbac:role:view` dan `rbac:permission:view` | `rbac:role_permission:assign`, `rbac:role_permission:revoke` |
| `/access/users` | `rbac:user:view` | `rbac:user:create`, `rbac:user:update`, `rbac:user:delete`, `rbac:user_role:assign`, `rbac:user_role:revoke` |
| `/inventory/products` | `inventory:product:view` | `inventory:product:create`, `inventory:product:update`, `inventory:product:delete` |
| `/inventory/warehouses` | `inventory:warehouse:view` | `inventory:warehouse:create`, `inventory:warehouse:update`, `inventory:warehouse:delete` |
| `/inventory/warehouses/[warehouseId]` | `inventory:stock:view` | Baca posisi stok beserta penanda `isLowStock` |
| `/inventory/movements` | `inventory:stock:view` | Pilihan jenis mutasi mengikuti `inventory:stock:in`, `inventory:stock:out`, `inventory:stock:transfer`, `inventory:stock:adjust`; hapus manual membutuhkan `inventory:stock:adjust` |
| `/accounting/accounts` | `accounting:account:view` | `accounting:account:create`, `accounting:account:update`, `accounting:account:delete` |
| `/sales/invoices` & `/sales/invoices/[id]` | `accounting:invoice:view` | `accounting:invoice:void` untuk `void` (status `issued`) dan hapus lunak (status `voided`) |
| `/sales/invoices/new` | `accounting:invoice:create` | Memakai daftar produk (`inventory:product:view`) dan gudang (`inventory:warehouse:view`) |
| `/accounting/journals` | `accounting:journal:view` | Baca daftar dan rincian baris jurnal |
| `/accounting/trial-balance` | `accounting:report:view` | Baca neraca saldo dan status keseimbangan |
| `/audit-logs` | `audit:log:view` | Baca jejak audit dan pratinjau JSON metadata |
