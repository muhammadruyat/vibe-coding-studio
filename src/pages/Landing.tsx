import { useState } from "react";
import { Badge, Button, Card, Logo, Reveal, SectionHeading } from "../components/ui";
import HeroVisual from "../three/HeroVisual";

const NAV = [
  { label: "File Hasil", href: "#file-hasil" },
  { label: "Cara Kerja", href: "#cara-kerja" },
  { label: "Katalog Tools", href: "#katalog" },
  { label: "Stack Gratis", href: "#stack" },
  { label: "Harga", href: "#harga" },
  { label: "FAQ", href: "#faq" },
];

const FILES = [
  { name: "PRD.md", desc: "Masalah, target user, fitur, dan kriteria sukses — gerbang kualitas sebelum kode ditulis." },
  { name: "AGENTS.md", desc: "Satu sumber aturan yang dibaca Codex, Cursor, Copilot, dan agent lain secara default." },
  { name: "DESIGN.md", desc: "Token warna/tipografi/spacing (YAML) + arah visual, siap diekspor ke Tailwind." },
  { name: "SKILL.md", desc: "Skill folder-format sesuai spesifikasi Agent Skills, lengkap dengan frontmatter valid." },
  { name: "ARCHITECTURE.md", desc: "Keputusan stack, batas modul, dan alur data yang tidak ditebak-tebak agent." },
  { name: "DATABASE.md", desc: "Skema D1, relasi, indeks, dan migrasi yang konsisten dengan API." },
  { name: "API.md", desc: "Kontrak endpoint, auth, error, dan batas free tier yang jujur." },
  { name: "TASKS.md", desc: "Pecahan kerja per fase yang bisa dieksekusi agent satu per satu." },
  { name: "+ 23 file lain", desc: "Adapter CLAUDE.md, Cursor rules, Copilot instructions, .mcp.json, llms.txt, wrangler.jsonc, migrasi D1, SECURITY.md, DEPLOY.md, dan lainnya." },
];

const STEPS = [
  {
    n: "01",
    title: "Ceritakan idemu",
    desc: "Wizard 5 langkah dalam Bahasa Indonesia: ide & target user, fitur, stack, desain, review. Preset template invoice, e-commerce, booking, dan SaaS B2B siap pakai.",
  },
  {
    n: "02",
    title: "31 file terbentuk",
    desc: "Template deterministik menghasilkan paket lengkap secara instan — tanpa AI pun utuh. Linter konsistensi memberi skor kelengkapan sebelum kamu export.",
  },
  {
    n: "03",
    title: "Serahkan ke agent mana pun",
    desc: "Unduh ZIP, buka di Claude Code, Cursor, Copilot, atau Codex. Deploy ke Cloudflare Pages + D1/R2/KV dengan panduan langkah demi langkah.",
  },
];

const TOOLS = [
  { name: "Cloudflare Pages", cat: "Hosting", note: "500 build/bln, bandwidth statis unlimited" },
  { name: "Cloudflare D1", cat: "Database", note: "5 jt read + 100 rb write/hari, 5 GB" },
  { name: "Cloudflare R2", cat: "Storage", note: "10 GB-month, egress gratis" },
  { name: "Cloudflare KV", cat: "Cache & session", note: "100 rb read/hari" },
  { name: "GitHub", cat: "Repo & CI/CD", note: "Repo publik + Actions gratis" },
  { name: "Figma", cat: "Desain", note: "Starter gratis, MCP terbatas" },
  { name: "Tailwind CSS", cat: "UI", note: "Open-source, gratis selamanya" },
  { name: "React + Vite", cat: "Frontend", note: "Open-source, gratis selamanya" },
];

const FAQS = [
  {
    q: "Benar-benar gratis? Di mana jebakannya?",
    a: "Generator dan katalognya gratis. Stack yang direkomendasikan (Cloudflare Pages/D1/R2/KV + GitHub) berjalan di free tier resmi mereka. Batasnya kami tulis apa adanya di katalog — termasuk yang tidak gratis, seperti pembayaran per transaksi. Tidak ada kartu kredit untuk mulai.",
  },
  {
    q: "Agent apa saja yang bisa membaca hasilnya?",
    a: "AGENTS.md adalah format terbuka yang dibaca default oleh Codex, Cursor, Copilot, dan banyak agent lain. Paketnya juga menyertakan adapter tipis untuk Claude Code (CLAUDE.md), Cursor rules (.mdc), dan Copilot instructions, jadi satu fondasi bekerja di semua agent tanpa lock-in.",
  },
  {
    q: "Apa bedanya dengan v0, Lovable, atau Bolt?",
    a: "Mereka menghasilkan kode aplikasi di platform mereka. Vibe Coding Studio adalah lapisan sebelum agent: kami menghasilkan fondasi dokumennya — PRD, aturan agent, desain, arsitektur, database, tasks — supaya agent pilihanmu membangun dengan arah yang benar sejak commit pertama, di stack milikmu sendiri.",
  },
  {
    q: "Apakah hasil generate-nya bergantung pada AI?",
    a: "Tidak. 31 file dihasilkan template deterministik yang konsisten dan bisa diulang. AI (di fase berikutnya) hanya memperkaya — saran fitur dan revisi per file — dengan kuota yang transparan. Kuota AI habis pun generator tetap berfungsi penuh.",
  },
  {
    q: "Saya pemula, apakah bisa mengikuti?",
    a: "Wizard-nya berbahasa Indonesia dan menjelaskan kenapa tiap file ada. Kamu tidak perlu paham semua istilah di awal; preset \"100% Free · Cloudflare + GitHub\" sudah memilihkan stack yang aman untuk mulai.",
  },
];

