import type { ButtonHTMLAttributes, ReactNode } from "react";
import { useEffect, useRef } from "react";

/* Komponen dasar design system Fosil Hidup (pengganti shadcn selektif —
   Fase 1 hanya butuh primitif ini, jadi tidak menambah dependensi). */

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "outline";
  href?: string;
};

export function Button({ variant = "primary", href, className = "", children, ...rest }: ButtonProps) {
  const base =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors duration-200";
  const styles = {
    primary: "bg-fossil-amber text-[#1a1206] hover:bg-[#ffc45e]",
    ghost: "text-fossil-text hover:bg-white/5",
    outline: "border border-fossil-line text-fossil-text hover:border-fossil-amber/60 hover:text-fossil-amber",
  }[variant];
  if (href) {
    return (
      <a href={href} className={`${base} ${styles} ${className}`}>
        {children}
      </a>
    );
  }
  return (
    <button className={`${base} ${styles} ${className}`} {...rest}>
      {children}
    </button>
  );
}

export function Badge({ children, tone = "amber" }: { children: ReactNode; tone?: "amber" | "emerald" }) {
  const color =
    tone === "amber"
      ? "border-fossil-amber/40 bg-fossil-amber/10 text-fossil-amber"
      : "border-fossil-emerald/40 bg-fossil-emerald/10 text-fossil-emerald";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] tracking-wider uppercase ${color}`}
    >
      {children}
    </span>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`card-fossil p-6 ${className}`}>{children}</div>;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
}) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <p className="font-mono text-xs tracking-[0.25em] text-fossil-emerald uppercase">{eyebrow}</p>
      <h2 className="font-display mt-4 text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
        {title}
      </h2>
      {description ? <p className="mt-4 text-base leading-relaxed text-fossil-muted sm:text-lg">{description}</p> : null}
    </div>
  );
}

/** Bungkus section dengan reveal-on-scroll yang hormat reduced-motion. */
export function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.add("is-visible");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            el.classList.add("is-visible");
            io.disconnect();
          }
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <a href="/" className="flex items-center gap-2.5" aria-label="Vibe Coding Studio — beranda">
      <svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true" className="shrink-0">
        <rect width="64" height="64" rx="14" fill="#0e1512" />
        <path d="M32 8 52 24 44 50 20 50 12 24Z" fill="none" stroke="#f5b544" strokeWidth="3" />
        <path d="M32 8v42M12 24h40M20 50 32 24l12 26" fill="none" stroke="#34d399" strokeWidth="2" />
      </svg>
      {!compact && (
        <span className="font-display text-[15px] leading-tight font-bold tracking-tight">
          Vibe Coding
          <span className="block text-fossil-amber">Studio</span>
        </span>
      )}
    </a>
  );
}
