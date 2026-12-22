import { Suspense, lazy, useEffect, useRef, useState } from "react";
import FossilFallback from "./FossilFallback";

const FossilScene = lazy(() => import("./FossilScene"));

function webglAvailable() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function weakDevice() {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  if (nav.connection?.saveData) return true;
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2) return true;
  if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) return true;
  return false;
}

/**
 * Gerbang hero 3D:
 * - prefers-reduced-motion / tanpa WebGL / device lemah -> fallback CSS 3D
 * - chunk R3F hanya dimuat saat hero mendekati viewport + browser idle
 * - render pause saat tab hidden atau hero di luar layar
 */
export default function HeroVisual() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"fallback" | "3d">("fallback");
  const [active, setActive] = useState(true);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || weakDevice() || !webglAvailable()) return;

    const el = wrapRef.current;
    if (!el) return;
    let idleId: number | undefined;
    let timer: number | undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          const start = () => setMode("3d");
          const ric = (window as Window & {
            requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
          }).requestIdleCallback;
          if (ric) {
            idleId = ric(start, { timeout: 1200 });
          } else {
            timer = window.setTimeout(start, 250);
          }
        }
      },
      { rootMargin: "160px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (idleId !== undefined && "cancelIdleCallback" in window) window.cancelIdleCallback(idleId);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (mode !== "3d") return;
    const el = wrapRef.current;
    let onScreen = true;
    const update = () => setActive(onScreen && document.visibilityState === "visible");
    const io = new IntersectionObserver(
      (entries) => {
        onScreen = entries.some((e) => e.isIntersecting);
        update();
      },
      { threshold: 0.02 },
    );
    if (el) io.observe(el);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [mode]);

  return (
    <div className="hero-rise relative" style={{ animationDelay: "0.2s" }}>
      <div
        ref={wrapRef}
        className="relative mx-auto aspect-square w-full max-w-[640px] lg:-mr-10 lg:scale-[1.06]"
      >
        <p className="sr-only">
          Ilustrasi inti fosil kaca berpendar yang diorbit delapan kartu file fondasi, termasuk PRD.md, AGENTS.md,
          DESIGN.md, dan SKILL.md.
        </p>
        {mode === "3d" ? (
          <Suspense fallback={<FossilFallback />}>
            <div className="absolute inset-0" aria-hidden="true">
              <FossilScene active={active} />
            </div>
          </Suspense>
        ) : (
          <FossilFallback />
        )}
      </div>
      {mode === "3d" && (
        <p className="pointer-events-none -mt-4 text-center font-mono text-[11px] tracking-widest text-fossil-muted/80 uppercase">
          klik inti fosilnya ✦
        </p>
      )}
    </div>
  );
}
