import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { prefersReducedMotion } from "@/lib/intro";

const ROW_A = ["Residential", "Luxury Villas", "Hospitality", "Commercial"];
const ROW_B = ["Space Planning", "Lighting", "Bespoke Furniture", "Renovation"];

function Words({ words, outline }: { words: string[]; outline: string }) {
  return (
    <div className="flex shrink-0 items-center">
      {words.map((w, i) => (
        <span key={i} className="flex items-center whitespace-nowrap">
          <span
            className={`font-display leading-none tracking-[-0.01em] ${i % 2 ? "italic" : ""}`}
            style={i % 2 ? { color: "transparent", WebkitTextStroke: `1.5px ${outline}` } : undefined}
          >
            {w}
          </span>
          <svg viewBox="0 0 24 24" className="mx-[0.45em] h-[0.42em] w-[0.42em] shrink-0" aria-hidden="true">
            <path d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0Z" fill="currentColor" />
          </svg>
        </span>
      ))}
    </div>
  );
}

/**
 * Two straight bands moving in opposite directions. Scrolling speeds them
 * up (by scroll velocity) and flips their direction when you scroll back up.
 * No rotation, so text stays pixel-crisp.
 */
export function MarqueeBand() {
  const a = useRef<HTMLDivElement>(null);
  const b = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const rows = [
      { el: a.current!, x: 0, dir: -1 },
      { el: b.current!, x: 0, dir: 1 },
    ];
    let dir = 1;
    let boost = 0;
    let inView = false;
    let lastY = window.scrollY;

    const io = new IntersectionObserver(([e]) => (inView = e.isIntersecting), { rootMargin: "20% 0px" });
    io.observe(wrap.current!);

    const tick = (_t: number, dt: number) => {
      const y = window.scrollY;
      const v = window.__lenis ? window.__lenis.velocity : y - lastY;
      lastY = y;
      if (Math.abs(v) > 0.1) dir = v > 0 ? 1 : -1;
      boost += (Math.min(Math.abs(v), 60) * 0.25 - boost) * 0.08;
      if (!inView) return;
      const speed = (1 + boost) * (dt / 16.67) * 1.1;
      rows.forEach((r) => {
        const half = r.el.scrollWidth / 2;
        r.x += speed * r.dir * dir;
        if (r.x <= -half) r.x += half;
        if (r.x > 0) r.x -= half;
        r.el.style.transform = `translate3d(${r.x.toFixed(2)}px,0,0)`;
      });
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
    };
  }, []);

  return (
    <div
      ref={wrap}
      aria-label="Design disciplines"
      className="relative z-10 select-none overflow-hidden bg-ink pointer-events-none"
    >
      <div className="border-y border-ink bg-coral text-ink py-3 md:py-4">
        <div ref={a} className="flex w-max text-[clamp(2.6rem,7vw,7.5rem)] will-change-transform">
          <Words words={ROW_A} outline="#0C0D0D" />
          <Words words={ROW_A} outline="#0C0D0D" />
          <Words words={ROW_A} outline="#0C0D0D" />
          <Words words={ROW_A} outline="#0C0D0D" />
        </div>
      </div>
      <div className="bg-sage text-ink py-2 md:py-3">
        <div ref={b} className="flex w-max text-[clamp(1.6rem,4vw,4.2rem)] will-change-transform" style={{ transform: "translate3d(-25%,0,0)" }}>
          <Words words={ROW_B} outline="#0C0D0D" />
          <Words words={ROW_B} outline="#0C0D0D" />
          <Words words={ROW_B} outline="#0C0D0D" />
          <Words words={ROW_B} outline="#0C0D0D" />
        </div>
      </div>
    </div>
  );
}
