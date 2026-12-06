import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { isIntroDone, onIntroDone, prefersReducedMotion } from "@/lib/intro";

gsap.registerPlugin(ScrollTrigger);
// Mobile address-bar show/hide shouldn't re-layout pinned sections
ScrollTrigger.config({ ignoreMobileResize: true });

const LenisContext = createContext<Lenis | null>(null);
export const useLenis = () => useContext(LenisContext);

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const { pathname, hash } = useLocation();
  const first = useRef(true);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const instance = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.4,
    });

    // One loop for everything: Lenis is ticked by GSAP's ticker so
    // ScrollTrigger and the scroll position never disagree by a frame.
    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    window.__lenis = instance;
    setLenis(instance);

    // Hold the page still while the splash screen plays
    if (!isIntroDone()) instance.stop();
    const offIntro = onIntroDone(() => instance.start());

    return () => {
      offIntro();
      gsap.ticker.remove(tick);
      instance.destroy();
      delete window.__lenis;
    };
  }, []);

  // Smooth in-page anchor links (/#about, #work …)
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented) return;
      const a = (e.target as HTMLElement).closest("a");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      const m = href.match(/^\/?#([\w-]+)$/);
      if (!m) return;
      if (window.location.pathname !== "/" && href.startsWith("/")) return;
      const el = document.getElementById(m[1]);
      if (!el) return;
      e.preventDefault();
      if (window.__lenis) window.__lenis.scrollTo(el, { duration: 1.6 });
      else el.scrollIntoView({ behavior: "smooth" });
      history.replaceState(null, "", `#${m[1]}`);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // Route change → reset scroll (or jump to hash). Same page + new hash → glide.
  const prevPath = useRef(pathname);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const samePage = prevPath.current === pathname;
    prevPath.current = pathname;
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target) {
      requestAnimationFrame(() => {
        if (window.__lenis) window.__lenis.scrollTo(target, samePage ? { duration: 1.8 } : { immediate: true });
        else target.scrollIntoView({ behavior: samePage ? "smooth" : "auto" });
      });
    } else if (!samePage) {
      window.__lenis?.scrollTo(0, { immediate: true });
      window.scrollTo(0, 0);
    }
    if (!samePage) requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [pathname, hash]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
