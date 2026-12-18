# AGENTS.md

Agen wajib mematuhi konfigurasi global agen yang aktif serta seluruh aturan lokal pada dokumen ini dan direktori `.agents/rules/` secara bersamaan tanpa pengecualian. Seluruh rujukan di bawah memakai jalur relatif dari root repositori `frontend/` agar tetap portabel di Linux, macOS, dan Windows.

Referensi kebutuhan produk: `PRD.md`. Peta state klien: `docs/STATE_MANAGEMENT_MAP.md`. Peta batas modul & izin: `docs/MODULE_BOUNDARY_MAP.md`. Token desain UI: `docs/registry/COMPONENT_TOKENS.md`.

---

## 1. Tech Stack

| Lapisan | Teknologi |
| :--- | :--- |
| Runtime & Package Manager | Bun `1.4.5+` |
| Kerangka Web | Next.js 16 App Router (`src/proxy.ts`), React 19, TypeScript strict |
| Styling & UI | Tailwind CSS v4, Shadcn/ui (Radix UI), `lucide-react`, `next-themes` |
| State & Data | TanStack Query v5, TanStack Table v8, Zustand v5, React Hook Form v7, Zod v4 |
| Kualitas Kode & Uji | Biome, `tsc --noEmit`, Vitest + React Testing Library (`jsdom`) |

---

## 2. Environment Development & Port Layanan

- Aplikasi web berjalan native di terminal host pada `127.0.0.1:23000`.
- Lapisan perantara `src/app/api/v1/[...path]/route.ts` meneruskan seluruh permintaan `/api/v1` secara internal ke backend Rust pada `API_INTERNAL_URL` (`http://127.0.0.1:28080`).
- Host apex (`localhost:23000`) menyajikan halaman pengantar, peluncur subdomain, dan pendaftaran perusahaan; subdomain `{slug}.localhost:23000` menyajikan `/login` dan ruang kerja ERP.

---

## 3. Struktur Folder & Aturan Lokal

```text
.agents/
├── AGENTS.md
├── rules/
│   ├── standar-frontend-dan-aksesibilitas.md
│   └── workflow-dan-dokumentasi.md
└── workflows/
    └── INSTRUCTION.md
```

Ketentuan tipe, batas ukuran komponen, BFF proxy, single-flight refresh, dan aksesibilitas diatur di `.agents/rules/standar-frontend-dan-aksesibilitas.md`. Alur Git, hook `.githooks/`, serta standar penulisan dokumen dan rilis diatur di `.agents/rules/workflow-dan-dokumentasi.md`.

---

## 4. Batasan Eksekusi

- Setiap pekerjaan baru wajib mengikuti alur `.agents/workflows/INSTRUCTION.md` pada branch baru selain `main` dan `master`.
- Perubahan skema state global, grup rute, atau token desain wajib menyelaraskan `PRD.md`, `docs/STATE_MANAGEMENT_MAP.md`, `docs/MODULE_BOUNDARY_MAP.md`, dan `docs/registry/COMPONENT_TOKENS.md`.
