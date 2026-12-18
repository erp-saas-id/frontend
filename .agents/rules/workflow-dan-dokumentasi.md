# Aturan Git Workflow, Hook Lintas OS, & Dokumentasi

## 1. Alur Branch, Commit, PR, & Merge

- Setiap pekerjaan baru wajib dimulai pada branch kerja baru dari `main` dengan pola `<type>/<kebab-case-bahasa-indonesia>` (`feat`, `fix`, `bugfix`, `docs`, `chore`, `perf`, `test`, `release`).
- Dilarang melakukan commit atau push langsung ke `main` maupun `master`. Pastikan hook lokal aktif via `git config core.hooksPath .githooks`.
- Staging dilakukan eksplisit per berkas memakai `git add -- <berkas>`, tanpa `git add .`, `git add -A`, `--all`, atau `--no-verify`.
- Pesan commit memakai format `<type>(<scope>): <deskripsi>` dalam Bahasa Indonesia imperatif huruf kecil tanpa titik di akhir dan tanpa tanda pisah panjang.
- Perubahan pada `.agents/**` dikecualikan dari penyebutan pada pesan commit, judul PR, badan PR, maupun Release Notes apabila digabungkan dengan berkas lain.
- Sebelum push dan merge PR, jalankan `bun run check`, `bun run typecheck`, `bun run test`, dan `bun run build`.
- Badan Pull Request serta lapisan atas Release Notes ditulis dengan bahasa fungsional bisnis berorientasi pengguna tanpa path internal, nama fungsi/komponen/tipe, kueri SQL, atau perintah CLI server.

## 2. Standar Penulisan Dokumentasi

- Tulis kalimat faktual dan lugas tanpa istilah serapan AI kaku, pola kontras semu, penebalan label artifisial berulang, maupun tanda pisah panjang em atau en.
- Hindari kata terlarang (`update` di luar backtick kode/permission, `clean code`, `refactor`, `optimal`, `teruji`, `aman`, `phase`, `part`, `step`, `batch`, `paritas`, `komprehensif`, `kapabilitas`, `holistik`, `sinergi`, `krusial`, `lanskap`, `mercusuar`, `esensial`, `mulus`, `pagu`).
- Dilarang meletakkan komentar di dalam blok kode Markdown apa pun.
- `README.md` tidak boleh menautkan berkas internal `.agents/`, `PRD.md`, `docs/STATE_MANAGEMENT_MAP.md`, `docs/MODULE_BOUNDARY_MAP.md`, atau `docs/registry/COMPONENT_TOKENS.md`.
