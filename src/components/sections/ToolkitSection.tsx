import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Eyebrow, SplitReveal, FadeUp } from "@/components/motion";
import { isTouchDevice } from "@/lib/intro";

const TechStack = lazy(() => import("./TechStack").then((m) => ({ default: m.TechStack })));

const tools = [
  { name: "AutoCAD", file: "AutoCAD.png", use: "Drafting" },
  { name: "Revit", file: "Revit.png", use: "BIM" },
  { name: "SketchUp", file: "SketchUp.png", use: "Modelling" },
  { name: "3ds Max", file: "3dsMax.png", use: "Modelling" },
  { name: "V-Ray", file: "VRay.png", use: "Rendering" },
  { name: "Enscape", file: "Enscape.png", use: "Real-time" },
  { name: "Lumion", file: "Lumion.png", use: "Visualisation" },
  { name: "Photoshop", file: "Ps.png", use: "Post-production" },
];

class Boundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function LogoGrid() {
  return (
    <FadeUp stagger={0.05} className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-ink/15 rounded-2xl overflow-hidden">
      {tools.map((t) => (
        <div key={t.name} className="group flex flex-col items-center gap-3 bg-nude px-4 py-7 transition-colors duration-500 hover:bg-bone">
          <img
            src={`/Logos/${t.file}`}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-14 w-14 rounded-2xl object-contain shadow-[0_10px_30px_-10px_rgba(12,13,13,0.4)] transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-[-6deg]"
          />
          <div className="text-center">
            <p className="font-display text-2xl leading-none">{t.name}</p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-ink/55">{t.use}</p>
          </div>
        </div>
      ))}
    </FadeUp>
  );
}

export function ToolkitSection() {
  const stage = useRef<HTMLDivElement>(null);
  const [use3D, setUse3D] = useState(false);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setUse3D(!isTouchDevice() && window.innerWidth >= 1024);
  }, []);

  useEffect(() => {
    if (!use3D || !stage.current) return;
    const el = stage.current;
    // Load early, render only while visible
    const preload = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "100% 0px" });
    const vis = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    preload.observe(el);
    vis.observe(el);
    return () => {
      preload.disconnect();
      vis.disconnect();
    };
  }, [use3D]);

  return (
    <section id="stack" data-nav-light className="relative bg-nude text-ink overflow-hidden">
      <div className="section-padding !pb-10 container-x !px-5 md:!px-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow index="05" className="mb-6">Toolkit</Eyebrow>
            <SplitReveal
              lines={["The tools behind", "the *craft*"]}
              className="font-display leading-[0.95] tracking-[-0.02em] text-[clamp(3rem,7.5vw,8rem)]"
            />
          </div>
          <FadeUp className="lg:col-span-4 lg:col-start-9">
            <p className="text-[15px] leading-relaxed text-ink/70">
              Drafting, modelling, rendering and post — every idea is tested in software long before it's built on site.
              {use3D && <span className="mt-3 block eyebrow text-coral">Move · click the spheres</span>}
            </p>
          </FadeUp>
        </div>
      </div>

      {use3D ? (
        <div ref={stage} className="relative h-[85vh] min-h-[560px]" data-cursor="play" data-cursor-label="Play">
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <span className="font-display italic text-[22vw] leading-none text-ink/[0.06] select-none">toolkit</span>
          </div>
          {near && (
            <Boundary fallback={<div className="container-x"><LogoGrid /></div>}>
              <Suspense fallback={null}>
                <TechStack isActive={visible} />
              </Suspense>
            </Boundary>
          )}
        </div>
      ) : (
        <div ref={stage} className="container-x !px-5 md:!px-12 pb-24">
          <LogoGrid />
        </div>
      )}
    </section>
  );
}
