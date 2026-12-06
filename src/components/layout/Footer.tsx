import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { siteConfig } from "@/lib/data/site";
import { SplitReveal } from "@/components/motion";
import { prefersReducedMotion } from "@/lib/intro";
import { navLinks } from "./Navbar";

function DubaiClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Asia/Dubai" });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <span className="tabular-nums">{time}</span>;
}

export function Footer() {
  const root = useRef<HTMLElement>(null);
  const { contact } = siteConfig;

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        "[data-footer-inner]",
        { yPercent: -18 },
        { yPercent: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 20%", scrub: true } }
      );
      gsap.fromTo(
        "[data-wordmark] span",
        { yPercent: 100 },
        { yPercent: 0, duration: 1.4, ease: "expo.out", stagger: 0.04, scrollTrigger: { trigger: "[data-wordmark]", start: "top 98%", once: true } }
      );
    },
    { scope: root }
  );

  return (
    <footer ref={root} id="contact" data-nav-light className="relative overflow-hidden bg-coral text-ink">
      <div data-footer-inner className="container-x pt-24 md:pt-36 pb-6">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="eyebrow mb-6 flex items-center gap-3">
              <span>(07)</span>
              <span className="h-px w-10 bg-current opacity-40" />
              Get in touch
            </p>
            <SplitReveal
              lines={["Let's create", "something *timeless*"]}
              className="font-display leading-[0.92] tracking-[-0.025em] text-[clamp(3.2rem,9vw,10rem)] [&_.text-coral]:text-bone"
            />
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <Link
              to="/contact"
              data-magnetic="0.35"
              className="group relative grid h-44 w-44 md:h-56 md:w-56 place-items-center overflow-hidden rounded-full bg-ink text-bone"
            >
              <span className="absolute inset-0 origin-bottom scale-y-0 rounded-full bg-bone transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-y-100" />
              <span className="relative text-center text-[12px] font-semibold uppercase tracking-[0.22em] transition-colors duration-500 group-hover:text-ink">
                Start a<br />project
                <span className="mt-2 block text-2xl transition-transform duration-500 group-hover:rotate-45">↗</span>
              </span>
            </Link>
          </div>
        </div>

        <div className="mt-16 md:mt-24 grid gap-10 border-t border-ink/20 pt-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <p className="eyebrow text-ink/60 mb-3">Write to me</p>
            <a
              href={`mailto:${contact.email}`}
              className="group relative inline-block font-display text-[clamp(1.6rem,3.6vw,3.4rem)] leading-tight break-all"
            >
              {contact.email}
              <span className="absolute -bottom-1 left-0 h-[2px] w-full origin-right scale-x-0 bg-ink transition-transform duration-700 ease-[var(--ease-expo)] group-hover:origin-left group-hover:scale-x-100" />
            </a>
          </div>
          <div className="md:col-span-3 space-y-2 text-[15px]">
            <p className="eyebrow text-ink/60 mb-3">Contact</p>
            <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="block hover:italic">{contact.phone}</a>
            <a href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noopener noreferrer" className="block hover:italic">WhatsApp ↗</a>
            <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" className="block hover:italic">LinkedIn ↗</a>
          </div>
          <div className="md:col-span-3 space-y-2 text-[15px]">
            <p className="eyebrow text-ink/60 mb-3">Navigate</p>
            {navLinks.slice(0, 4).map((l) => (
              <Link key={l.id} to={`/#${l.id}`} className="group flex items-center gap-2">
                <span className="roll">
                  <span>{l.label}</span>
                  <span aria-hidden="true">{l.label}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Wordmark */}
        <div data-wordmark aria-hidden="true" className="mt-16 md:mt-20 flex justify-center overflow-hidden font-display leading-[0.82] tracking-[-0.04em] text-[25vw] select-none -mx-2">
          {"Vanshika".split("").map((c, i) => (
            <span key={i} className={`inline-block ${i === 0 ? "italic" : ""}`}>{c}</span>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-4 border-t border-ink/20 pt-6 text-[11px] uppercase tracking-[0.2em] md:flex-row md:items-center md:justify-between">
          <span>© {new Date().getFullYear()} Vanshika Batra Interior Design</span>
          <span className="flex items-center gap-2">
            {contact.location} · <DubaiClock /> GST
          </span>
          <span className="flex items-center gap-3">
            <span className="flex h-2 w-16 overflow-hidden rounded-full">
              <span className="flex-1 bg-sage" />
              <span className="flex-1 bg-nude" />
              <span className="flex-1 bg-bone" />
              <span className="flex-1 bg-ink" />
            </span>
            <button
              onClick={() => (window.__lenis ? window.__lenis.scrollTo(0, { duration: 2.2 }) : window.scrollTo({ top: 0, behavior: "smooth" }))}
              className="group inline-flex items-center gap-2 uppercase"
            >
              <span className="roll">
                <span>Back to top</span>
                <span aria-hidden="true">Back to top</span>
              </span>
              ↑
            </button>
          </span>
        </div>
      </div>
    </footer>
  );
}
