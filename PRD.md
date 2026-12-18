# Product Requirement Document (PRD)

## Projek: Frontend Aplikasi Web ERP SaaS ID

---

## 1. Tujuan Produk

Menyediakan antarmuka web operasional berbasis peramban bagi platform ERP multi-tenant agar setiap perusahaan pelanggan dapat mendaftarkan ruang kerja baru, mengelola anggota serta hak akses granular, mengawasi stok barang lintas gudang, menerbitkan faktur penjualan, memeriksa jurnal akuntansi double-entry serta neraca saldo, dan menelusuri log audit dari satu aplikasi frontend terintegrasi dengan layanan backend `/api/v1`.

---

## 2. Permukaan Aplikasi & Aktor Pengguna

### 2.1 Pemisahan Permukaan Berbasis Host

- Host Apex (`localhost:23000` atau domain utama) hanya melayani halaman pengantar produk, alat peluncur menuju subdomain perusahaan, dan pendaftaran perusahaan baru (`POST /api/v1/auth/register`). Akses langsung ke rute operasional ERP dari host apex dialihkan kembali ke halaman utama apex.
- Subdomain Perusahaan (`{slug}.localhost:23000` atau `{slug}.domain.com`) melayani halaman masuk (`/login`) dan seluruh modul kerja ERP di bawah sesi terautentikasi.

### 2.2 Peran Aktor

- Pemilik (`Owner`) memegang seluruh 38 izin atomik sejak pendaftaran perusahaan dan dapat mengatur seluruh modul termasuk penciptaan peran serta penugasan pengguna. Tiga belas izin kendali akses inti pada peran sistem `Owner` terkunci agar pemilik utama tidak kehilangan kendali organisasi secara tidak sengaja.
- Manajer (`Manager`) memegang 26 izin operasional inventaris, faktur, Bagan Akun, jurnal, neraca saldo, log audit, serta tampilan baca pengguna dan peran tanpa izin mutasi peran atau pengguna.
- Staf (`Staff`) memegang 8 izin operasional terbatas pada penayangan produk dan gudang, pencatatan mutasi stok masuk atau keluar, penayangan Bagan Akun, serta penayangan dan pembuatan faktur penjualan. Navigasi samping dan panggilan API ringkasan dasbor menyesuaikan daftar izin aktif agar pengguna tanpa hak akses tidak memicu galat otorisasi `403`.
- Peran Kustom disusun oleh pemilik perusahaan melalui pemilihan granular dari 38 izin `module:resource:action`.

---

## 3. Kebutuhan Fungsional per Modul

### 3.1 Autentikasi, Sesi, & Profil Perusahaan

- Pendaftaran perusahaan menyediakan masukan nama perusahaan, normalisasi otomatis slug subdomain dengan penolakan slug tercadang (`www`, `api`, `localhost`), nama administrator, surel, serta kata sandi minimal 8 karakter, dan memetakan galat duplikat `409` maupun validasi per kolom `422`.
- Halaman masuk menampilkan pengenal slug subdomain yang sedang diakses dan menyediakan tautan kembali ke host apex untuk berganti perusahaan.
- Peramban berkomunikasi hanya ke `/api/v1/[...path]` di origin yang sama. Lapisan perantara server menghapus header `X-Tenant-Slug` kiriman klien luar dan menurunkannya murni dari `Host` subdomain, kecuali untuk rute publik apex `health` dan `auth/register`.
- Ketika respons `401` diterima secara serentak oleh beberapa kueri aktif, klien menggabungkan permintaan pembaruan ke `POST /api/v1/auth/refresh-token` dalam satu janji antrean tunggal sebelum mencoba ulang permintaan asal satu kali. Aksi keluar (`POST /api/v1/auth/logout`) membersihkan seluruh cache kueri sesi.
- Pengaturan profil perusahaan (`/settings/tenant`) menampilkan detail status serta tanggal daftar, dan membuka pengubahan nama organisasi hanya bagi pemilik izin `tenant:profile:update`.

### 3.2 Manajemen Peran (38 Izin Atomik) & Pengguna Tenant

