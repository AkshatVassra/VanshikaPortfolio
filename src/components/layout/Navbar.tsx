import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { siteConfig } from "@/lib/data/site";
import { useIntroDone } from "@/lib/intro";

export const navLinks = [
  { id: "work", label: "Work" },
  { id: "services", label: "Services" },
  { id: "about", label: "About" },
  { id: "stack", label: "Toolkit" },
  { id: "contact", label: "Contact" },
];

function useSectionNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  return (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (pathname === "/") {
      const el = document.getElementById(id);
      if (!el) return;
      if (window.__lenis) window.__lenis.scrollTo(el, { duration: 1.8 });
      else el.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate(`/#${id}`);
    }
  };
}

function Roll({ children }: { children: string }) {
  return (
    <span className="roll">
      <span>{children}</span>
      <span aria-hidden="true" className="italic font-display normal-case tracking-normal text-[1.25em] -translate-y-[0.08em]">
        {children}
      </span>
    </span>
  );
}

export function Navbar() {
  const header = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const introDone = useIntroDone();
  const go = useSectionNav();
  const { pathname } = useLocation();

  // Entrance after the splash
  useGSAP(
    () => {
      if (!introDone) {
        gsap.set("[data-nav-item]", { yPercent: -120, autoAlpha: 0 });
        return;
      }
      gsap.to("[data-nav-item]", { yPercent: 0, autoAlpha: 1, duration: 1.2, ease: "expo.out", stagger: 0.06, delay: 0.5 });
    },
    { scope: header, dependencies: [introDone] }
  );

  // Hide on scroll down, show on scroll up
  useEffect(() => {
    let last = window.scrollY;
    let hidden = false;
    const onScroll = () => {
      const y = window.scrollY;
      const shouldHide = y > last && y > 200;
      if (shouldHide !== hidden && !open) {
        hidden = shouldHide;
        gsap.to(header.current, { yPercent: hidden ? -110 : 0, duration: 0.7, ease: "expo.out" });
      }
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);

  // Mobile/fullscreen menu
  useGSAP(
    () => {
      const el = menu.current!;
      if (open) {
        window.__lenis?.stop();
        gsap.set(el, { visibility: "visible" });
        gsap
          .timeline()
          .fromTo(el, { clipPath: "circle(0% at calc(100% - 44px) 40px)" }, { clipPath: "circle(150% at calc(100% - 44px) 40px)", duration: 1, ease: "expo.inOut" })
          .fromTo("[data-menu-link]", { yPercent: 110 }, { yPercent: 0, duration: 1, ease: "expo.out", stagger: 0.06 }, "-=0.45")
          .fromTo("[data-menu-fade]", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.05 }, "-=0.8");
      } else if (el.style.visibility === "visible") {
        window.__lenis?.start();
        gsap
          .timeline({ onComplete: () => gsap.set(el, { visibility: "hidden" }) })
          .to("[data-menu-link]", { yPercent: -110, duration: 0.5, ease: "expo.in", stagger: 0.03 })
          .to(el, { clipPath: "circle(0% at calc(100% - 44px) 40px)", duration: 0.8, ease: "expo.inOut" }, "-=0.25");
      }
    },
    { scope: menu, dependencies: [open] }
  );

  useEffect(() => setOpen(false), [pathname]);

  // Ink text over light sections, bone over dark ones
  const [light, setLight] = useState(false);
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-nav-light]"));
    const hits = new Set<Element>();
    setLight(false);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? hits.add(e.target) : hits.delete(e.target)));
        setLight(hits.size > 0);
      },
      { rootMargin: "0px 0px -93% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return (
    <>
      <div ref={header} className="fixed inset-x-0 top-0 z-[120] pointer-events-none">
        {/* Blended layer: stays legible over any background */}
        <nav className={`container-x flex items-center justify-between py-4 md:py-6 transition-colors duration-500 ${light && !open ? "text-ink" : "text-bone"}`}>
          <Link
            to="/"
            data-nav-item
            className="pointer-events-auto leading-none"
            onClick={(e) => {
              if (pathname === "/") {
                e.preventDefault();
                window.__lenis?.scrollTo(0, { duration: 1.8 });
              }
            }}
            aria-label="Vanshika Batra — home"
          >
            <span className="font-display italic text-[1.6rem] md:text-[1.9rem] tracking-tight">Vanshika</span>
            <span className="font-display text-[1.6rem] md:text-[1.9rem] tracking-tight"> Batra</span>
            <span className="block text-[9px] md:text-[10px] uppercase tracking-[0.32em] opacity-70 mt-1">Interior Design Studio</span>
          </Link>

          <ul className="hidden lg:flex items-center gap-9 pointer-events-auto">
            {navLinks.slice(0, 4).map((l, i) => (
              <li key={l.id} data-nav-item>
                <a href={`/#${l.id}`} onClick={go(l.id)} className="group flex items-baseline gap-1.5 text-[12px] uppercase tracking-[0.2em] font-semibold">
                  <span className="text-[9px] opacity-50">0{i + 1}</span>
                  <Roll>{l.label}</Roll>
                </a>
              </li>
            ))}
          </ul>
          {/* spacer that matches the buttons' width */}
          <span className="w-12 sm:w-40" />
        </nav>

        {/* Solid layer: coral CTA + menu toggle */}
        <div className="absolute inset-x-0 top-0">
          <div className="container-x flex items-center justify-end py-4 md:py-6">
            <div className="flex items-center gap-3 pointer-events-auto md:mt-1">
              <a
                data-nav-item
                data-magnetic="0.3"
                href="/#contact"
                onClick={go("contact")}
                className="group hidden sm:inline-flex items-center gap-2 rounded-full bg-coral text-ink pl-5 pr-2 py-2 text-[12px] font-semibold uppercase tracking-[0.16em] transition-colors duration-500 hover:bg-bone"
              >
                <Roll>Let's talk</Roll>
                <span className="grid h-7 w-7 place-items-center rounded-full bg-ink text-bone transition-transform duration-500 group-hover:rotate-45">↗</span>
              </a>
              <button
                data-nav-item
                data-magnetic="0.4"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-label={open ? "Close menu" : "Open menu"}
                className="lg:hidden relative h-12 w-12 rounded-full border border-bone/25 bg-ink/50 backdrop-blur-md grid place-items-center"
              >
                <span className={`absolute h-px w-5 bg-bone transition-transform duration-500 ${open ? "rotate-45" : "-translate-y-[4px]"}`} />
                <span className={`absolute h-px w-5 bg-bone transition-transform duration-500 ${open ? "-rotate-45" : "translate-y-[4px]"}`} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen menu */}
      <div
        ref={menu}
        className="fixed inset-0 z-[110] bg-ink text-bone flex flex-col justify-between pt-28 pb-8 px-6"
        style={{ visibility: "hidden" }}
      >
        <ul className="space-y-1">
          {navLinks.map((l, i) => (
            <li key={l.id} className="overflow-hidden">
              <a
                data-menu-link
                href={`/#${l.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  setOpen(false);
                  window.__lenis?.start();
                  setTimeout(() => go(l.id)(e), 350);
                }}
                className="flex items-baseline gap-4 font-display text-[clamp(3rem,15vw,6rem)] leading-[1.02] active:text-coral"
              >
                <span className="font-sans text-xs text-coral tracking-[0.2em]">0{i + 1}</span>
                <span className={i % 2 ? "italic" : ""}>{l.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="space-y-5">
          <div data-menu-fade className="text-sm text-sage space-y-1">
            <a href={`mailto:${siteConfig.contact.email}`} className="block text-bone">{siteConfig.contact.email}</a>
            <a href={`tel:${siteConfig.contact.phone.replace(/\s/g, "")}`} className="block">{siteConfig.contact.phone}</a>
            <p>{siteConfig.contact.location}</p>
          </div>
          <div data-menu-fade className="flex h-2 overflow-hidden rounded-full">
            <span className="flex-1 bg-sage" />
            <span className="flex-1 bg-nude" />
            <span className="flex-1 bg-coral" />
            <span className="flex-1 bg-bone/20" />
          </div>
        </div>
      </div>
    </>
  );
}
