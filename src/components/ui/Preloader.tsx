import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { markIntroDone, prefersReducedMotion } from "@/lib/intro";
import heroRender from "@/assets/hero-render.webp";
import heroWire from "@/assets/hero-wireframe.webp";

const PRELOAD = [heroRender, heroWire, "/portfolio/master-bedroom-1.webp", "/portfolio/master-bedroom-2.webp"];
const NAME = "Vanshika Batra";
const CURTAINS = [
  { bg: "#B7B9A8", fg: "#0C0D0D", label: "#B7B9A8 — Sage" },
  { bg: "#D1B5A3", fg: "#E36858", label: "#D1B5A3 — Nude" },
  { bg: "#E36858", fg: "#D1B5A3", label: "#E36858 — Coral" },
  { bg: "#0C0D0D", fg: "#F1ECE6", label: "#0C0D0D — Ink" },
];

function loadImage(src: string) {
  return new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = img.onerror = () => resolve();
    img.src = src;
    if (img.complete) resolve();
  });
}

/**
 * Splash: an arch draws itself in line-work while a counter tracks real
 * image loading; the arch fills with the render, then the four palette
 * colours sweep up as curtains to reveal the site.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;

    if (prefersReducedMotion()) {
      markIntroDone();
      setGone(true);
      return;
    }

    document.documentElement.style.overflow = "hidden";
    const counter = el.querySelector<HTMLElement>("[data-count]")!;
    const progress = { v: 0 };

    const ctx = gsap.context(() => {
      const paths = gsap.utils.toArray<SVGPathElement>("[data-draw]");
      paths.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      });

      gsap.set("[data-letter]", { yPercent: 110 });
      gsap.set("[data-meta]", { autoAlpha: 0, y: 12 });
      gsap.set("[data-curtain]", { yPercent: 100 });
      gsap.set("[data-arch-img]", { autoAlpha: 0, scale: 1.25 });
      gsap.set("[data-curtain-label]", { autoAlpha: 0, y: 12 });

      const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
      intro
        .to("[data-meta]", { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08 }, 0.1)
        .to(paths, { strokeDashoffset: 0, duration: 1.9, ease: "power2.inOut", stagger: 0.045 }, 0.15)
        .to("[data-letter]", { yPercent: 0, duration: 1.3, stagger: 0.035 }, 0.35);

      // Counter follows real loading, but never faster than ~1.9s
      const setCount = () => {
        const n = Math.round(progress.v);
        counter.textContent = String(n).padStart(3, "0");
        el.style.setProperty("--p", String(progress.v / 100));
      };
      let loaded = 0;
      const bump = () =>
        gsap.to(progress, {
          v: Math.max(progress.v, (++loaded / PRELOAD.length) * 90),
          duration: 0.8,
          ease: "power2.out",
          onUpdate: setCount,
        });
      const loading = Promise.all(PRELOAD.map((src) => loadImage(src).then(bump)));
      const minTime = new Promise((r) => setTimeout(r, 1900));
      const cap = new Promise((r) => setTimeout(r, 4500));

      Promise.race([Promise.all([loading, minTime]), cap]).then(() => {
        const outro = gsap.timeline({
          onComplete: () => {
            document.documentElement.style.overflow = "";
            setGone(true);
          },
        });
        outro
          .to(progress, { v: 100, duration: 0.6, ease: "power2.inOut", onUpdate: setCount })
          .to("[data-arch-img]", { autoAlpha: 1, scale: 1, duration: 1.1, ease: "expo.out" }, "-=0.3")
          .to("[data-arch-fill]", { autoAlpha: 0, duration: 0.4 }, "<")
          .to("[data-letter]", { yPercent: -110, duration: 0.8, stagger: 0.02, ease: "expo.in" }, "-=0.55")
          .to("[data-meta]", { autoAlpha: 0, duration: 0.4 }, "<")
          .to("[data-arch]", { scale: 1.08, duration: 1.2, ease: "power2.in" }, "<")
          .to("[data-curtain]", { yPercent: 0, duration: 0.85, stagger: 0.09, ease: "expo.inOut" }, "-=0.55")
          .to("[data-curtain-label]", { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.09 }, "-=0.8")
          .set("[data-stage]", { autoAlpha: 0 })
          .add(() => markIntroDone())
          .to("[data-curtain]", { yPercent: -100, duration: 0.95, stagger: { each: 0.08, from: "end" }, ease: "expo.inOut" }, "+=0.05");
      });
    }, el);

    return () => {
      ctx.revert();
      document.documentElement.style.overflow = "";
    };
  }, []);

  if (gone) return null;

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[200] overflow-hidden text-bone"
      aria-hidden="true"
      style={{ ["--p" as string]: 0 }}
    >
      {/* Stage */}
      <div data-stage className="absolute inset-0 bg-ink">
        {/* Soft coral glow growing with progress */}
        <div
          className="absolute left-1/2 top-[45%] h-[70vmin] w-[70vmin] rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(227,104,88,0.22), transparent 65%)",
            transform: "translate(-50%,-50%) scale(calc(0.6 + var(--p) * 0.6))",
            opacity: "calc(0.3 + var(--p) * 0.7)",
          }}
        />

        {/* Corner meta */}
        <div className="absolute inset-x-0 top-0 flex justify-between p-5 md:p-8 text-[10px] md:text-[11px] uppercase tracking-[0.28em] text-sage">
          <span data-meta>VB — Interior Design</span>
          <span data-meta className="text-right">Dubai, UAE<span className="hidden md:inline"> · 25.20°N 55.27°E</span></span>
        </div>

        {/* Arch line drawing */}
        <div className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 h-[min(54vh,118vw)] aspect-[4/5]">
          <svg data-arch viewBox="0 0 400 500" className="h-full w-full overflow-visible" fill="none">
            <defs>
              <clipPath id="archClip">
                <path d="M70 500 V210 A130 130 0 0 1 330 210 V500 Z" />
              </clipPath>
            </defs>
            <g clipPath="url(#archClip)">
              <rect data-arch-fill x="0" y="0" width="400" height="500" fill="#151716" />
              <image
                data-arch-img
                href={heroRender}
                x="-40"
                y="40"
                width="480"
                height="480"
                preserveAspectRatio="xMidYMid slice"
                style={{ transformOrigin: "200px 300px" }}
              />
            </g>
            <g stroke="#F1ECE6" strokeWidth="1.1" vectorEffect="non-scaling-stroke" strokeLinecap="round">
              <path data-draw d="M70 500 V210 A130 130 0 0 1 330 210 V500" />
              <path data-draw d="M40 500 V205 A160 160 0 0 1 360 205 V500" stroke="#B7B9A8" />
              <path data-draw d="M120 470 V240 A80 80 0 0 1 280 240 V470" stroke="#D1B5A3" />
              <path data-draw d="M165 430 V270 A35 35 0 0 1 235 270 V430 Z" stroke="#D1B5A3" />
              <path data-draw d="M165 430 L70 500 M235 430 L330 500" />
              <path data-draw d="M120 470 L 280 470" stroke="#B7B9A8" />
              <path data-draw d="M0 500 H400" stroke="#B7B9A8" />
              <path data-draw d="M200 40 V75 M190 58 H210" stroke="#E36858" />
            </g>
          </svg>
        </div>

        {/* Name + counter */}
        <div className="absolute inset-x-0 bottom-0 px-5 md:px-8 pb-6 md:pb-8">
          <div className="flex items-end justify-between mb-3 md:mb-4 text-[10px] md:text-[11px] uppercase tracking-[0.28em] text-sage">
            <span data-meta>Portfolio — MMXXVI</span>
            <span data-meta className="font-display normal-case tracking-normal text-bone text-3xl md:text-5xl leading-none tabular-nums">
              <span data-count>000</span>
              <span className="text-coral">%</span>
            </span>
          </div>
          <h1
            className="font-display leading-[0.85] tracking-[-0.02em] whitespace-nowrap"
            style={{ fontSize: "clamp(3.2rem, 14.2vw, 15rem)" }}
          >
            {NAME.split("").map((ch, i) => (
              <span key={i} className="inline-block overflow-hidden align-bottom pb-[0.06em] pr-[0.05em] -mr-[0.05em]">
                <span data-letter className={`inline-block ${i < 8 ? "italic" : ""}`}>
                  {ch === " " ? " " : ch}
                </span>
              </span>
            ))}
          </h1>
          <div className="mt-4 h-px w-full bg-white/10 overflow-hidden">
            <div className="h-full bg-coral origin-left" style={{ transform: "scaleX(var(--p))" }} />
          </div>
        </div>
      </div>

      {/* Palette curtains */}
      {CURTAINS.map((c, i) => (
        <div
          key={c.bg}
          data-curtain
          className="absolute inset-0 flex items-end p-5 md:p-8"
          style={{ background: c.bg, color: c.fg, zIndex: 10 + i }}
        >
          <span
            data-curtain-label
            className="text-[11px] uppercase tracking-[0.28em] font-semibold opacity-0"
            style={{ marginBottom: `${i * 1.6}rem` }}
          >
            {c.label}
          </span>
        </div>
      ))}
    </div>
  );
}
