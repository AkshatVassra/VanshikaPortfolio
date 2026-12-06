import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { isTouchDevice, prefersReducedMotion } from "@/lib/intro";

/**
 * Cursor states (set on any element, read via delegation):
 *  - a, button, [data-cursor-hover]          → ring grows
 *  - [data-cursor="view"|"drag"|"open"|…]    → coral disc with that label
 *  - [data-cursor-label="View"]              → same, legacy attribute
 *  - [data-cursor="hide"]                    → ring hides (dot stays)
 *  - [data-magnetic]                         → element is pulled toward the cursor
 */
export function CustomCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (isTouchDevice()) return;
    const d = dot.current!;
    const r = ring.current!;
    const l = label.current!;
    document.documentElement.classList.add("has-custom-cursor");

    gsap.set([d, r], { xPercent: -50, yPercent: -50, x: -100, y: -100 });
    const reduced = prefersReducedMotion();
    const dx = gsap.quickTo(d, "x", { duration: 0.08, ease: "power3" });
    const dy = gsap.quickTo(d, "y", { duration: 0.08, ease: "power3" });
    const rx = gsap.quickTo(r, "x", { duration: reduced ? 0.01 : 0.5, ease: "power3" });
    const ry = gsap.quickTo(r, "y", { duration: reduced ? 0.01 : 0.5, ease: "power3" });

    let magnet: HTMLElement | null = null;
    let state = "";
    let visible = false;

    const setState = (next: string, text = "") => {
      if (next === state && l.textContent === text) return;
      state = next;
      l.textContent = text;
      r.dataset.state = next;
      d.dataset.state = next;
    };

    const onMove = (e: PointerEvent) => {
      if (!visible) {
        visible = true;
        gsap.set([d, r], { x: e.clientX, y: e.clientY });
        gsap.to([d, r], { autoAlpha: 1, duration: 0.3 });
      }
      dx(e.clientX);
      dy(e.clientY);

      if (magnet) {
        const b = magnet.getBoundingClientRect();
        const cx = b.left + b.width / 2;
        const cy = b.top + b.height / 2;
        const strength = Number(magnet.dataset.magnetic) || 0.35;
        gsap.to(magnet, {
          x: (e.clientX - cx) * strength,
          y: (e.clientY - cy) * strength,
          duration: 0.6,
          ease: "power3.out",
        });
        // Ring snaps toward the magnetic element's centre
        rx(cx + (e.clientX - cx) * 0.2);
        ry(cy + (e.clientY - cy) * 0.2);
      } else {
        rx(e.clientX);
        ry(e.clientY);
      }
    };

    const onOver = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      const labelled = t.closest<HTMLElement>("[data-cursor],[data-cursor-label]");
      const interactive = t.closest<HTMLElement>("a,button,[data-cursor-hover],input,textarea,select,label");
      const mag = t.closest<HTMLElement>("[data-magnetic]");

      if (mag !== magnet) {
        if (magnet) gsap.to(magnet, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.35)" });
        magnet = mag;
      }

      // An interactive element nested inside a labelled zone wins
      if (labelled && interactive && labelled !== interactive && labelled.contains(interactive)) {
        return setState("hover");
      }
      if (labelled) {
        const kind = labelled.dataset.cursor || "view";
        if (kind === "hide") return setState("hide");
        const text = labelled.dataset.cursorLabel || kind;
        return setState("label", text);
      }
      if (t.closest("input,textarea")) return setState("text");
      if (interactive) return setState("hover");
      setState("");
    };

    const onDown = () => r.classList.add("is-down");
    const onUp = () => r.classList.remove("is-down");
    const onLeave = () => {
      visible = false;
      gsap.to([d, r], { autoAlpha: 0, duration: 0.3 });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <>
      <style>{`
        .c-dot, .c-ring { position: fixed; left: 0; top: 0; pointer-events: none; z-index: 300; opacity: 0; will-change: transform; }
        .c-dot { width: 6px; height: 6px; border-radius: 50%; background: #F1ECE6; mix-blend-mode: difference; transition: width .35s var(--ease-expo), height .35s var(--ease-expo), opacity .3s; }
        .c-ring { width: 40px; height: 40px; }
        .c-ring:not([data-state="label"]) { mix-blend-mode: difference; }
        .c-ring > i { position: absolute; inset: 0; border-radius: 50%; border: 1px solid rgba(241,236,230,.55); transition: transform .5s var(--ease-expo), background-color .4s, border-color .4s; }
        .c-ring > span { position: absolute; inset: 0; display: grid; place-items: center; font: 600 11px/1 var(--font-sans); letter-spacing: .2em; text-transform: uppercase; color: #0C0D0D; opacity: 0; transform: scale(.6); transition: opacity .3s, transform .5s var(--ease-expo); }
        .c-ring[data-state="hover"] > i { transform: scale(1.7); background: rgba(227,104,88,.12); border-color: rgba(227,104,88,.7); }
        .c-ring[data-state="label"] > i { transform: scale(2.4); background: #E36858; border-color: #E36858; }
        .c-ring[data-state="label"] > span { opacity: 1; transform: scale(1); }
        .c-ring[data-state="hide"] > i { transform: scale(0); }
        .c-ring[data-state="text"] > i { transform: scale(.4); }
        .c-ring.is-down > i { transform: scale(.8); }
        .c-ring[data-state="label"].is-down > i { transform: scale(2.1); }
        .c-dot[data-state="label"] { width: 0; height: 0; }
        .c-dot[data-state="text"] { width: 2px; height: 22px; border-radius: 2px; }
      `}</style>
      <div ref={dot} className="c-dot" aria-hidden="true" />
      <div ref={ring} className="c-ring" aria-hidden="true">
        <i />
        <span ref={label} />
      </div>
    </>
  );
}
