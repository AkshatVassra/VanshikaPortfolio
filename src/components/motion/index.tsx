import { useRef, type ElementType, type ReactNode, type CSSProperties } from "react";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useIntroDone, prefersReducedMotion } from "@/lib/intro";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/* ─────────────────────────────────────────────
   SplitReveal — words rise out of masks.
   `lines` lets you control line breaks; each entry is one line.
   Inline <em> styling via *word* in a line.
───────────────────────────────────────────── */
export function SplitReveal({
  lines,
  as = "h2",
  className,
  lineClassName,
  delay = 0,
  stagger = 0.06,
  onIntro = false,
  start = "top 85%",
}: {
  lines: string[];
  as?: ElementType;
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
  /** wait for the splash screen instead of scroll position */
  onIntro?: boolean;
  start?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const Tag = as as unknown as "div";
  const introDone = useIntroDone();

  useGSAP(
    () => {
      const words = ref.current!.querySelectorAll("[data-w]");
      if (prefersReducedMotion()) return;
      if (onIntro && !introDone) {
        gsap.set(words, { yPercent: 115 });
        return;
      }
      gsap.fromTo(
        words,
        { yPercent: 115, rotate: 4 },
        {
          yPercent: 0,
          rotate: 0,
          duration: 1.3,
          ease: "expo.out",
          stagger,
          delay,
          scrollTrigger: onIntro ? undefined : { trigger: ref.current, start, once: true },
        }
      );
    },
    { scope: ref, dependencies: [introDone] }
  );

  return (
    <Tag ref={ref} className={className}>
      {lines.map((line, li) => (
        <span key={li} className={cn("block", lineClassName)}>
          {line.split(" ").map((word, wi) => {
            const italic = /^\*.*\*[.,;:!?]?$/.test(word);
            const clean = word.replace(/\*/g, "");
            return (
              <span key={wi} className="inline-block overflow-hidden align-top pb-[0.12em] -mb-[0.12em] pr-[0.06em] -mr-[0.06em]">
                <span data-w className={cn("inline-block origin-bottom-left will-change-transform", italic && "italic text-coral")}>
                  {clean}
                </span>
                {wi < line.split(" ").length - 1 && " "}
              </span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}

/* ─────────────────────────────────────────────
   FadeUp — generic reveal for blocks
───────────────────────────────────────────── */
export function FadeUp({
  children,
  className,
  delay = 0,
  y = 40,
  stagger = 0,
  as = "div",
  style,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  /** if > 0, direct children animate in sequence */
  stagger?: number;
  as?: ElementType;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const Tag = as as unknown as "div";
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const targets = stagger ? ref.current!.children : ref.current;
      gsap.fromTo(
        targets,
        { y, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 1.2,
          ease: "expo.out",
          delay,
          stagger,
          scrollTrigger: { trigger: ref.current, start: "top 88%", once: true },
        }
      );
    },
    { scope: ref }
  );
  return (
    <Tag ref={ref} className={className} style={style}>
      {children}
    </Tag>
  );
}

/* ─────────────────────────────────────────────
   ScrubWords — words light up as you scroll
───────────────────────────────────────────── */
export function ScrubWords({
  text,
  className,
  inserts = {},
}: {
  text: string;
  className?: string;
  /** word index → node rendered after that word (e.g. inline images) */
  inserts?: Record<number, ReactNode>;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  useGSAP(
    () => {
      const words = ref.current!.querySelectorAll("[data-sw]");
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        words,
        { opacity: 0.14 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.1,
          scrollTrigger: { trigger: ref.current, start: "top 80%", end: "bottom 45%", scrub: 0.6 },
        }
      );
      gsap.fromTo(
        ref.current!.querySelectorAll("[data-insert]"),
        { scale: 0, rotate: -12 },
        {
          scale: 1,
          rotate: 0,
          ease: "back.out(2)",
          duration: 0.9,
          stagger: 0.15,
          scrollTrigger: { trigger: ref.current, start: "top 70%", once: true },
        }
      );
    },
    { scope: ref }
  );

  return (
    <p ref={ref} className={className}>
      {text.split(" ").map((w, i) => (
        <span key={i}>
          <span data-sw className={cn("inline", /^\*.*\*[.,;:!?—]?$/.test(w) && "italic text-coral")}>
            {w.replace(/\*/g, "")}
          </span>{" "}
          {inserts[i] && (
            <>
              <span data-insert className="inline-block align-middle origin-center">
                {inserts[i]}
              </span>{" "}
            </>
          )}
        </span>
      ))}
    </p>
  );
}

/* ─────────────────────────────────────────────
   ParallaxImage — clip reveal + inner parallax
───────────────────────────────────────────── */
export function ParallaxImage({
  src,
  alt,
  className,
  imgClassName,
  amount = 12,
  reveal = true,
  eager = false,
  sizes,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  amount?: number;
  reveal?: boolean;
  eager?: boolean;
  sizes?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const img = ref.current!.querySelector("img");
      gsap.fromTo(
        img,
        { yPercent: -amount },
        {
          yPercent: amount,
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true },
        }
      );
      if (reveal) {
        gsap.fromTo(
          ref.current,
          { clipPath: "inset(100% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.5,
            ease: "expo.inOut",
            scrollTrigger: { trigger: ref.current, start: "top 85%", once: true },
          }
        );
      }
    },
    { scope: ref }
  );
  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      <img
        src={src}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        sizes={sizes}
        className={cn("absolute inset-0 h-full w-full object-cover will-change-transform", imgClassName)}
        style={{ top: `-${amount}%`, height: `${100 + amount * 2}%` }}
      />
    </div>
  );
}

/* ─────────────────────────────────────────────
   RotatingBadge — circular text, spins slowly
───────────────────────────────────────────── */
export function RotatingBadge({
  text,
  className,
  children,
  color = "currentColor",
}: {
  text: string;
  className?: string;
  children?: ReactNode;
  color?: string;
}) {
  const id = useRef(`c${Math.random().toString(36).slice(2, 8)}`).current;
  return (
    <div className={cn("relative grid place-items-center", className)}>
      <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full animate-[spin-slow_14s_linear_infinite]">
        <defs>
          <path id={id} d="M60,60 m-48,0 a48,48 0 1,1 96,0 a48,48 0 1,1 -96,0" />
        </defs>
        <text fill={color} style={{ font: "600 9.2px var(--font-sans)", letterSpacing: "0.28em", textTransform: "uppercase" }}>
          <textPath href={`#${id}`}>{text}</textPath>
        </text>
      </svg>
      {children}
    </div>
  );
}

/* Section eyebrow: (01) — Label */
export function Eyebrow({ index, children, className }: { index: string; children: ReactNode; className?: string }) {
  return (
    <FadeUp y={16} className={cn("eyebrow flex items-center gap-3", className)}>
      <span className="text-coral">({index})</span>
      <span className="h-px w-10 bg-current opacity-40" />
      <span>{children}</span>
    </FadeUp>
  );
}
