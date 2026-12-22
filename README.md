# Vibe Coding Studio

Generator dokumen vibe coding untuk SaaS — PRD.md, AGENTS.md, SKILL.md,
DESIGN.md, arsitektur, database, API, dan tasks — dengan katalog tools
full-free dan UI 3D modern.

Live: https://vibe-coding-studio.pages.dev

CI/CD: Cloudflare Pages Git integration — push ke `main` otomatis build (`npm run build`) dan deploy.

© nadasaurus

## Redesign Fase 1 (preview, belum production)

Fase 1 redesign total "Fosil Hidup" ada di source ini:

- Frontend **Vite + React + TypeScript + Tailwind CSS v4** (`src/`), build tetap
  `npm run build` dengan output `dist/` — CI/CD Cloudflare Pages tidak berubah.
- Design system Fosil Hidup: dark-first `#070B09`, amber fosil `#F5B544`,
  zamrud `#34D399`, Space Grotesk + Inter + JetBrains Mono (self-hosted).
- Landing baru dengan hero 3D React Three Fiber (lazy/code-split, fallback
  CSS 3D untuk reduced-motion / tanpa WebGL / device lemah, pause saat tab
  hidden atau hero offscreen).
- Shell app di `/app` (Generator/Katalog/Proyek/Akun) masih placeholder —
  port generator + auth menyusul di Fase 2.
- `_worker.js` (API login/D1) **tidak diubah**; build menyalinnya ke
  `dist/_worker.js` lewat `scripts/build.mjs`.
- Versi vanilla lama disimpan di `legacy/index-vanilla.html` untuk rollback.

```bash
npm install
npm run dev            # dev server Vite
npm run build          # typecheck + vite build + salin _worker.js ke dist/
npm run preview        # preview hasil build lokal
npm run check          # node --check _worker.js + build
npm run deploy:preview # build + deploy preview branch redesign-fase1 (butuh login Cloudflare)
npm run deploy         # build + deploy production branch main (hati-hati)
```

## Stack (100% free-tier)

- **Cloudflare Pages** — hosting frontend (`*.pages.dev`)
- **Pages Functions (`_worker.js`)** — API di edge, termasuk `/api/health`
- **Cloudflare D1** (`vibe-coding-studio-db`, APAC) — database proyek & dokumen
- **Cloudflare R2** (`vibe-coding-studio-files`, APAC) — storage file/ZIP
- **Cloudflare KV** (`vibe-coding-studio-kv`) — cache & session
- **GitHub + Cloudflare Pages Git integration** — CI/CD otomatis

## Login & simpan proyek

- `POST /api/auth/register` dan `POST /api/auth/login` — email + password
  (PBKDF2-HMAC-SHA256, session cookie HttpOnly, session di KV)
- `GET /api/me`, `POST /api/auth/logout`
- `POST/GET /api/projects`, `GET/DELETE /api/projects/:id` — proyek dan
  dokumennya disimpan di D1, bundle JSON diarsipkan ke R2

## Database

Skema ada di `migrations/`:

```bash
wrangler d1 migrations apply vibe-coding-studio-db --remote
```

Jangan pernah commit token atau secret ke repository.
