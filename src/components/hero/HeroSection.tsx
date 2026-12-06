import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { SplitReveal, RotatingBadge } from "@/components/motion";
import { useIntroDone, isTouchDevice, prefersReducedMotion } from "@/lib/intro";
import { siteConfig } from "@/lib/data/site";
import renderImg from "@/assets/hero-render.webp";
import wireImg from "@/assets/hero-wireframe.webp";

/* Soft plaster texture for the wall */
const PLASTER =
  "data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.012 0.03' numOctaves='4' seed='7'/%3E%3CfeColorMatrix values='0 0 0 0 0.55 0 0 0 0 0.45 0 0 0 0 0.38 0 0 0 0.9 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23p)'/%3E%3C/svg%3E";

/* Tick marks for the lens ring (crisp vector) */
const TICKS = Array.from({ length: 72 }, (_, i) => i);

/**
 * Hero: the render lives inside an arched "doorway" (same arch as the splash),
 * framed by architectural line-work. A blueprint lens inside the arch reveals
 * the wireframe — it follows the cursor over the arch and drifts on its own
 * otherwise (and on touch devices).
 */
export function HeroSection() {
  const root = useRef<HTMLElement>(null);
  const arch = useRef<HTMLDivElement>(null);
  const lensLayer = useRef<HTMLDivElement>(null);
  const lensRing = useRef<HTMLDivElement>(null);
  const readout = useRef<HTMLSpanElement>(null);
  const introDone = useIntroDone();

  // Blueprint lens — one rAF loop, clip-path + transforms only
  useEffect(() => {
    const section = root.current!;
    const box = arch.current!;
    const layer = lensLayer.current!;
    const ring = lensRing.current!;
    const label = readout.current!;
    const touch = isTouchDevice();

    let w = box.clientWidth;
    let h = box.clientHeight;
    let x = w * 0.5;
    let y = h * 0.55;
    let r = 0;
    let tx = x;
    let ty = y;
    let hovering = false;
    let inView = true;
    let raf = 0;
    let frame = 0;
    const radius = () => Math.min(Math.max(w * 0.3, 70), 150);

    const onResize = () => {
      w = box.clientWidth;
      h = box.clientHeight;
    };
    const onMove = (e: PointerEvent) => {
      const b = box.getBoundingClientRect();
      const lx = e.clientX - b.left;
      const ly = e.clientY - b.top;
      hovering = lx > -60 && lx < b.width + 60 && ly > -60 && ly < b.height + 60;
      if (hovering) {
        tx = lx;
        ty = ly;
      }
    };
    const onLeave = () => (hovering = false);

    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (!inView) return;
      if (!hovering) {
        // Idle drift through the doorway
        tx = w * (0.5 + 0.3 * Math.sin(t / 2600));
        ty = h * (0.58 + 0.22 * Math.sin(t / 1900 + 1.2));
      }
      const ease = hovering ? 0.16 : 0.05;
      x += (tx - x) * ease;
      y += (ty - y) * ease;
      r += (radius() - r) * 0.08;
      layer.style.clipPath = `circle(${r.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
      ring.style.transform = `translate3d(${(x - r).toFixed(1)}px, ${(y - r).toFixed(1)}px, 0)`;
      ring.style.width = ring.style.height = `${(r * 2).toFixed(1)}px`;
      if (++frame % 4 === 0) {
        label.textContent = `X ${String(Math.round((x / w) * 2400)).padStart(4, "0")} · Y ${String(Math.round((1 - y / h) * 3600)).padStart(4, "0")}`;
      }
    };

    const io = new IntersectionObserver(([e]) => (inView = e.isIntersecting));
    io.observe(section);
    window.addEventListener("resize", onResize);
    if (!touch) {
      section.addEventListener("pointermove", onMove);
      section.addEventListener("pointerleave", onLeave);
    }
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // Entrance + scroll-out
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      if (!introDone) {
        gsap.set("[data-arch-clip]", { clipPath: "inset(100% 0% 0% 0%)" });
        gsap.set("[data-arch-img]", { scale: 1.35 });
        gsap.set("[data-arch-line]", { clipPath: "inset(100% 0% 0% 0%)" });
        gsap.set("[data-hero-fade]", { autoAlpha: 0, y: 20 });
        gsap.set("[data-floor]", { scaleX: 0 });
        return;
      }
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.to("[data-floor]", { scaleX: 1, duration: 1.6, ease: "expo.inOut" }, 0)
        .to("[data-arch-clip]", { clipPath: "inset(0% 0% 0% 0%)", duration: 1.8, ease: "expo.inOut" }, 0.1)
        .to("[data-arch-img]", { scale: 1, duration: 2.4 }, 0.1)
        .to("[data-arch-line]", { clipPath: "inset(0% 0% 0% 0%)", duration: 1.8, ease: "expo.inOut", stagger: 0.12 }, 0.3)
        .to("[data-hero-fade]", { autoAlpha: 1, y: 0, duration: 1.3, stagger: 0.08 }, 0.7);

      // Scroll out: arch drifts slower than the copy, image pushes in
      gsap
        .timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } })
        .to("[data-arch-wrap]", { yPercent: 14, ease: "none" }, 0)
        .to("[data-arch-img]", { scale: 1.15, ease: "none" }, 0)
        .to("[data-hero-copy]", { yPercent: -22, autoAlpha: 0.2, ease: "none" }, 0);
    },
    { scope: root, dependencies: [introDone] }
  );

  return (
    <section
      ref={root}
      id="top"
      data-nav-light
      className="relative h-[100svh] min-h-[620px] w-full overflow-hidden bg-nude text-ink"
    >
      {/* ── Plaster wall ── */}
      {/* Daylight falling from the top-left, deepening toward the corners */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: [
            "radial-gradient(ellipse 60% 55% at 22% 18%, rgba(241,236,230,0.75), transparent 70%)",
            "radial-gradient(ellipse 45% 60% at 78% 55%, rgba(241,236,230,0.35), transparent 70%)",
            "linear-gradient(100deg, transparent 55%, rgba(12,13,13,0.06) 100%)",
            "radial-gradient(ellipse 120% 90% at 50% 40%, transparent 55%, rgba(80,52,38,0.22) 100%)",
          ].join(","),
        }}
      />
      {/* Window light — soft diagonal shafts across the wall */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-[10%] -top-[20%] h-[140%] w-[70%] opacity-50"
        style={{
          background:
            "repeating-linear-gradient(115deg, transparent 0 9%, rgba(255,250,244,0.22) 9% 13%, transparent 13% 22%)",
          maskImage: "linear-gradient(to bottom right, black 10%, transparent 70%)",
          WebkitMaskImage: "linear-gradient(to bottom right, black 10%, transparent 70%)",
          filter: "blur(18px)",
        }}
      />
      {/* Plaster texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.22] mix-blend-multiply"
        style={{ backgroundImage: `url("${PLASTER}")`, backgroundSize: "600px 600px" }}
      />

      {/* ── Floor ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[47svh] lg:h-[11svh]"
        style={{ background: "linear-gradient(to bottom, #b89b88, #c7ab98 40%, #cdb2a0)" }}
      />
      <div data-floor aria-hidden="true" className="absolute inset-x-0 bottom-[47svh] lg:bottom-[11svh] h-px origin-right bg-ink/25" />
      {/* Skirting shadow along the wall base */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-[47svh] lg:bottom-[11svh] h-10 bg-gradient-to-t from-ink/10 to-transparent" />

      {/* ── Arch doorway ── */}
      <div
        data-arch-wrap
        className="absolute bottom-[47svh] left-1/2 -translate-x-1/2 h-[37svh] aspect-[0.62] lg:left-auto lg:translate-x-0 lg:bottom-[11svh] lg:right-[8vw] lg:h-[74svh] will-change-transform"
      >
        {/* Shadow cast from the doorway onto the floor */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-full h-[12svh] lg:h-[11svh] w-[140%] -translate-x-1/2"
          style={{ background: "radial-gradient(ellipse 50% 100% at 50% 0%, rgba(12,13,13,0.35), transparent 70%)" }}
        />
        {/* Molding (architrave) — raised plaster, lit top-left, shadowed bottom-right */}
        <div
          data-arch-line
          aria-hidden="true"
          className="absolute -inset-x-3 -top-3 bottom-0 rounded-t-full border-[10px] border-b-0 border-nude-light lg:-inset-x-[14px] lg:-top-[14px] lg:border-[14px] lg:border-b-0"
          style={{
            boxShadow:
              "-6px -6px 14px rgba(255,250,244,0.55), 10px 14px 28px rgba(80,52,38,0.35), inset 6px 8px 14px rgba(80,52,38,0.25)",
          }}
        />
        {/* Drafting line */}
        <div data-arch-line aria-hidden="true" className="absolute -inset-x-9 -top-9 bottom-0 rounded-t-full border border-b-0 border-dashed border-ink/20 lg:-inset-x-14 lg:-top-14" />
        {/* Dimension line */}
        <div data-arch-line aria-hidden="true" className="absolute -left-16 lg:-left-24 top-0 bottom-0 hidden md:flex flex-col items-center text-ink/50">
          <span className="h-px w-3 bg-current" />
          <span className="flex-1 w-px bg-current opacity-60" />
          <span className="absolute top-1/2 -translate-y-1/2 -rotate-90 whitespace-nowrap bg-nude px-2 text-[10px] font-semibold tracking-[0.3em] text-ink/60">3600 MM</span>
          <span className="h-px w-3 bg-current" />
        </div>

        {/* Image window — the opening in the wall */}
        <div ref={arch} data-arch-clip className="absolute inset-0 overflow-hidden rounded-t-full bg-ink" data-cursor="hide">
          <img
            data-arch-img
            src={renderImg}
            alt="Arched marble corridor — finished render"
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-[58%_50%] will-change-transform"
          />
          <div ref={lensLayer} className="absolute inset-0" style={{ clipPath: "circle(0px at 50% 50%)" }}>
            <img
              data-arch-img
              src={wireImg}
              alt=""
              aria-hidden="true"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-[58%_50%] will-change-transform"
            />
          </div>
          {/* Wall thickness: inner shadow where the opening is cut */}
          <div className="pointer-events-none absolute inset-0 rounded-t-full shadow-[inset_14px_18px_30px_rgba(12,13,13,0.55),inset_-4px_0_12px_rgba(12,13,13,0.3)]" />
        </div>

        {/* Lens instrument */}
        <div ref={lensRing} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 will-change-transform">
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible animate-[spin-slow_30s_linear_infinite]">
            <circle cx="50" cy="50" r="50" fill="none" stroke="#E36858" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
            {TICKS.map((i) => (
              <line
                key={i}
                x1="50"
                y1="0"
                x2="50"
                y2={i % 6 === 0 ? 5 : 2.5}
                stroke="#F1ECE6"
                strokeOpacity={i % 6 === 0 ? 0.9 : 0.45}
                strokeWidth="0.6"
                vectorEffect="non-scaling-stroke"
                transform={`rotate(${i * 5} 50 50)`}
              />
            ))}
          </svg>
          <span className="absolute left-1/2 top-1/2 h-3 w-px -translate-x-1/2 -translate-y-1/2 bg-coral" />
          <span className="absolute left-1/2 top-1/2 h-px w-3 -translate-x-1/2 -translate-y-1/2 bg-coral" />
          <span className="absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink/85 px-2.5 py-1 text-[9px] tracking-[0.22em] text-bone backdrop-blur-sm">
            <span className="text-coral">BLUEPRINT</span> · <span ref={readout} className="tabular-nums">X 0000 · Y 0000</span>
          </span>
        </div>

        {/* Badge on the threshold */}
        <a
          href="#work"
          data-hero-fade
          data-magnetic="0.3"
          aria-label="Scroll to selected work"
          className="absolute -bottom-10 -left-12 lg:-left-16 hidden md:block"
        >
          <RotatingBadge text="Scroll · Explore · Scroll · Explore ·" className="h-28 w-28 rounded-full bg-ink text-bone shadow-[0_20px_40px_-12px_rgba(12,13,13,0.5)]">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-coral text-ink text-lg">↓</span>
          </RotatingBadge>
        </a>
      </div>

      {/* ── Copy ── */}
      <div data-hero-copy className="relative z-10 flex h-full flex-col container-x pt-24 lg:pt-32 pb-6 lg:pb-[3svh] pointer-events-none">
        <div data-hero-fade className="flex items-center gap-3 text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.28em] text-ink/70">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-coral opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-coral-dark" />
          </span>
          Available for projects — 2026
        </div>

        <div className="mt-auto">
          <p data-hero-fade className="eyebrow text-ink/60 mb-4 lg:mb-6">
            Interior Designer — {siteConfig.contact.location}
          </p>
          <SplitReveal
            as="h1"
            onIntro
            delay={0.35}
            stagger={0.07}
            className="font-display font-normal leading-[0.9] tracking-[-0.025em] text-ink text-[clamp(2.9rem,min(13.5vw,8.6svh),6rem)] lg:text-[clamp(4rem,min(8.4vw,14.5svh),10.5rem)] [&_.text-coral]:!text-coral-dark"
            lineClassName="[&:nth-child(2)]:pl-[0.5em] [&:nth-child(4)]:pl-[0.8em] lg:[&:nth-child(2)]:pl-[0.9em] lg:[&:nth-child(4)]:pl-[1.8em]"
            lines={["Transforming", "spaces into", "*timeless*", "experiences."]}
          />

          <div className="mt-7 lg:mt-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:gap-14 pointer-events-auto">
            <div data-hero-fade className="flex flex-wrap items-center gap-4">
              <a
                href="/vanshika-batra-cv.pdf"
                target="_blank"
                rel="noopener noreferrer"
                data-magnetic="0.25"
                className="group inline-flex items-center gap-3 rounded-full bg-ink text-bone pl-6 pr-2 py-2 text-[12px] font-semibold uppercase tracking-[0.18em] shadow-[0_14px_30px_-12px_rgba(12,13,13,0.6)] transition-colors duration-500 hover:bg-coral-dark"
              >
                <span className="roll">
                  <span>View resume</span>
                  <span aria-hidden="true">View resume</span>
                </span>
                <span className="grid h-9 w-9 place-items-center rounded-full bg-bone text-ink transition-transform duration-500 group-hover:rotate-45">↗</span>
              </a>
              <a href="#work" className="group inline-flex items-center gap-2 px-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-ink">
                <span className="roll">
                  <span>Selected work</span>
                  <span aria-hidden="true">Selected work</span>
                </span>
                <span className="transition-transform duration-500 group-hover:translate-y-1">↓</span>
              </a>
            </div>
            <p data-hero-fade className="hidden sm:block max-w-[21rem] text-sm leading-relaxed text-ink/70">
              Luxurious interiors that blend elegance, function and emotion — from first sketch to final styling.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