function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="mx-auto max-w-7xl px-4 pt-3 sm:px-6">
        <nav className="glass flex items-center justify-between rounded-2xl px-4 py-2.5" aria-label="Navigasi utama">
          <Logo />
          <ul className="hidden items-center gap-1 lg:flex">
            {NAV.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="rounded-full px-3.5 py-2 text-sm text-fossil-muted transition-colors hover:bg-white/5 hover:text-fossil-text"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <Button href="/app" variant="ghost" className="hidden sm:inline-flex">
              Masuk
            </Button>
            <Button href="/app">Mulai Gratis</Button>
            <button
              type="button"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-fossil-text hover:bg-white/5 lg:hidden"
              aria-expanded={open}
              aria-label={open ? "Tutup menu" : "Buka menu"}
              onClick={() => setOpen((v) => !v)}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>
        </nav>
        {open && (
          <ul className="glass mt-2 space-y-1 rounded-2xl p-3 lg:hidden">
            {NAV.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-4 py-3 text-[15px] text-fossil-text hover:bg-white/5"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </header>
  );
}

function Hero() {
  const [idea, setIdea] = useState("");
  const chips = ["SaaS invoice untuk UMKM", "Booking klinik", "Toko online + QRIS"];
  return (
    <section className="strata-bg relative overflow-hidden pt-32 pb-16 sm:pt-40 lg:pb-24">
      <div className="strata-lines pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="hero-vignette pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-6">
        <div>
          <div className="hero-rise">
            <Badge>🦴 Fosil Hidup · Redesign Fase 1</Badge>
          </div>
          <h1
            className="hero-rise font-display mt-6 text-[2.65rem] leading-[1.02] font-bold tracking-tight text-balance sm:text-6xl lg:text-7xl"
            style={{ animationDelay: "0.12s" }}
          >
            Fondasi SaaS profesional untuk AI coding agent —{" "}
            <span className="hero-gradient-text">gratis</span>, dalam Bahasa Indonesia
          </h1>
          <p className="hero-rise mt-6 max-w-xl text-lg leading-relaxed text-fossil-muted" style={{ animationDelay: "0.24s" }}>
            Jawab wizard 5 langkah, unduh <strong className="text-fossil-text">31 file</strong> yang dibaca Claude
            Code, Cursor, Copilot &amp; kawan-kawan. Satu fondasi. Semua agent. Tanpa lock-in.
          </p>
          <form
            className="hero-rise glass mt-8 flex flex-col gap-2 rounded-2xl p-2 shadow-[0_0_70px_-18px_rgba(245,181,68,0.55)] sm:flex-row sm:items-center"
            style={{ animationDelay: "0.36s" }}
            onSubmit={(e) => {
              e.preventDefault();
              window.location.href = "/app";
            }}
          >
            <label htmlFor="idea" className="sr-only">
              Ceritakan ide SaaS kamu
            </label>
            <input
              id="idea"
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="Ceritakan idemu… mis. SaaS invoice untuk UMKM"
              className="min-h-11 flex-1 rounded-xl bg-transparent px-4 text-[15px] text-fossil-text placeholder:text-fossil-muted/70 focus:outline-none"
            />
            <Button type="submit" className="cta-glow shrink-0 px-6 py-3 text-[15px]">
              Buat Fondasiku →
            </Button>
          </form>
          <div className="hero-rise mt-4 flex flex-wrap gap-2" style={{ animationDelay: "0.46s" }} aria-label="Contoh ide">
            {chips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setIdea(chip)}
                className="min-h-11 rounded-full border border-fossil-line px-4 py-2 text-[13px] text-fossil-muted transition-colors hover:border-fossil-amber/50 hover:text-fossil-amber"
              >
                {chip}
              </button>
            ))}
          </div>
          <ul
            className="hero-rise mt-8 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[13px] text-fossil-muted"
            style={{ animationDelay: "0.56s" }}
          >
            <li>
              <span className="text-fossil-emerald">31</span> file fondasi
            </li>
            <li>
              <span className="text-fossil-emerald">160+</span> tools terverifikasi
            </li>
            <li>
              <span className="text-fossil-emerald">Rp0</span> tanpa kartu kredit
            </li>
          </ul>
        </div>
        <HeroVisual />
      </div>
    </section>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-fossil-bg text-fossil-text">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-fossil-amber focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-black"
      >
        Lewati ke konten
      </a>
      <Nav />
      <main id="konten">
        <Hero />

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24" aria-labelledby="masalah">
          <Reveal>
            <SectionHeading
              eyebrow="Masalah → Solusi"
              title={<span id="masalah">Agent-mu pintar. Arahnya yang sering hilang.</span>}
              description="Prompt sekali jalan menghasilkan kode yang terlihat jadi, lalu runtuh saat fitur kedua datang: tidak ada PRD, aturan berubah-ubah, desain tidak konsisten. Vibe Coding Studio mengunci fondasinya dulu — seperti fosil: terstruktur, awet, dan bisa dibaca siapa pun bertahun-tahun."
            />
          </Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              {
                title: "Tanpa fondasi",
                tone: "text-red-300",
                items: ["Agent menebak kebutuhan & stack", "Aturan proyek hidup di chat yang hilang", "Desain berubah tiap halaman", "Database & API tidak konsisten"],
              },
              {
                title: "Dengan fondasi VCS",
                tone: "text-fossil-emerald",
                items: ["PRD + tasks jadi gerbang kualitas", "AGENTS.md satu sumber aturan", "DESIGN.md token yang konsisten", "Skema D1 & kontrak API selaras"],
              },
              {
                title: "Kenapa gratis bisa dipercaya",
                tone: "text-fossil-amber",
                items: ["Template deterministik, bukan kredit AI", "Stack Cloudflare + GitHub free tier resmi", "Batas free tier ditulis apa adanya", "Export ZIP — file sepenuhnya milikmu"],
              },
            ].map((col) => (
              <Reveal key={col.title}>
                <Card className="h-full">
                  <h3 className={`font-display text-lg font-bold ${col.tone}`}>{col.title}</h3>
                  <ul className="mt-4 space-y-2.5 text-[15px] leading-relaxed text-fossil-muted">
                    {col.items.map((i) => (
                      <li key={i} className="flex gap-2.5">
                        <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-fossil-amber" />
                        {i}
                      </li>
                    ))}
                  </ul>
                </Card>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="file-hasil" className="scroll-mt-28 border-y border-fossil-line bg-fossil-surface/40">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
            <Reveal>
              <SectionHeading
                eyebrow="File yang dihasilkan"
                title="31 file. Satu paket. Siap diserahkan ke agent."
                description="Bukan satu prompt panjang — paket dokumen yang saling merujuk dan diperiksa linter konsistensi, mengikuti format terbuka terbaru (AGENTS.md, Agent Skills, design tokens)."
              />
            </Reveal>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FILES.map((f, i) => (
                <Reveal key={f.name}>
                  <Card className="h-full">
                    <p className="font-mono text-[11px] tracking-widest text-fossil-muted">
                      {String(i + 1).padStart(2, "0")} — FILE
                    </p>
                    <h3 className="mt-2 font-mono text-lg font-bold text-fossil-amber">{f.name}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-fossil-muted">{f.desc}</p>
                  </Card>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="cara-kerja" className="mx-auto max-w-7xl scroll-mt-28 px-4 py-16 sm:px-6 lg:py-24">
          <Reveal>
            <SectionHeading eyebrow="Cara kerja" title="Dari ide ke fondasi dalam tiga langkah" />
          </Reveal>
          <ol className="mt-12 grid gap-5 md:grid-cols-3">
            {STEPS.map((s) => (
              <Reveal key={s.n}>
                <li className="card-fossil h-full p-6">
                  <p className="font-display text-5xl font-bold text-fossil-emerald/80">{s.n}</p>
                  <h3 className="font-display mt-4 text-xl font-bold">{s.title}</h3>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-fossil-muted">{s.desc}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </section>

        <section id="katalog" className="scroll-mt-28 border-y border-fossil-line bg-fossil-surface/40">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
            <Reveal>
              <SectionHeading
                eyebrow="Katalog tools"
                title="160+ tools & connector, label biayanya jujur"
                description="Setiap tools dilabeli: open-source gratis selamanya, free tier dengan batasnya, atau berbayar per transaksi — lengkap dengan tanggal verifikasi. Cuplikan preset 100% Free:"
              />
            </Reveal>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TOOLS.map((t) => (
                <Reveal key={t.name}>
                  <Card className="h-full">
                    <Badge tone="emerald">{t.cat}</Badge>
                    <h3 className="font-display mt-3.5 text-lg font-bold">{t.name}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-fossil-muted">{t.note}</p>
                  </Card>
                </Reveal>
              ))}
            </div>
            <Reveal className="mt-10 text-center">
              <Button href="/app" variant="outline">
                Jelajahi katalog lengkap di app →
              </Button>
            </Reveal>
          </div>
        </section>

        <section id="stack" className="mx-auto max-w-7xl scroll-mt-28 px-4 py-16 sm:px-6 lg:py-24">
          <Reveal>
            <SectionHeading
              eyebrow="Stack full-free"
              title="Cloudflare + GitHub. Rp0 untuk mulai, siap tumbuh."
              description="Preset bawaan yang sudah terbukti menjalankan situs ini sendiri: Pages untuk frontend, D1 untuk database, R2 untuk file, KV untuk session/cache, GitHub untuk repo dan CI/CD otomatis setiap push."
            />
          </Reveal>
          <Reveal>
            <div className="card-fossil mx-auto mt-12 max-w-4xl overflow-x-auto p-6 font-mono text-[13px] leading-7 sm:text-sm">
              <p className="text-fossil-muted"># alur deploy yang sama dengan situs ini</p>
              <p>
                <span className="text-fossil-amber">push</span> ke GitHub <span className="text-fossil-muted">→</span>{" "}
                Cloudflare Pages <span className="text-fossil-muted">build</span>{" "}
                <span className="text-fossil-emerald">npm run build</span>{" "}
                <span className="text-fossil-muted">→</span> live di{" "}
                <span className="text-fossil-emerald">*.pages.dev</span>
              </p>
              <p>
                <span className="text-fossil-amber">data</span> D1 (SQL) · R2 (file/ZIP) · KV (session){" "}
                <span className="text-fossil-muted">— semua free tier</span>
              </p>
            </div>
          </Reveal>
        </section>

        <section id="harga" className="scroll-mt-28 border-y border-fossil-line bg-fossil-surface/40">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
            <Reveal>
              <SectionHeading eyebrow="Harga" title="Satu paket. Gratis." />
            </Reveal>
            <Reveal>
              <div className="card-fossil relative mx-auto mt-12 max-w-xl p-8 text-center">
                <Badge>100% Free</Badge>
                <p className="font-display mt-5 text-6xl font-bold">
                  Rp0<span className="text-lg font-medium text-fossil-muted"> / selamanya</span>
                </p>
                <ul className="mx-auto mt-7 max-w-sm space-y-3 text-left text-[15px] text-fossil-muted">
                  {[
                    "Generator 31 file fondasi, tanpa batas proyek",
                    "Katalog 160+ tools berlabel biaya terverifikasi",
                    "Simpan proyek di D1 + arsip bundle di R2",
                    "Export ZIP, file sepenuhnya milikmu",
                    "AI saran & revisi berkuota transparan (Fase 3)",
                  ].map((i) => (
                    <li key={i} className="flex gap-2.5">
                      <span aria-hidden="true" className="text-fossil-emerald">
                        ✓
                      </span>
                      {i}
                    </li>
                  ))}
                </ul>
                <Button href="/app" className="mt-8 w-full sm:w-auto">
                  Mulai Gratis — Tanpa Kartu Kredit
                </Button>
                <p className="mt-4 text-[13px] text-fossil-muted">
                  Batas free tier Cloudflare/GitHub berlaku dan kami tulis apa adanya.
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        <section id="faq" className="mx-auto max-w-4xl scroll-mt-28 px-4 py-16 sm:px-6 lg:py-24">
          <Reveal>
            <SectionHeading eyebrow="FAQ" title="Sering ditanyakan" />
          </Reveal>
          <div className="mt-12 space-y-4">
            {FAQS.map((f) => (
              <Reveal key={f.q}>
                <details className="card-fossil group p-6">
                  <summary className="font-display cursor-pointer list-none text-lg font-bold marker:hidden [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span aria-hidden="true" className="float-right text-fossil-amber transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 leading-relaxed text-fossil-muted">{f.a}</p>
                </details>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-16 text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              Fondasi yang awet dimulai dari file pertama.
            </h2>
            <Button href="/app" className="mt-7 px-8 py-3.5 text-base">
              Buat Fondasi SaaS-ku →
            </Button>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-fossil-line">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 py-10 text-center sm:px-6 md:flex-row md:justify-between md:text-left">
          <Logo />
          <nav aria-label="Tautan footer" className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-fossil-muted">
            {NAV.map((item) => (
              <a key={item.href} href={item.href} className="hover:text-fossil-text">
                {item.label}
              </a>
            ))}
            <a href="/app" className="hover:text-fossil-text">
              Buka App
            </a>
          </nav>
          <p className="text-sm text-fossil-muted">© nadasaurus</p>
        </div>
      </footer>
    </div>
  );
}
