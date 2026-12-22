const CARDS = [
  { name: "PRD.md", note: "kebutuhan & fitur", className: "left-0 top-6", delay: "0s", tone: "text-fossil-amber" },
  { name: "AGENTS.md", note: "aturan untuk semua agent", className: "right-0 top-16", delay: "1.2s", tone: "text-fossil-emerald" },
  { name: "DESIGN.md", note: "token & arah visual", className: "left-2 bottom-14", delay: "2.1s", tone: "text-fossil-emerald" },
  { name: "SKILL.md", note: "skill folder-format", className: "right-2 bottom-4", delay: "0.6s", tone: "text-fossil-amber" },
];

/**
 * Fallback hero tanpa WebGL: inti fosil CSS + kartu file CSS 3D.
 * Dipakai saat prefers-reduced-motion, WebGL tidak tersedia, device lemah,
 * atau selama chunk 3D belum selesai dimuat (poster).
 */
export default function FossilFallback() {
  return (
    <div className="fossil-scene relative mx-auto aspect-square w-full max-w-[520px]" aria-hidden="true">
      <div className="absolute inset-[16%]">
        <div className="fossil-core-css h-full w-full" />
      </div>
      <div className="absolute inset-[7%] rounded-full border border-dashed border-fossil-emerald/25" />
      <div className="absolute inset-[2%] rotate-6 rounded-full border border-fossil-amber/15" />
      {CARDS.map((c) => (
        <div
          key={c.name}
          className={`file-card-css glass absolute w-36 rounded-xl px-3.5 py-3 shadow-2xl sm:w-44 ${c.className}`}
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
