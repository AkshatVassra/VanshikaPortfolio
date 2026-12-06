import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { testimonials } from "@/lib/data/testimonials";
import { Eyebrow } from "@/components/motion";
import { prefersReducedMotion } from "@/lib/intro";

const DURATION = 8;

export function TestimonialsSection() {
  const root = useRef<HTMLElement>(null);
  const quote = useRef<HTMLQuoteElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [inView, setInView] = useState(false);
  const t = testimonials[i];
  const total = testimonials.length;

  const go = useCallback((dir: number) => setI((n) => (n + dir + total) % total), [total]);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);

  // Word reveal on every change
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        "[data-qw]",
        { yPercent: 110, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 1, ease: "expo.out", stagger: 0.018 }
      );
      gsap.fromTo("[data-author]", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "expo.out", delay: 0.2 });
    },
    { scope: root, dependencies: [i] }
  );

  // Autoplay progress
  useEffect(() => {
    if (!inView) return;
    const tw = gsap.fromTo(bar.current, { scaleX: 0 }, { scaleX: 1, duration: DURATION, ease: "none", onComplete: () => go(1) });
    return () => {
      tw.kill();
    };
  }, [i, inView, go]);

  // Swipe
  useEffect(() => {
    const el = quote.current!;
    let x0: number | null = null;
    const down = (e: PointerEvent) => (x0 = e.clientX);
    const up = (e: PointerEvent) => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      x0 = null;
    };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, [go]);

  return (
    <section ref={root} id="testimonials" className="relative bg-ink-2 text-bone section-padding overflow-hidden">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-[0.2em] right-[2vw] font-display italic leading-none text-coral/15 text-[clamp(18rem,40vw,40rem)] select-none"
      >
        &rdquo;
      </span>

      <div className="container-x !px-0 relative">
        <div className="flex items-center justify-between mb-12 md:mb-16">
          <Eyebrow index="06" className="text-sage">Kind words</Eyebrow>
          <p className="font-display text-2xl md:text-3xl tabular-nums">
            <span className="text-coral">{String(i + 1).padStart(2, "0")}</span>
            <span className="text-bone/40"> / {String(total).padStart(2, "0")}</span>
          </p>
        </div>

        <blockquote
          ref={quote}
          key={t.id}
          data-cursor="drag"
          data-cursor-label="Drag"
          className="min-h-[9em] md:min-h-[6.5em] font-display text-[clamp(1.9rem,4.4vw,4.6rem)] leading-[1.08] tracking-[-0.01em] select-none touch-pan-y"
        >
          {t.quote.split(" ").map((w, k) => (
            <span key={k} className="inline-block overflow-hidden align-top pb-[0.1em] -mb-[0.1em]">
              <span data-qw className="inline-block">
                {w}&nbsp;
              </span>
            </span>
          ))}
        </blockquote>

        <div className="mt-12 md:mt-16 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div data-author className="flex items-center gap-4">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-nude font-display text-2xl text-ink">
              {t.name.charAt(0)}
            </span>
            <div>
              <p className="text-lg font-medium">{t.name}</p>
              <p className="text-sm text-bone/55">
                {t.role} · {t.company}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <div className="h-px w-32 md:w-48 bg-bone/15">
              <div ref={bar} className="h-px origin-left scale-x-0 bg-coral" />
            </div>
            {[-1, 1].map((d) => (
              <button
                key={d}
                onClick={() => go(d)}
                data-magnetic="0.4"
                aria-label={d < 0 ? "Previous testimonial" : "Next testimonial"}
                className="grid h-14 w-14 place-items-center rounded-full border border-bone/25 text-lg transition-colors duration-500 hover:border-coral hover:bg-coral hover:text-ink"
              >
                {d < 0 ? "←" : "→"}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
