import { useState } from "react";
import { Badge, Button, Card, Logo } from "../components/ui";

const PAGES = [
  {
    id: "generator",
    label: "Generator",
    icon: "✦",
    title: "Generator 31 File",
    desc: "Wizard 5 langkah + template preset (invoice, e-commerce, booking, SaaS B2B) yang menghasilkan PRD.md, AGENTS.md, DESIGN.md, SKILL.md, dan 27 file lainnya, lengkap dengan linter konsistensi dan skor kelengkapan.",
  },
  {
    id: "katalog",
    label: "Katalog Tools",
    icon: "▦",
    title: "Katalog 160+ Tools",
    desc: "Katalog tools & connector dengan label biaya jujur (open-source gratis / free tier + batasnya / berbayar) dan tanggal verifikasi, plus filter preset 100% Free · Cloudflare + GitHub.",
  },
  {
    id: "proyek",
    label: "Proyek Saya",
    icon: "▤",
    title: "Proyek Tersimpan",
    desc: "Daftar proyek yang tersimpan di Cloudflare D1 dengan arsip bundle di R2: buka, lanjutkan edit, export ZIP, dan bagikan lewat link publik read-only.",
  },
  {
    id: "akun",
    label: "Akun",
    icon: "◉",
    title: "Akun & Kuota AI",
    desc: "Login email/password (session aman di KV), profil, dan transparansi kuota AI harian untuk saran fitur & revisi per file.",
  },
] as const;

type PageId = (typeof PAGES)[number]["id"];

export default function AppShell({ initialPage = "generator" }: { initialPage?: string }) {
  const valid = PAGES.some((p) => p.id === initialPage) ? (initialPage as PageId) : "generator";
  const [page, setPage] = useState<PageId>(valid);
  const current = PAGES.find((p) => p.id === page)!;

  const select = (id: PageId) => {
    setPage(id);
    window.history.replaceState(null, "", `/app/${id}`);
  };

  return (
    <div className="min-h-screen bg-fossil-bg text-fossil-text lg:grid lg:grid-cols-[260px_1fr]">
      {/* Sidebar desktop */}
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-fossil-line bg-fossil-surface/60 p-5 lg:flex">
        <Logo />
        <nav className="mt-10 space-y-1.5" aria-label="Navigasi app">
          {PAGES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => select(p.id)}
              aria-current={page === p.id ? "page" : undefined}
              className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left text-[15px] transition-colors ${
                page === p.id
                  ? "bg-fossil-amber/12 font-semibold text-fossil-amber"
                  : "text-fossil-muted hover:bg-white/5 hover:text-fossil-text"
              }`}
            >
              <span aria-hidden="true">{p.icon}</span>
              {p.label}
            </button>
          ))}
        </nav>
        <div className="mt-auto space-y-4">
          <Card className="p-4">
            <Badge tone="emerald">Fase 1 · Preview</Badge>
            <p className="mt-3 text-[13px] leading-relaxed text-fossil-muted">
              Kerangka app redesign. Generator, katalog, proyek, dan akun di-port penuh di Fase 2 — situs production
              lama tetap berjalan seperti biasa.
            </p>
          </Card>
          <a href="/" className="block px-2 text-sm text-fossil-muted hover:text-fossil-text">
            ← Kembali ke beranda
          </a>
          <p className="px-2 text-[13px] text-fossil-muted">© nadasaurus</p>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col">
        {/* Topbar mobile */}
        <header className="glass sticky top-0 z-40 flex items-center justify-between px-4 py-3 lg:hidden">
          <Logo compact />
          <Badge tone="emerald">Fase 1 · Preview</Badge>
        </header>

        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:py-14">
          <p className="font-mono text-xs tracking-[0.25em] text-fossil-emerald uppercase">App · {current.label}</p>
          <h1 className="font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{current.title}</h1>
          <Card className="mt-8">
            <Badge>Segera di Fase 2</Badge>
            <p className="mt-4 max-w-2xl leading-relaxed text-fossil-muted">{current.desc}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href="/" variant="outline">
                Lihat landing baru
              </Button>
              <Button href="https://vibe-coding-studio.pages.dev" variant="ghost">
                Buka versi live saat ini →
              </Button>
            </div>
          </Card>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {PAGES.filter((p) => p.id !== page).map((p) => (
              <button key={p.id} type="button" onClick={() => select(p.id)} className="text-left">
                <Card className="h-full">
                  <p className="font-display text-lg font-bold">
                    <span aria-hidden="true" className="mr-2 text-fossil-amber">
                      {p.icon}
                    </span>
                    {p.label}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-fossil-muted">{p.desc}</p>
                  <p className="mt-3 font-mono text-[11px] tracking-widest text-fossil-emerald uppercase">
                    Segera di Fase 2
                  </p>
                </Card>
              </button>
            ))}
          </div>
        </main>

        {/* Bottom nav mobile */}
        <nav
          className="glass sticky bottom-0 z-40 grid grid-cols-4 lg:hidden"
          aria-label="Navigasi app"
        >
          {PAGES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => select(p.id)}
              aria-current={page === p.id ? "page" : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-0.5 py-2 text-[11px] ${
                page === p.id ? "font-semibold text-fossil-amber" : "text-fossil-muted"
              }`}
            >
              <span aria-hidden="true" className="text-base">
                {p.icon}
              </span>
              {p.label}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
