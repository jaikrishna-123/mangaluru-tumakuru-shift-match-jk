import { useEffect, useState } from "react";
import Lenis from "lenis";
import { LogoMark } from "./Logo";
import { t } from "@/lib/i18n";

/** Full-screen intro that counts 000 → 100 and slides up; shown once per browser session. */
export function IntroLoader() {
  const [count, setCount] = useState(0);
  const [phase, setPhase] = useState<"count" | "exit" | "done">("count");
  useEffect(() => {
    if (sessionStorage.getItem("fmw-intro") || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setPhase("done"); return; }
    const start = performance.now(); const FILL = 1300; let id = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / FILL);
      const e = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
      setCount(Math.round(e * 100));
      if (p < 1) id = requestAnimationFrame(tick);
      else { sessionStorage.setItem("fmw-intro", "1"); setPhase("exit"); setTimeout(() => setPhase("done"), 750); }
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, []);
  if (phase === "done") return null;
  return (
    <div aria-hidden="true" className={`fixed inset-0 z-[100] flex flex-col justify-between bg-primary p-6 text-primary-foreground transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] md:p-10 ${phase === "exit" ? "-translate-y-full" : ""}`}>
      <div className="flex items-center gap-2 font-bold"><LogoMark className="h-7 w-7" /> Find My Work</div>
      <div>
        <p className="mb-4 max-w-xs text-sm opacity-70">{t("tagline")}</p>
        <div className="text-7xl font-extrabold tabular-nums tracking-tighter md:text-9xl">{String(count).padStart(3, "0")}</div>
        <div className="mt-4 h-px w-full bg-primary-foreground/20"><div className="h-px bg-accent-soft" style={{ width: `${count}%` }} /></div>
      </div>
    </div>
  );
}

/** Lenis smooth scrolling for the whole page. */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ smoothWheel: true });
    let id = 0;
    const raf = (time: number) => { lenis.raf(time); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); lenis.destroy(); };
  }, []);
  return null;
}
