"use client";

import { useEffect, useRef, useMemo } from "react";
import { Link } from "react-router-dom";
import { useScroll, useTransform, MotionValue, motion, useAnimationFrame } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/lib/data/projects";

/* ─────────────────────────────────────────────
   Animated Architectural Background Canvas
───────────────────────────────────────────── */
function ArchBackground({ scrollProgress }: { scrollProgress: MotionValue<number> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef(0);
  const timeRef = useRef(0);

  // Architecture shapes: floor-plan rooms, arches, columns, diagonals
  const shapes = useMemo(() => {
    const list: {
      type: "room" | "arch" | "column" | "grid" | "diagonal" | "circle";
      x: number; y: number; w: number; h: number;
      speed: number; phase: number; opacity: number; strokeW: number;
    }[] = [];

    // Floor-plan rooms
    const rooms = [
      { x: 0.05, y: 0.1, w: 0.18, h: 0.25 },
      { x: 0.08, y: 0.55, w: 0.12, h: 0.2 },
      { x: 0.75, y: 0.08, w: 0.2, h: 0.3 },
      { x: 0.72, y: 0.6, w: 0.22, h: 0.28 },
      { x: 0.35, y: 0.05, w: 0.15, h: 0.12 },
      { x: 0.55, y: 0.75, w: 0.14, h: 0.18 },
    ];
    rooms.forEach((r, i) => {
      list.push({ type: "room", ...r, speed: 0.12 + i * 0.04, phase: i * 1.1, opacity: 0.18 + i * 0.02, strokeW: 1 });
    });

    // Arch outlines (semicircles)
    const arches = [
      { x: 0.22, y: 0.15, w: 0.08, h: 0.08 },
      { x: 0.65, y: 0.2, w: 0.06, h: 0.06 },
      { x: 0.15, y: 0.7, w: 0.07, h: 0.07 },
      { x: 0.8, y: 0.72, w: 0.09, h: 0.09 },
      { x: 0.45, y: 0.82, w: 0.06, h: 0.06 },
    ];
    arches.forEach((a, i) => {
      list.push({ type: "arch", ...a, speed: 0.08 + i * 0.03, phase: i * 0.8, opacity: 0.22 + i * 0.02, strokeW: 1.5 });
    });

    // Column pairs (tall thin rects)
    for (let i = 0; i < 6; i++) {
      list.push({
        type: "column",
        x: 0.1 + i * 0.15, y: 0.3 + (i % 2) * 0.1,
        w: 0.015, h: 0.25,
        speed: 0.06 + i * 0.025, phase: i * 1.4, opacity: 0.14, strokeW: 1,
      });
    }

    // Blueprint grid fragments
    for (let i = 0; i < 5; i++) {
      list.push({
        type: "grid",
        x: 0.25 + i * 0.12, y: 0.15 + (i % 3) * 0.2,
        w: 0.1, h: 0.1,
        speed: 0.05 + i * 0.02, phase: i * 0.6, opacity: 0.1, strokeW: 0.5,
      });
    }

    // Diagonal construction lines
    for (let i = 0; i < 4; i++) {
      list.push({
        type: "diagonal",
        x: 0.1 + i * 0.25, y: 0.1 + i * 0.2,
        w: 0.2, h: 0.15,
        speed: 0.07 + i * 0.03, phase: i * 2.1, opacity: 0.1, strokeW: 0.8,
      });
    }

    // Large circles (oculus / dome plan view)
    const circles = [
      { x: 0.5, y: 0.5, w: 0.22, h: 0.22 },
      { x: 0.2, y: 0.4, w: 0.1, h: 0.1 },
      { x: 0.82, y: 0.44, w: 0.12, h: 0.12 },
    ];
    circles.forEach((c, i) => {
      list.push({ type: "circle", ...c, speed: 0.09 + i * 0.04, phase: i * 1.7, opacity: 0.12, strokeW: 1 });
    });

    return list;
  }, []);

  useAnimationFrame((t) => {
    timeRef.current = t * 0.001;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Off-white warm background gradient
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#f5f2ee");
    bg.addColorStop(0.4, "#f8f5f1");
    bg.addColorStop(1, "#f2efe9");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Soft warm glow at center
    const glow = ctx.createRadialGradient(W * 0.5, H * 0.5, 0, W * 0.5, H * 0.5, W * 0.6);
    glow.addColorStop(0, "rgba(180,140,90,0.08)");
    glow.addColorStop(0.5, "rgba(200,170,120,0.04)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    const time = timeRef.current;
    const scroll = scrollProgress.get();

    shapes.forEach((s) => {
      const floatY = Math.sin(time * s.speed + s.phase) * 14;
      const floatX = Math.cos(time * s.speed * 0.7 + s.phase) * 8;
      const px = s.x * W + floatX + scroll * W * 0.03;
      const py = s.y * H + floatY;
      const pw = s.w * W;
      const ph = s.h * H;
      const alpha = s.opacity * (0.8 + 0.2 * Math.sin(time * 0.3 + s.phase));

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = "rgba(100,75,40,1)";
      ctx.lineWidth = s.strokeW;
      ctx.lineCap = "square";

      if (s.type === "room") {
        // Draw room rectangle with interior details
        ctx.strokeRect(px, py, pw, ph);
        // Door gap
        ctx.clearRect(px + pw * 0.3, py - 1, pw * 0.2, 2);
        // Interior cross lines (furniture suggestion)
        ctx.globalAlpha = alpha * 0.4;
        ctx.beginPath();
        ctx.moveTo(px + pw * 0.1, py + ph * 0.5);
        ctx.lineTo(px + pw * 0.9, py + ph * 0.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(px + pw * 0.5, py + ph * 0.1);
        ctx.lineTo(px + pw * 0.5, py + ph * 0.9);
        ctx.stroke();
      } else if (s.type === "arch") {
        // Semicircle arch
        ctx.beginPath();
        ctx.arc(px + pw / 2, py + ph / 2, pw / 2, Math.PI, 0, false);
        ctx.lineTo(px + pw, py + ph * 0.8);
        ctx.moveTo(px, py + ph / 2);
        ctx.lineTo(px, py + ph * 0.8);
        ctx.stroke();
        // Keystone
        ctx.beginPath();
        ctx.moveTo(px + pw / 2, py);
        ctx.lineTo(px + pw / 2 - 4, py + ph * 0.12);
        ctx.lineTo(px + pw / 2 + 4, py + ph * 0.12);
        ctx.closePath();
        ctx.stroke();
      } else if (s.type === "column") {
        // Column with capital and base
        ctx.strokeRect(px, py, pw, ph);
        // Capital (top decoration)
        ctx.strokeRect(px - pw * 0.5, py, pw * 2, ph * 0.06);
        // Base
        ctx.strokeRect(px - pw * 0.5, py + ph * 0.94, pw * 2, ph * 0.06);
        // Fluting lines
        ctx.globalAlpha = alpha * 0.3;
        for (let f = 1; f < 3; f++) {
          ctx.beginPath();
          ctx.moveTo(px + pw * (f / 3), py + ph * 0.06);
          ctx.lineTo(px + pw * (f / 3), py + ph * 0.94);
          ctx.stroke();
        }
      } else if (s.type === "grid") {
        // Blueprint grid cell
        const cells = 4;
        for (let r = 0; r <= cells; r++) {
          ctx.beginPath();
          ctx.moveTo(px, py + (ph / cells) * r);
          ctx.lineTo(px + pw, py + (ph / cells) * r);
          ctx.stroke();
        }
        for (let c = 0; c <= cells; c++) {
          ctx.beginPath();
          ctx.moveTo(px + (pw / cells) * c, py);
          ctx.lineTo(px + (pw / cells) * c, py + ph);
          ctx.stroke();
        }
      } else if (s.type === "diagonal") {
        // Construction / section lines
        ctx.beginPath();
        ctx.setLineDash([6, 10]);
        ctx.moveTo(px, py);
        ctx.lineTo(px + pw, py + ph);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(px + pw, py);
        ctx.lineTo(px, py + ph);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (s.type === "circle") {
        // Dome / oculus plan view
        ctx.beginPath();
        ctx.arc(px + pw / 2, py + ph / 2, pw / 2, 0, Math.PI * 2);
        ctx.stroke();
        // Inner ring
        ctx.globalAlpha = alpha * 0.5;
        ctx.beginPath();
        ctx.arc(px + pw / 2, py + ph / 2, pw * 0.3, 0, Math.PI * 2);
        ctx.stroke();
        // Cross-hairs
        ctx.globalAlpha = alpha * 0.25;
        ctx.beginPath();
        ctx.moveTo(px, py + ph / 2);
        ctx.lineTo(px + pw, py + ph / 2);
        ctx.moveTo(px + pw / 2, py);
        ctx.lineTo(px + pw / 2, py + ph);
        ctx.stroke();
      }

      ctx.restore();
    });

    // Subtle horizontal scan line
    const scanY = (time * 60) % (H + 60) - 30;
    const scanGrad = ctx.createLinearGradient(0, scanY - 30, 0, scanY + 30);
    scanGrad.addColorStop(0, "rgba(100,75,40,0)");
    scanGrad.addColorStop(0.5, "rgba(100,75,40,0.05)");
    scanGrad.addColorStop(1, "rgba(100,75,40,0)");
    ctx.fillStyle = scanGrad;
    ctx.fillRect(0, scanY - 30, W, 60);
  });

  // Resize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ display: "block" }}
    />
  );
}

/* ─────────────────────────────────────────────
   Project Card
───────────────────────────────────────────── */
function ProjectCard({
  project,
  index,
  total,
  progress,
}: {
  project: (typeof projects)[number];
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const center = index / Math.max(total - 1, 1);
  const spread = 0.3;

  const x = useTransform(
    progress,
    [center - spread, center, center + spread],
    [500, 0, -700]
  );

  const yOffset = useTransform(
    progress,
    [center - spread, center, center + spread],
    [0, 0, 0]
  );

  const scale = useTransform(
    progress,
    [center - spread, center, center + spread],
    [0.8, 1, 0.8]
  );

  const opacity = useTransform(
    progress,
    [center - spread * 1.5, center - spread, center, center + spread, center + spread * 1.5],
    [0, 1, 1, 1, 0]
  );

  const rotateY = useTransform(
    progress,
    [center - spread, center, center + spread],
    [35, 0, -35]
  );

  useEffect(() => {
    const node = cardRef.current;
    if (!node) return;

    const update = () => {
      node.style.transform = `translate(-50%, -50%) translate3d(${x.get()}px, ${yOffset.get()}px, 0) scale(${scale.get()}) rotateY(${rotateY.get()}deg)`;
      node.style.opacity = `${opacity.get()}`;
      node.style.zIndex = `${Math.round(scale.get() * 100)}`;
    };

    update();
    const unsubscribe = [
      x.on("change", update),
      yOffset.on("change", update),
      scale.on("change", update),
      opacity.on("change", update),
      rotateY.on("change", update),
    ];

    return () => unsubscribe.forEach((off) => off());
  }, [x, yOffset, scale, opacity, rotateY]);

  return (
    <div
      ref={cardRef}
      className="absolute w-[85vw] max-w-sm md:max-w-md lg:max-w-lg origin-center group"
      style={{ left: "50%", top: "50%" }}
    >
      {/* Brilliant light glow behind card */}
      <div
        className="absolute -inset-10 opacity-40 group-hover:opacity-70 blur-[80px] transition-all duration-700 pointer-events-none rounded-full"
        style={{ background: "radial-gradient(circle, rgba(255,255,255,0.8), transparent 70%)" }}
      />

      <Link
        to={`/projects/${project.slug}`}
        className="block relative overflow-hidden rounded-[2rem] border-2 border-white/40 group-hover:border-white/80 bg-white/20 backdrop-blur-2xl shadow-[inset_0_0_30px_rgba(255,255,255,0.4),0_25px_60px_rgba(0,0,0,0.15)] transition-all duration-700"
        data-cursor-label="View"
      >
        {/* Shimmer effect on hover */}
        <div className="absolute inset-0 -translate-x-full group-hover:animate-[glass-shine_1.5s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/40 to-transparent z-10 pointer-events-none" />

        <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] m-2 ring-1 ring-white/30">
          <img
            src={project.image}
            alt={project.title}
            className="object-cover w-full h-full transition-transform duration-1000 group-hover:scale-110"
          />
          {/* Lighter gradient so the image shines through */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-100" />
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-8 translate-y-4 group-hover:translate-y-0 transition-all duration-500 z-20">
          <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#2AC8D8] drop-shadow-md">
            {project.category}
          </span>
          <h3 className="text-3xl font-extrabold text-white mt-2 leading-tight drop-shadow-lg">
            {project.title}
          </h3>
          <p className="text-gray-100 text-sm mt-3 line-clamp-2 drop-shadow-md font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100">
            {project.subtitle}
          </p>
        </div>

        <div className="absolute top-6 right-6 w-12 h-12 rounded-full border border-white/60 bg-white/80 backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 group-hover:scale-100 scale-75 group-hover:rotate-45 z-20 shadow-[0_0_20px_rgba(255,255,255,0.6)]">
          <ArrowUpRight size={22} className="text-black" />
        </div>
      </Link>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Main Section
───────────────────────────────────────────── */
export function SpiralProjectsGallery() {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const textOpacity = useTransform(scrollYProgress, [0, 0.04, 1], [1, 0, 0]);
  const galleryProjects = projects;

  return (
    <section
      id="linear-projects"
      ref={containerRef}
      style={{ height: `${galleryProjects.length * 80}vh` }}
      className="relative z-10 bg-[#f5f2ee]"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center perspective-[1200px]">

        {/* ── Animated Architectural Canvas Background ── */}
        <ArchBackground scrollProgress={scrollYProgress} />

        {/* Vignette overlay */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(ellipse at center, transparent 30%, rgba(220,210,195,0.5) 100%)" }}
        />

        {/* Section header */}
        <motion.div
          style={{ opacity: textOpacity }}
          className="absolute top-24 left-6 md:left-12 z-50"
        >
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#8a6030] mb-4">Portfolio Gallery</p>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 max-w-lg leading-tight">
            Spaces Crafted with<br />
            <span className="text-[#8a6030]">Precision & Vision</span>
          </h2>
        </motion.div>

        {/* Cards */}
        <div className="relative w-full h-full max-w-7xl mx-auto flex items-center justify-center transform-gpu z-10">
          {galleryProjects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index}
              total={galleryProjects.length}
              progress={scrollYProgress}
            />
          ))}
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-60 z-50">
          <span className="text-[10px] uppercase tracking-[0.3em] text-[#6b4a28]">Scroll to explore</span>
          <div className="w-[1px] h-12 bg-gradient-to-b from-[#6b4a28]/60 to-transparent" />
        </div>
      </div>
    </section>
  );
}
