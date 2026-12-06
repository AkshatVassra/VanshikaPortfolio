import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrubWords, Eyebrow, FadeUp } from "@/components/motion";
import { siteConfig } from "@/lib/data/site";
import { projects } from "@/lib/data/projects";
import { prefersReducedMotion } from "@/lib/intro";

const pill = (src: string, w = "w-[2.4em]") => (
  <span className={`inline-block h-[0.82em] ${w} overflow-hidden rounded-full align-middle -translate-y-[0.06em]`}>
    <img src={src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
  </span>
);

const TEXT =
  "Design is not decoration — it is the art of shaping *emotion* through space, light and material. Every project begins with listening, evolves through *craft,* and endures through timeless choices.";

const stats = [
  { value: projects.length, label: "Featured projects", suffix: "" },
  { value: siteConfig.designer.software.length, label: "Tools mastered", suffix: "" },
  { value: siteConfig.designer.certifications.length, label: "Certifications", suffix: "" },
  { value: siteConfig.designer.experience.length, label: "Design studios", suffix: "" },
];

export function ManifestoSection() {
  const statsRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const nums = gsap.utils.toArray<HTMLElement>("[data-num]");
      nums.forEach((n) => {
        const end = Number(n.dataset.num);
        if (prefersReducedMotion()) return;
        const o = { v: 0 };
        gsap.to(o, {
          v: end,
          duration: 2,
          ease: "power3.out",
          scrollTrigger: { trigger: n, start: "top 90%", once: true },
          onUpdate: () => (n.textContent = String(Math.round(o.v)).padStart(2, "0")),
        });
      });
    },
    { scope: statsRef }
  );

  return (
    <section data-nav-light className="relative bg-nude text-ink section-padding overflow-hidden">
      <div className="container-x !px-0">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <Eyebrow index="01">Philosophy</Eyebrow>
          </div>
          <div className="lg:col-span-9">
            <ScrubWords
              text={TEXT}
              className="font-display text-[clamp(2rem,5.2vw,5.4rem)] leading-[1.04] tracking-[-0.015em]"
              inserts={{
                11: pill("/portfolio/master-bedroom-2.webp"),
                16: pill("/portfolio/md-office.webp", "w-[1.6em]"),
                24: pill("/portfolio/guest-bedroom.webp"),
              }}
            />
            <FadeUp className="mt-10 md:mt-14 flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
              <p className="max-w-md text-[15px] leading-relaxed text-ink/75">{siteConfig.designer.bio}</p>
              <span className="font-display italic text-2xl text-ink/80 whitespace-nowrap">— Vanshika Batra</span>
            </FadeUp>
          </div>
        </div>

        <div ref={statsRef} className="mt-20 md:mt-28 grid grid-cols-2 lg:grid-cols-4 border-t border-ink/15">
          {stats.map((s, i) => (
            <FadeUp
              key={s.label}
              delay={i * 0.08}
              className={`py-8 md:py-10 pr-4 ${i % 2 ? "pl-5 md:pl-8 border-l border-ink/15" : ""} ${i === 2 ? "lg:pl-8 lg:border-l border-t lg:border-t-0 border-ink/15" : ""} ${i === 3 ? "border-t lg:border-t-0" : ""}`}
            >
              <div className="font-display text-[clamp(3.5rem,8vw,7.5rem)] leading-none tracking-tight">
                <span data-num={s.value}>{String(s.value).padStart(2, "0")}</span>
                <span className="text-coral">+</span>
              </div>
              <p className="mt-3 eyebrow text-ink/60">{s.label}</p>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}
