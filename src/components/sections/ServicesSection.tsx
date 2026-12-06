import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { services } from "@/lib/data/services";
import { Eyebrow, SplitReveal, FadeUp } from "@/components/motion";
import { isTouchDevice } from "@/lib/intro";

const serviceImages: Record<string, string> = {
  "interior-design": "/portfolio/master-bedroom-1.webp",
  "architecture-planning": "/portfolio/modern-villa.webp",
  "space-planning": "/ProjectBonsai/thumb.webp",
  renovation: "/portfolio/guest-bedroom.webp",
  "furniture-design": "/portfolio/master-bedroom-2.webp",
  "lighting-design": "/portfolio/kids-bedroom.webp",
  "commercial-design": "/portfolio/md-office.webp",
};

export function ServicesSection() {
  const list = useRef<HTMLDivElement>(null);
  const follower = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null>(0);

  // Floating preview that trails the cursor and tilts with its velocity
  useEffect(() => {
    if (isTouchDevice()) return;
    const el = follower.current!;
    const area = list.current!;
    gsap.set(el, { xPercent: -50, yPercent: -50, scale: 0, autoAlpha: 0 });
    const xTo = gsap.quickTo(el, "x", { duration: 0.7, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.7, ease: "power3" });
    const rTo = gsap.quickTo(el, "rotate", { duration: 0.9, ease: "power3" });
    let lastX = 0;
    const onMove = (e: PointerEvent) => {
      const b = area.getBoundingClientRect();
      xTo(e.clientX - b.left);
      yTo(e.clientY - b.top);
      rTo(gsap.utils.clamp(-14, 14, (e.clientX - lastX) * 0.6));
      lastX = e.clientX;
    };
    area.addEventListener("pointermove", onMove);
    return () => area.removeEventListener("pointermove", onMove);
  }, []);

  useEffect(() => {
    if (isTouchDevice()) return;
    gsap.to(follower.current, {
      scale: active === null ? 0 : 1,
      autoAlpha: active === null ? 0 : 1,
      duration: 0.6,
      ease: "expo.out",
    });
  }, [active]);

  return (
    <section id="services" data-nav-light className="relative bg-sage text-ink section-padding overflow-hidden">
      <div className="container-x !px-0">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end mb-14 md:mb-20">
          <div className="lg:col-span-7">
            <Eyebrow index="03" className="mb-6">Services</Eyebrow>
            <SplitReveal
              lines={["What I bring", "to the *table*"]}
              className="font-display leading-[0.95] tracking-[-0.02em] text-[clamp(3rem,7.5vw,8rem)]"
            />
          </div>
          <FadeUp className="lg:col-span-4 lg:col-start-9">
            <p className="text-[15px] leading-relaxed text-ink/70">
              From the first conversation to the final cushion — a complete, considered service shaped around how you want to live and work.
            </p>
          </FadeUp>
        </div>

        <div ref={list} className="relative border-t border-ink/20" onPointerLeave={() => setActive(null)}>
          {services.map((s, i) => {
            const isOpen = open === i;
            return (
              <div
                key={s.id}
                className="group relative border-b border-ink/20"
                onPointerEnter={() => setActive(i)}
                data-cursor-hover
              >
                {/* Ink flood on hover */}
                <div className="pointer-events-none absolute inset-0 origin-bottom scale-y-0 bg-ink transition-transform duration-700 ease-[var(--ease-expo)] [@media(hover:hover)]:group-hover:scale-y-100" />

                <button
                  className="relative z-10 flex w-full items-center gap-4 md:gap-10 py-6 md:py-9 text-left transition-colors duration-500 [@media(hover:hover)]:group-hover:text-bone"
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                >
                  <span className="w-8 md:w-16 shrink-0 text-[11px] md:text-xs font-semibold tracking-[0.2em] text-ink/50 transition-colors duration-500 [@media(hover:hover)]:group-hover:text-coral">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1 font-display text-[clamp(1.9rem,5vw,4.8rem)] leading-none tracking-tight transition-transform duration-700 ease-[var(--ease-expo)] [@media(hover:hover)]:group-hover:translate-x-4 [@media(hover:hover)]:group-hover:italic">
                    {s.title}
                  </span>
                  <span className="hidden lg:block max-w-xs text-sm leading-relaxed text-ink/60 transition-colors duration-500 group-hover:text-bone/70">
                    {s.description}
                  </span>
                  <span
                    className={`grid h-10 w-10 md:h-12 md:w-12 shrink-0 place-items-center rounded-full border border-current/30 text-lg transition-transform duration-500 lg:hidden ${isOpen ? "rotate-45 bg-ink text-bone" : ""}`}
                  >
                    +
                  </span>
                  <span className="hidden lg:grid h-12 w-12 shrink-0 place-items-center rounded-full bg-coral text-ink opacity-0 scale-50 transition-all duration-500 group-hover:opacity-100 group-hover:scale-100">
                    ↗
                  </span>
                </button>

                {/* Mobile accordion body */}
                <div
                  className="relative z-10 grid transition-[grid-template-rows] duration-700 ease-[var(--ease-expo)] lg:hidden"
                  style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
                >
                  <div className="overflow-hidden">
                    <div className="pb-8 pl-12 md:pl-[6.5rem] pr-2 space-y-5">
                      <img
                        src={serviceImages[s.id]}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="aspect-[16/10] w-full rounded-xl object-cover"
                      />
                      <p className="text-[15px] leading-relaxed text-ink/75">{s.description}</p>
                      <ul className="flex flex-wrap gap-2">
                        {s.features.map((f) => (
                          <li key={f} className="rounded-full border border-ink/25 px-3 py-1.5 text-xs">{f}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Cursor-trailing preview (desktop) */}
          <div
            ref={follower}
            className="pointer-events-none absolute left-0 top-0 z-20 hidden h-[300px] w-[240px] overflow-hidden rounded-2xl shadow-2xl lg:block"
            aria-hidden="true"
          >
            {services.map((s, i) => (
              <img
                key={s.id}
                src={serviceImages[s.id]}
                alt=""
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition-[clip-path,transform] duration-700 ease-[var(--ease-expo)]"
                style={{
                  clipPath: active === i ? "inset(0 0 0 0)" : "inset(100% 0 0 0)",
                  transform: active === i ? "scale(1)" : "scale(1.2)",
                }}
              />
            ))}
            {active !== null && (
              <div className="absolute inset-x-0 bottom-0 p-4 flex flex-wrap gap-1.5">
                {services[active].features.slice(0, 3).map((f) => (
                  <span key={f} className="rounded-full bg-ink/70 backdrop-blur px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-bone">
                    {f}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
