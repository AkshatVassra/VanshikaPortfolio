import { siteConfig } from "@/lib/data/site";
import { Eyebrow, SplitReveal, FadeUp, ParallaxImage, RotatingBadge } from "@/components/motion";

export function AboutSection() {
  const { designer, contact } = siteConfig;

  return (
    <section id="about" className="relative bg-ink text-bone section-padding overflow-hidden">
      <div className="container-x !px-0">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          {/* Portrait */}
          <div className="relative lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <ParallaxImage
                src="/vanshika-personal.webp"
                alt="Portrait of Vanshika Batra"
                className="aspect-[4/5] w-full rounded-[2rem] rounded-t-[12rem] md:rounded-t-[16rem] bg-ink-3"
                imgClassName="object-[50%_25%]"
                amount={8}
              />
              <RotatingBadge
                text="Vanshika Batra · Interior Designer · "
                className="absolute -bottom-8 -right-2 md:-right-8 h-28 w-28 md:h-36 md:w-36 rounded-full bg-coral text-ink"
              >
                <span className="font-display italic text-3xl md:text-4xl">vb</span>
              </RotatingBadge>
            </div>
          </div>

          {/* Copy */}
          <div className="lg:col-span-6 lg:col-start-7">
            <Eyebrow index="04" className="mb-8 text-sage">About the designer</Eyebrow>
            <SplitReveal
              lines={["Hello, I'm", "*Vanshika* —"]}
              className="font-display leading-[0.95] tracking-[-0.02em] text-[clamp(3rem,7vw,7.5rem)]"
            />
            <FadeUp className="mt-8 space-y-6 text-[15px] md:text-base leading-relaxed text-bone/70 max-w-xl">
              <p>
                An interior designer based in <span className="text-bone">{contact.location}</span>, shaping homes and workplaces around
                the people who live and work in them.
              </p>
              <p>{designer.bio}</p>
            </FadeUp>

            {/* Experience */}
            <div className="mt-16">
              <p className="eyebrow text-sage mb-4">Experience</p>
              <FadeUp stagger={0.08} className="border-t border-bone/15">
                {designer.experience.map((e) => (
                  <div key={e.company} className="group relative flex items-center justify-between gap-6 border-b border-bone/15 py-6 overflow-hidden" data-cursor-hover>
                    <div className="absolute inset-0 origin-left scale-x-0 bg-bone/[0.04] transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-x-100" />
                    <div className="relative">
                      <p className="font-display text-3xl md:text-4xl leading-none transition-all duration-500 group-hover:italic group-hover:text-coral">{e.company}</p>
                      <p className="mt-2 text-sm text-bone/55">{e.role} · {e.location}</p>
                    </div>
                    <span className="relative shrink-0 rounded-full border border-bone/20 px-3 py-1.5 text-[11px] uppercase tracking-[0.18em] text-bone/70">
                      {e.duration}
                    </span>
                  </div>
                ))}
              </FadeUp>
            </div>

            {/* Certifications */}
            <div className="mt-14">
              <p className="eyebrow text-sage mb-4">Certifications</p>
              <FadeUp stagger={0.08} as="ul" className="space-y-3">
                {designer.certifications.map((c) => {
                  const [title, org] = c.split(" — ");
                  return (
                    <li key={c} className="flex gap-4 text-[15px]">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-coral" />
                      <span>
                        {title}
                        {org && <span className="block text-sm text-bone/50">{org}</span>}
                      </span>
                    </li>
                  );
                })}
              </FadeUp>
            </div>

            {/* Skills & languages */}
            <div className="mt-14 grid gap-10 sm:grid-cols-2">
              <div>
                <p className="eyebrow text-sage mb-4">Strengths</p>
                <FadeUp stagger={0.04} className="flex flex-wrap gap-2">
                  {designer.softSkills.map((s) => (
                    <span key={s} className="rounded-full border border-bone/15 px-3 py-1.5 text-xs text-bone/80 transition-colors duration-300 hover:border-coral hover:text-coral">
                      {s}
                    </span>
                  ))}
                </FadeUp>
              </div>
              <div>
                <p className="eyebrow text-sage mb-4">Languages</p>
                <FadeUp stagger={0.06} className="space-y-1">
                  {designer.languages.map((l, i) => (
                    <p key={l} className={`font-display text-3xl ${i % 2 ? "italic text-nude" : ""}`}>{l}</p>
                  ))}
                </FadeUp>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
