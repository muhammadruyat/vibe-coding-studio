const CARDS = [
  { name: "PRD.md", note: "kebutuhan & fitur", className: "left-0 top-4 w-36 sm:w-44", delay: "0s", tone: "text-fossil-amber" },
  { name: "AGENTS.md", note: "aturan untuk semua agent", className: "right-0 top-14 w-36 sm:w-44", delay: "1.2s", tone: "text-fossil-emerald" },
  { name: "DESIGN.md", note: "token & arah visual", className: "left-1 bottom-16 w-36 sm:w-44", delay: "2.1s", tone: "text-fossil-emerald" },
  { name: "SKILL.md", note: "skill folder-format", className: "right-1 bottom-3 w-36 sm:w-44", delay: "0.6s", tone: "text-fossil-amber" },
  { name: "TASKS.md", note: "pecahan kerja", className: "left-[38%] top-0 hidden w-28 sm:block", delay: "1.7s", tone: "text-fossil-amber" },
  { name: "API.md", note: "kontrak endpoint", className: "bottom-0 left-[34%] hidden w-28 sm:block", delay: "2.6s", tone: "text-fossil-emerald" },
];

/**
 * Fallback hero tanpa WebGL: inti fosil CSS + kartu file CSS 3D.
 * Dipakai saat prefers-reduced-motion, WebGL tidak tersedia, device lemah,
 * atau selama chunk 3D belum selesai dimuat (poster).
 */
export default function FossilFallback() {
  return (
    <div className="fossil-scene relative mx-auto aspect-square w-full max-w-[560px]" aria-hidden="true">
      <div className="fossil-halo-css absolute inset-[4%] rounded-full" />
      <div className="absolute inset-[13%]">
        <div className="fossil-core-css h-full w-full" />
      </div>
      <div className="absolute inset-[6%] rounded-full border border-dashed border-fossil-emerald/35 shadow-[0_0_40px_-10px_rgba(52,211,153,0.5)]" />
      <div className="absolute inset-[1%] rotate-6 rounded-full border border-fossil-amber/25 shadow-[0_0_50px_-12px_rgba(245,181,68,0.55)]" />
      <div className="absolute inset-[10%] -rotate-12 rounded-full border border-fossil-emerald/15" />
      {CARDS.map((c) => (
        <div
          key={c.name}
          className={`file-card-css glass absolute rounded-xl px-3.5 py-3 shadow-2xl ${c.className}`}
          style={{ animationDelay: c.delay }}
        >
          <p className={`font-mono text-[13px] font-bold ${c.tone}`}>{c.name}</p>
          <p className="mt-0.5 text-[11px] leading-snug text-fossil-muted">{c.note}</p>
          <div className="mt-2 space-y-1">
            <div className="h-1 w-4/5 rounded bg-white/15" />
            <div className="h-1 w-3/5 rounded bg-white/10" />
          </div>
        </div>
      ))}
    </div>
  );
}