- Daftar peran (`/access/roles`) mendukung paginasi, pembuatan peran kustom, penyuntingan deskripsi/nama non-sistem, serta penghapusan peran non-sistem.
- Halaman matriks peran (`/access/roles/{id}`) mengelompokkan 38 izin ke dalam lima kelompok modul (`Perusahaan`, `Peran & Pengguna`, `Inventaris & Gudang`, `Penjualan & Akuntansi`, `Log Audit`). Pengubahannya memakai sinkronisasi menyeluruh (`PUT`) bila pengguna memiliki izin `assign` dan `revoke`, atau tombol tambah dan cabut satuan (`POST` dan `DELETE`) bila hanya memegang salah satu izin.
- Daftar pengguna (`/access/users`) menyediakan penambahan anggota dengan minimal satu peran awal, pengubahan nama dan status aktif, pengaturan peran, serta penghapusan pengguna dengan penayangan pesan konflik `409` saat sistem melindungi `Owner` aktif terakhir.

### 3.3 Inventaris Produk SKU, Multi-Gudang, & Mutasi Stok

- Katalog produk (`/inventory/products`) menampilkan SKU, harga beli dan harga jual dalam satuan Rupiah bulat, batas stok minimum, pencarian teks, penyaringan status aktif, pembuatan, pengubahan, dan penghapusan produk dengan pelaporan konflik bisnis `409` bila masih terdapat stok positif atau riwayat transaksi.
- Daftar gudang (`/inventory/warehouses`) mengelola gudang fisik dan menautkan setiap baris ke halaman posisi stok gudang (`/inventory/warehouses/{warehouseId}`) yang memberi penanda peringatan ketika `quantity <= minStock` (`isLowStock`).
- Riwayat mutasi stok (`/inventory/movements`) menyaring jenis mutasi `in`, `out`, `transfer`, dan `adjust` sesuai izin atomik akun pengguna, menyesuaikan kolom wajib gudang asal/tujuan serta aturan tanda kuantitas per jenis mutasi, dan menyembunyikan tombol hapus lunak pada mutasi yang memiliki `referenceType` dokumen faktur atau pembatalan faktur.

### 3.4 Bagan Akun (COA), Faktur Penjualan, Jurnal Umum, Neraca Saldo, & Log Audit

- Bagan Akun (`/accounting/accounts`) menyaring akun menurut tipe dan status aktif, memungkinkan pengelolaan akun manual, serta mengunci pengubahan kode, status aktif, maupun penghapusan pada empat akun sistem awal (`1001` Kas, `1002` Piutang Usaha, `1003` Persediaan, `4001` Pendapatan).
- Daftar faktur penjualan (`/sales/invoices`) mendukung filter status (`issued`, `voided`) dan metode pembayaran (`cash`, `credit`).
- Formulir pembuatan faktur (`/sales/invoices/new`) mendukung banyak baris barang dengan pilihan produk dan gudang per baris, perhitungan pratinjau subtotal serta total dalam integer Rupiah tanpa desimal, opsi nomor faktur kosong untuk pembangkitan otomatis server, serta pemetaan galat validasi baris `items[i].quantity`.
- Rincian faktur (`/sales/invoices/{id}`) menampilkan daftar item per gudang, tautan silang ke jurnal terkait, tombol pembatalan (`void`) khusus faktur berstatus `issued`, dan tombol hapus lunak khusus faktur berstatus `voided`.
- Jurnal Umum (`/accounting/journals`) dan Laporan Neraca Saldo (`/accounting/trial-balance`) menyajikan entri debit-kredit seimbang, agregasi total debit serta total kredit, dan status keseimbangan laporan.
- Log Audit (`/audit-logs`) memungkinkan penelusuran berdasarkan tipe entitas maupun jenis aksi serta menampilkan muatan `metadata` JSON secara terstruktur bersama `requestId`.

---

## 4. Kriteria Non-Fungsional

- Seluruh angka harga, kuantitas, subtotal, debit, kredit, dan saldo menggunakan perataan lebar digit seragam (`tabular-nums`) dan perhitungan bilangan bulat untuk nominal Rupiah.
- Antarmuka mendukung tema terang buku besar sebagai bawaan dan tema gelap kontras tinggi sesuai standar kontras WCAG AA, dengan kontrol sentuh minimum `44x44px` pada layar sempit serta penghormatan terhadap `prefers-reduced-motion`.
- Bahasa antarmuka menggunakan Bahasa Indonesia baku yang konsisten dengan kontrak respons backend tanpa istilah internal teknis di pesan pengguna biasa.
