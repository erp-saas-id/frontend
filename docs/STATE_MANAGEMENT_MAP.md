# Peta Pengelolaan State Frontend

Dokumen ini memetakan pembagian lapisan state pada aplikasi frontend: server state melalui TanStack Query v5, mekanisme pembaruan token HTTP `401`, client UI state melalui Zustand v5, serta state formulir lokal melalui React Hook Form.

---

## 1. Struktur Query Keys TanStack Query

Seluruh kunci kueri tersentralisasi di masing-masing modul API pada `src/features/<domain>/api.ts`:

| Domain | Factory Query Key | Endpoint Sumber |
| :--- | :--- | :--- |
| Sesi Autentikasi | `['auth', 'me']` | `GET /api/v1/auth/me` |
| Profil Tenant | `['tenant', 'profile']` | `GET /api/v1/tenant` |
| Katalog Izin | `['rbac', 'permissions']` | `GET /api/v1/permissions` |
| Daftar Peran | `['rbac', 'roles', { page, limit }]` | `GET /api/v1/roles` |
| Rincian Peran | `['rbac', 'roles', roleId]` | `GET /api/v1/roles/{id}` |
| Daftar Pengguna | `['users', 'list', { page, limit }]` | `GET /api/v1/users` |
| Daftar Produk | `['products', { page, limit, search, isActive }]` | `GET /api/v1/products` |
| Daftar Gudang | `['warehouses', 'list', { page, limit }]` | `GET /api/v1/warehouses` |
| Rincian Gudang | `['warehouses', 'detail', warehouseId]` | `GET /api/v1/warehouses/{id}` |
| Stok Gudang | `['warehouses', 'stocks', warehouseId, { page, limit }]` | `GET /api/v1/warehouses/{warehouseId}/stocks` |
| Mutasi Stok | `['stock-movements', params]` | `GET /api/v1/stock-movements` |
| Bagan Akun (COA) | `['accounts', params]` | `GET /api/v1/accounts` |
| Daftar Faktur | `['invoices', 'list', params]` | `GET /api/v1/invoices` |
| Rincian Faktur | `['invoices', 'detail', invoiceId]` | `GET /api/v1/invoices/{id}` |
| Daftar Jurnal | `['journals', 'list', params]` | `GET /api/v1/journal-entries` |
| Rincian Jurnal | `['journals', 'detail', entryId]` | `GET /api/v1/journal-entries/{id}` |
| Neraca Saldo | `['reports', 'trial-balance']` | `GET /api/v1/reports/trial-balance` |
| Log Audit | `['audit-logs', params]` | `GET /api/v1/audit-logs` |

Kueri ringkasan pada dasbor mengaktifkan parameter `enabled: hasAllPermissions(...)` berdasarkan himpunan izin dari `['auth', 'me']` agar akun non-akuntansi seperti `Staff` tidak memanggil endpoint terlarang `403`.

---

## 2. Matriks Invalidasi Cache Pasca Mutasi

| Aksi Mutasi | Query Key yang Diinvalidasi / Dibersihkan |
| :--- | :--- |
| Login (`POST /auth/login`) | Invalidate `['auth', 'me']` |
| Logout (`POST /auth/logout`) atau gagal refresh `401` | `queryClient.clear()` seluruh cache klien |
| Ubah Nama Tenant (`PATCH /tenant`) | `setQueryData(['tenant', 'profile'], updated)` |
| Mutasi Peran & Izin Peran (`POST/PATCH/DELETE/PUT`) | `['rbac']` dan `['auth', 'me']` |
| Mutasi Pengguna & Peran Pengguna | `['users']` dan `['auth', 'me']` |
| Mutasi Produk / Gudang / COA | Namespace domain masing-masing (`['products']`, `['warehouses']`, `['accounts']`) |
| Mutasi Stok (`POST` atau `DELETE`) | `['stock-movements']`, `['warehouses']`, dan `['products']` |
| Penerbitan & Pembatalan (`void`) Faktur Penjualan | `['invoices', 'list']` (ditambah `['invoices', 'detail', id]` khusus `void`), `['warehouses']`, `['stock-movements']`, `['products']`, `['journals']`, dan `['reports', 'trial-balance']` |
| Hapus Lunak Faktur (`voided`) | `cancelQueries(['invoices', 'detail', id])`, `invalidateQueries(['invoices', 'list'])`, dan `removeQueries(['invoices', 'detail', id])` setelah kueri rincian nonaktif |

---

## 3. Alur Single-Flight Refresh Token (HTTP 401)

1. Klien HTTP `src/lib/api/client.ts` mengecualikan endpoint `/auth/login`, `/auth/register`, `/auth/refresh-token`, dan `/auth/logout` dari percobaan ulang otomatis.
2. Ketika beberapa permintaan paralel mengembalikan HTTP `401`, pemanggil pertama membuat satu `activeRefreshPromise` untuk `POST /api/v1/auth/refresh-token`.
3. Permintaan lain yang turut menerima `401` selama `activeRefreshPromise` masih berjalan menunggu promise yang sama tanpa mengirim ulang token rotasi ganda ke Redis.
4. Apabila pembaruan berhasil (`200`), tiap permintaan asal mengulang panggilan persis satu kali. Apabila gagal, handler ketidakberwenangan menghapus cache `queryClient.clear()` dan mengarahkan browser ke `/login`.

---

## 4. Zustand UI Store & State Formulir Lokal

- `src/stores/ui-store.ts` hanya menyimpan state antarmuka ephemeral (`sidebarCollapsed`, `mobileDrawerOpen`) dan tidak pernah menyimpan daftar entitas domain atau token autentikasi.
- State pengisian data, validasi Zod di klien, dan pemetaan galat validasi HTTP `422` (`items[0].quantity` -> `items.0.quantity`) dikelola terlokalisasi di React Hook Form pada tiap komponen formulir.
