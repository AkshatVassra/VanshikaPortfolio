import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { projects } from "@/lib/data/projects";
import { prefersReducedMotion } from "@/lib/intro";

gsap.registerPlugin(ScrollTrigger);

const pad = (n: number) => String(n).padStart(2, "0");
const N = projects.length;
const TURN = (Math.PI * 2) / 5; // 72° of twist between projects
const PERSPECTIVE = 1300;

/**
 * DNA gallery: projects ride one strand of a rotating double helix.
 * Scroll climbs the helix; the front-most card is the active project.
 * Strands + rungs are drawn on two canvases (behind / in front of the
 * back half of the cards) so depth reads correctly.
 */
export function WorkSection() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const backCanvas = useRef<HTMLCanvasElement>(null);
  const frontCanvas = useRef<HTMLCanvasElement>(null);
  const cards = useRef<(HTMLAnchorElement | null)[]>([]);
  const st = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);

  // Layout effect (useGSAP) so the pin exists before later sections measure
  useGSAP(() => {
    const el = stage.current!;
    const back = backCanvas.current!;
    const front = frontCanvas.current!;
    const bctx = back.getContext("2d")!;
    const fctx = front.getContext("2d")!;
    const reduced = prefersReducedMotion();

    let W = 0;
    let H = 0;
    let dpr = 1;
    let mobile = false;
    let target = 0;
    let current = 0;
    let dirty = true;
    let activeIdx = 0;
    let inView = false;

    const resize = () => {
      W = el.clientWidth;
      H = el.clientHeight;
      mobile = W < 1024;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      [back, front].forEach((c) => {
        c.width = W * dpr;
        c.height = H * dpr;
      });
      dirty = true;
    };
    resize();

    const geometry = () => ({
      R: mobile ? Math.min(W * 0.2, 110) : Math.min(W * 0.15, 290),
      Rs: mobile ? W * 0.42 : Math.min(W * 0.2, 400),
      spacing: mobile ? H * 0.34 : H * 0.4,
      cy: mobile ? H * 0.4 : H * 0.5,
      cx: mobile ? W * 0.5 : W * 0.54,
    });

    const project = (x: number, y: number, z: number, cx: number, cy: number) => {
      const s = PERSPECTIVE / (PERSPECTIVE - z);
      return { x: cx + x * s, y: cy + y * s, s };
    };

    const render = (p: number) => {
      const { R, Rs, spacing, cy, cx } = geometry();

      // Cards
      cards.current.forEach((card, i) => {
        if (!card) return;
        const t = i - p;
        const th = t * TURN;
        const x = R * Math.sin(th);
        const z = R * Math.cos(th);
        const y = t * spacing;
        const depth = (z / R + 1) / 2; // 0 back → 1 front
        const fade = Math.max(0, Math.min(1, 1 - (Math.abs(t) - 1.6) / 1));
        card.style.transform = `translate3d(${(cx - W / 2).toFixed(1)}px, ${(cy - H / 2).toFixed(1)}px, 0) perspective(${PERSPECTIVE}px) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${(-Math.sin(th) * 24).toFixed(2)}deg)`;
        card.style.opacity = (fade * (0.25 + 0.75 * depth)).toFixed(3);
        card.style.zIndex = String(10 + Math.round(depth * 100));
        card.style.pointerEvents = fade > 0.5 && depth > 0.6 ? "auto" : "none";
        card.style.setProperty("--shade", (1 - depth).toFixed(3));
      });

      // Strands
      [bctx, fctx].forEach((c) => {
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.clearRect(0, 0, W, H);
      });

      // Strands twist ~3× faster than the cards climb and wrap around them
      const TWIST = TURN * 3;
      const step = 0.03;
      const span = 3.2;
      const n0 = Math.ceil((p - span) / step);
      const n1 = Math.floor((p + span) / step);
      type Pt = { x: number; y: number; s: number; d: number; f: number; front: boolean };
      const A: (Pt & { n: number })[] = [];
      const B: Pt[] = [];
      for (let n = n0; n <= n1; n++) {
        const u = n * step - p;
        const th = u * TWIST + p * 0.6;
        const y = u * spacing;
        const f = Math.max(0, 1 - Math.max(0, Math.abs(u) - 1.5) / 1.3);
        const sx = Rs * Math.sin(th);
        const zA = Rs * Math.cos(th);
        const pa = project(sx, y, zA * 0.7, cx, cy);
        const pb = project(-sx, y, -zA * 0.7, cx, cy);
        const dA = (zA / Rs + 1) / 2;
        A.push({ ...pa, d: dA, f, front: zA > 0, n });
        B.push({ ...pb, d: 1 - dA, f, front: zA < 0 });
      }

      // Rungs (base pairs) — two-tone, split at the midpoint
      A.forEach((a, i) => {
        if (a.n % 5 !== 0 || a.f <= 0) return;
        const b = B[i];
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const ga = a.front ? fctx : bctx;
        const gb = b.front ? fctx : bctx;
        ga.lineWidth = 1 + a.d * 1.2;
        ga.strokeStyle = `rgba(227,104,88,${(a.f * (0.18 + 0.4 * a.d)).toFixed(3)})`;
        ga.beginPath(); ga.moveTo(a.x, a.y); ga.lineTo(mx, my); ga.stroke();
        gb.lineWidth = 1 + b.d * 1.2;
        gb.strokeStyle = `rgba(183,185,168,${(b.f * (0.18 + 0.4 * b.d)).toFixed(3)})`;
        gb.beginPath(); gb.moveTo(mx, my); gb.lineTo(b.x, b.y); gb.stroke();
      });

      // Backbones — continuous strokes, thicker and brighter toward the viewer
      const strand = (pts: Pt[], rgb: string, max: number) => {
        for (let i = 1; i < pts.length; i++) {
          const p0 = pts[i - 1];
          const p1 = pts[i];
          const f = Math.min(p0.f, p1.f);
          if (f <= 0) continue;
          const d = (p0.d + p1.d) / 2;
          const g = p0.front && p1.front ? fctx : bctx;
          g.lineCap = "round";
          g.lineWidth = (0.8 + max * d * d) * p1.s;
          g.strokeStyle = `rgba(${rgb},${(f * (0.15 + 0.85 * d)).toFixed(3)})`;
          g.beginPath();
          g.moveTo(p0.x, p0.y);
          g.lineTo(p1.x, p1.y);
          g.stroke();
        }
      };
      strand(B, "183,185,168", 3.2);
      strand(A, "227,104,88", 4);

      // Nodes where rungs meet the backbone
      A.forEach((a, i) => {
        if (a.n % 5 !== 0 || a.f <= 0) return;
        [[a, "227,104,88"], [B[i], "183,185,168"]].forEach(([pt, rgb]) => {
          const q = pt as Pt;
          const g = q.front ? fctx : bctx;
          g.fillStyle = `rgba(${rgb},${(q.f * (0.3 + 0.7 * q.d)).toFixed(3)})`;
          g.beginPath();
          g.arc(q.x, q.y, (1.5 + 3.5 * q.d * q.d) * q.s, 0, Math.PI * 2);
          g.fill();
        });
      });

      const idx = Math.max(0, Math.min(N - 1, Math.round(p)));
      if (idx !== activeIdx) {
        activeIdx = idx;
        setActive(idx);
      }
    };

    // Pin + scroll-scrubbed progress (in "project units")
    const trigger = ScrollTrigger.create({
      trigger: el,
      pin: true,
      start: "top top",
      end: () => `+=${(N - 1) * window.innerHeight * 0.8}`,
      invalidateOnRefresh: true,
      anticipatePin: 1,
      onUpdate: (self) => {
        target = self.progress * (N - 1);
        if (reduced) current = target;
        dirty = true;
      },
      onToggle: (self) => (inView = self.isActive),
    });
    st.current = trigger;

    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      dirty = true;
    });
    io.observe(el);

    const tick = () => {
      if (!inView && !dirty) return;
      const diff = target - current;
      if (Math.abs(diff) > 0.0005) {
        current += diff * 0.1;
        dirty = true;
      } else if (current !== target) {
        current = target;
        dirty = true;
      }
      if (dirty) {
        dirty = false;
        render(current);
      }
    };
    gsap.ticker.add(tick);
    render(0);

    const ro = new ResizeObserver(() => {
      resize();
      render(current);
    });
    ro.observe(el);

    return () => {
      gsap.ticker.remove(tick);
      trigger.kill();
      io.disconnect();
      ro.disconnect();
    };
  }, { scope: root });

  // Active project copy transitions
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo("[data-active-word]", { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: "expo.out", stagger: 0.03 });
      gsap.fromTo("[data-active-fade]", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: "expo.out", stagger: 0.05 });
    },
    { scope: root, dependencies: [active] }
  );

  const jumpTo = (i: number) => {
    const t = st.current;
    if (!t) return;
    const y = t.start + (i / (N - 1)) * (t.end - t.start) + 2;
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.4 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  const p = projects[active];

  return (
    <section ref={root} id="work" className="relative bg-ink text-bone">
      <div ref={stage} className="relative h-[100svh] w-full overflow-hidden">
        {/* Ambient */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[40%] lg:top-1/2 h-[80vmin] w-[80vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(227,104,88,0.13), transparent 65%)" }}
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 lg:left-[54%] w-px bg-gradient-to-b from-transparent via-bone/10 to-transparent" />

        <canvas ref={backCanvas} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" style={{ zIndex: 1 }} />

        {/* Cards */}
        {projects.map((proj, i) => (
          <Link
            key={proj.id}
            ref={(el) => {
              cards.current[i] = el;
            }}
            to={`/projects/${proj.slug}`}
            data-cursor="view"
            aria-label={`${proj.title} — view project`}
            className="group absolute left-1/2 top-1/2 block w-[58vw] max-w-[260px] -ml-[min(29vw,130px)] -mt-[min(36.25vw,162.5px)] aspect-[4/5] lg:w-[19vw] lg:max-w-[340px] lg:-ml-[min(9.5vw,170px)] lg:-mt-[min(11.875vw,212.5px)] will-change-transform"
            style={{ opacity: 0 }}
          >
            <div className="relative h-full w-full overflow-hidden rounded-[1.4rem] bg-ink-3 ring-1 ring-bone/10 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)]">
              <img
                src={proj.image}
                alt=""
                loading={i < 3 ? "eager" : "lazy"}
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-expo)] group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-ink" style={{ opacity: "calc(var(--shade, 0) * 0.7)" }} />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-ink/85 to-transparent px-4 pb-3 pt-10 text-[10px] uppercase tracking-[0.22em]">
                <span><span className="text-coral">{pad(i + 1)}</span> · {proj.category}</span>
                <span className="text-bone/60">{proj.year}</span>
              </div>
              <div className="absolute inset-0 rounded-[1.4rem] ring-0 ring-coral transition-all duration-500 group-hover:ring-2" />
            </div>
          </Link>
        ))}

        <canvas ref={frontCanvas} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" style={{ zIndex: 60 }} />

        {/* ── Left: heading + active project ── */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[120] container-x pt-24 lg:pt-32">
          <p className="eyebrow text-sage inline-flex items-center gap-3 rounded-full bg-ink/85 px-3 py-1.5 backdrop-blur-sm lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
            <span className="text-coral">(02)</span>
            <span className="h-px w-10 bg-current opacity-40" />
            Selected work
          </p>
          <h2 className="hidden lg:block mt-5 font-display text-[clamp(3rem,5vw,6rem)] leading-[0.92] tracking-[-0.02em]">
            The design <br />
            <span className="italic text-coral">DNA</span>
          </h2>
        </div>

        <div className="absolute inset-x-0 bottom-0 z-[120] container-x pb-8 lg:pb-12 lg:inset-x-auto lg:left-0 lg:max-w-[34vw]">
          <div className="pointer-events-auto bg-gradient-to-t from-ink via-ink/80 to-transparent -mx-5 px-5 pt-10 lg:bg-none lg:mx-0 lg:px-0 lg:pt-0">
            <div className="flex items-baseline gap-3 overflow-hidden">
              <span
                className="font-display text-[clamp(3.2rem,6vw,6.5rem)] leading-none tabular-nums"
                style={{ color: "transparent", WebkitTextStroke: "1px rgba(241,236,230,0.8)" }}
              >{pad(active + 1)}</span>
              <span data-active-fade className="eyebrow text-sage">/ {pad(N)} — {p.category}</span>
            </div>
            <h3 key={p.id} className="mt-2 font-display text-[clamp(1.9rem,3.2vw,3.4rem)] leading-[1] tracking-tight">
              {p.title.split(" ").map((w, k) => (
                <span key={k} className="inline-block overflow-hidden align-top pb-[0.1em] -mb-[0.1em]">
                  <span data-active-word className="inline-block">{w}&nbsp;</span>
                </span>
              ))}
            </h3>
            <p data-active-fade className="mt-2 text-sm text-bone/60 max-w-sm">
              {p.subtitle} · {p.location}
            </p>
            <Link
              data-active-fade
              to={`/projects/${p.slug}`}
              data-magnetic="0.25"
              className="group mt-5 inline-flex items-center gap-3 rounded-full bg-coral text-ink pl-5 pr-1.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors duration-500 hover:bg-bone"
            >
              <span className="roll">
                <span>View project</span>
                <span aria-hidden="true">View project</span>
              </span>
              <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-bone transition-transform duration-500 group-hover:rotate-45">↗</span>
            </Link>
          </div>
        </div>

        {/* ── Right: index ── */}
        <nav aria-label="Projects" className="absolute right-0 top-1/2 z-[120] hidden -translate-y-1/2 container-x !w-auto lg:block">
          <ul className="space-y-1.5 text-right">
            {projects.map((proj, i) => (
              <li key={proj.id}>
                <button
                  onClick={() => jumpTo(i)}
                  className={`group inline-flex items-center gap-3 py-1 text-[11px] uppercase tracking-[0.2em] transition-colors duration-500 ${i === active ? "text-bone" : "text-bone/35 hover:text-bone/80"}`}
                >
                  <span className="max-w-[14rem] truncate">{proj.title.replace(/ Design.*$/, "").replace(/ The All.*$/, "")}</span>
                  <span className={`h-px transition-all duration-700 ease-[var(--ease-expo)] ${i === active ? "w-12 bg-coral" : "w-4 bg-current"}`} />
                  <span className={i === active ? "text-coral" : ""}>{pad(i + 1)}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Scroll hint */}
        <div className="pointer-events-none absolute bottom-10 right-5 z-[120] hidden lg:flex lg:right-[max(2.5rem,4vw)] items-center gap-3 eyebrow text-bone/40">
          Scroll to climb
          <span className="relative h-10 w-px overflow-hidden bg-bone/15">
            <span className="absolute inset-0 bg-coral animate-[scroll-line_2s_var(--ease-inout)_infinite]" />
          </span>
        </div>
      </div>
    </section>
  );
}
