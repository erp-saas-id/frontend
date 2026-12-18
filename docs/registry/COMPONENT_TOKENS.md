# Kamus Token Desain & Komponen UI

Dokumen ini mendefinisikan palet variabel warna, tipografi, aturan angka tabular, dan standar aksesibilitas antarmuka bergaya *precision ledger* di `src/app/globals.css`.

---

## 1. Variabel Warna Permukaan & Teks

Tema terang berlaku sebagai bawaan (`:root`), sedangkan tema gelap diaktifkan melalui kelas `.dark` dari `next-themes`.

| Token CSS | Nilai Mode Terang | Nilai Mode Gelap | Penggunaan |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#f6f6f2` | `#111513` | Latar dasar kanvas halaman |
| `--bg-surface` | `#ffffff` | `#181d1b` | Permukaan kartu, modal dialog, bilah navigasi, dan tabel |
| `--bg-subtle` | `#eeede7` | `#212824` | Tajuk kolom tabel, lencana netral, dan baris ringkasan |
| `--text-primary` | `#141917` | `#f2f3ef` | Judul halaman, isi sel utama, dan label tombol netral |
| `--text-secondary` | `#47524d` | `#bcc4bf` | Keterangan pendukung dan deskripsi sub-menu |
| `--text-muted` | `#5c6762` | `#96a09a` | Placeholder masukan dan teks metadata waktu |
| `--border-hairline` | `#d9d8d0` | `#2d3631` | Garis pemisah tabel dan batas kartu `1px` |
| `--border-strong` | `#b7b6ac` | `#414e47` | Batas masukan formulir, tombol sekunder, dan garis grand total |
| `--accent` | `#0f6246` | `#38b884` | Aksi primer dan indikator fokus papan ketik |
| `--accent-foreground` | `#ffffff` | `#071d14` | Teks di atas tombol primer (`--accent`) untuk kontras tinggi |
| `--accent-text` | `#0c523a` | `#6cd8ab` | Tautan aksi dan teks lencana berhasil |
| `--danger` | `#b42318` | `#e2554c` | Aksi berbahaya (`void`, hapus) serta galat validasi kolom |
| `--warning` | `#8f4b02` | `#eab308` | Penanda stok menipis (`isLowStock`) dan status keluar |

---

## 2. Tipografi & Penjajaran Angka

- Huruf Antarmuka Utama (`--font-sans`): `Plus Jakarta Sans` (bobot `400`, `500`, `600`, `700`), dimuat mandiri melalui `next/font/google`.
- Huruf Pengenal Teknis (`--font-mono`, kelas `.font-mono-code`): `JetBrains Mono` (bobot `400`, `500`, `600`), dipakai terbatas untuk kode SKU, kode gudang, kode akun COA, slug perusahaan, nomor faktur, nomor jurnal, kode permission atomik, dan `requestId`.
- Angka Tabular (`tabular-nums`): diterapkan seragam pada seluruh `<table>`, nominal Rupiah utuh tanpa pecahan desimal, kuantitas stok, total debit, dan total kredit agar kolom buku besar sejajar vertikal.

---

## 3. Aksesibilitas & Kontrol Interaktif

- Tinggi area sentuh minimum tombol dan masukan standar pada layar sempit menggunakan `min-h-11` (`44px`), dan `min-h-9` (`36px`) mulai breakpoint `sm`.
- Seluruh tombol ikon wajib menyertakan atribut `aria-label` Bahasa Indonesia yang mendeskripsikan entitas target secara spesifik.
- Aturan `@media (prefers-reduced-motion: reduce)` menonaktifkan durasi animasi serta transisi ketika pengguna mengaktifkan preferensi pengurangan gerak di sistem operasi.
