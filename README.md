# Vibe Coding Studio

Generator dokumen vibe coding untuk SaaS — PRD.md, AGENTS.md, SKILL.md,
DESIGN.md, arsitektur, database, API, dan tasks — dengan katalog tools
full-free dan UI 3D modern.

Live: https://vibe-coding-studio.pages.dev

CI/CD: Cloudflare Pages Git integration — push ke `main` otomatis build (`npm run build`) dan deploy.

## Stack (100% free-tier)

- **Cloudflare Pages** — hosting frontend (`*.pages.dev`)
- **Pages Functions (`_worker.js`)** — API di edge, termasuk `/api/health`
- **Cloudflare D1** (`vibe-coding-studio-db`, APAC) — database proyek & dokumen
- **Cloudflare R2** (`vibe-coding-studio-files`, APAC) — storage file/ZIP
- **Cloudflare KV** (`vibe-coding-studio-kv`) — cache & session
- **GitHub Actions** — CI/CD otomatis ke Cloudflare Pages

## Develop

```bash
npm run build   # salin index.html + _worker.js ke dist/
npm run check   # validasi sintaks worker + build
npm run deploy  # build + deploy via Wrangler (butuh login Cloudflare)
```

## CI/CD

Setiap push ke `main` menjalankan `.github/workflows/deploy.yml`:
check → build → deploy ke Cloudflare Pages → smoke test `/api/health`.

Repository membutuhkan dua GitHub Actions secrets:

- `CLOUDFLARE_API_TOKEN` — token dengan izin Pages/D1/R2/KV edit
- `CLOUDFLARE_ACCOUNT_ID` — ID akun Cloudflare

Jangan pernah commit token atau secret ke repository.

## Login & simpan proyek

- `POST /api/auth/register` dan `POST /api/auth/login` — email + password
  (PBKDF2-HMAC-SHA256, session cookie HttpOnly, session di KV)
- `GET /api/me`, `POST /api/auth/logout`
- `POST/GET /api/projects`, `GET/DELETE /api/projects/:id` — proyek dan
  dokumennya disimpan di D1, bundle JSON diarsipkan ke R2

## Database

Skema awal ada di `migrations/0001_init.sql`:

```bash
wrangler d1 migrations apply vibe-coding-studio-db --remote
```
