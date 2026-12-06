"use client";

import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ChevronLeft, ChevronRight, Maximize2, Orbit, X } from "lucide-react";

import { getProjectBySlug, projects } from "@/lib/data/projects";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

function ZoomableImage({ src }: { src: string }) {
  const [scale, setScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      setScale((prev) => {
        const newScale = prev + e.deltaY * -0.002;
        return Math.min(Math.max(0.5, newScale), 5);
      });
    };

    container.addEventListener("wheel", handleWheel, { passive: false });
    return () => container.removeEventListener("wheel", handleWheel);
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full overflow-hidden flex items-center justify-center cursor-grab active:cursor-grabbing">
      <motion.img 
        drag
        dragConstraints={containerRef}
        src={src} 
        alt="Project Preview" 
        className="max-h-full max-w-full object-contain pointer-events-auto"
        style={{ scale }}
      />
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-elegant-black/70 text-white text-xs px-4 py-2 rounded-full backdrop-blur-md pointer-events-none shadow-lg">
        Scroll to Zoom • Drag to Pan
      </div>
    </div>
  );
}

function BeforeAfterSlider({ before, after }: { before: string; after: string }) {
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    setPosition((x / rect.width) * 100);
  };

  return (
    <div
      ref={containerRef}
      className="relative aspect-[16/10] rounded-2xl overflow-hidden cursor-col-resize select-none"
      onMouseMove={(e) => e.buttons === 1 && handleMove(e.clientX)}
      onTouchMove={(e) => handleMove(e.touches[0].clientX)}
    >
      <img src={after} alt="After" className="object-cover" />
      <div className="absolute inset-0 overflow-hidden" style={{ width: `${position}%` }}>
        <img src={before} alt="Before" className="object-cover" />
      </div>
      <div
        className="absolute top-0 bottom-0 w-1 bg-champagne"
        style={{ left: `${position}%` }}
      >
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-champagne flex items-center justify-center">
          <ChevronLeft size={14} className="text-elegant-black" />
          <ChevronRight size={14} className="text-elegant-black" />
        </div>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        value={position}
        onChange={(e) => setPosition(Number(e.target.value))}
        className="absolute inset-0 w-full h-full opacity-0 cursor-col-resize"
        aria-label="Before and after comparison slider"
      />
    </div>
  );
}

export default function ProjectPageClient({ slug }: { slug: string }) {
  const navigate = useNavigate();
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const project = getProjectBySlug(slug);
  if (!project) {
    navigate('/#portfolio');
    return null;
  }

  const [selectedMedia, setSelectedMedia] = useState<string | null>(null);
  const currentIndex = projects.findIndex((p) => p.slug === slug);
  const nextProject = projects[(currentIndex + 1) % projects.length];

  return (
    <article className="pt-24">
      {/* Hero */}
      <section className="relative h-[70vh] min-h-[500px]">
        <img
          src={project.image}
          alt={project.title}
         
          className="object-cover"
         
         
        />
        <div className="absolute inset-0 bg-gradient-to-t from-elegant-black/80 via-elegant-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 section-padding pb-12">
          <div className="max-w-7xl mx-auto">
            <Link
              to="/#portfolio"
              className="inline-flex items-center gap-2 label-sm text-ivory/70 hover:text-champagne mb-6 transition-colors"
            >
              <ArrowLeft size={14} /> Back to Portfolio
            </Link>
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="label-sm text-champagne-light block mb-2"
            >
              {project.category} — {project.year}
            </motion.span>
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="heading-xl text-ivory"
            >
              {project.title}
            </motion.h1>
            <p className="text-ivory/70 text-lg mt-2">{project.subtitle}</p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto section-padding">
        {/* Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-20">
          <RevealOnScroll className="lg:col-span-2">
            <h2 className="heading-md text-elegant-black mb-4">Project Story</h2>
            <p className="text-soft-gray leading-relaxed text-lg">{project.description}</p>
          </RevealOnScroll>
          <RevealOnScroll delay={0.2}>
            <div className="glass-card rounded-2xl p-6 space-y-4">
              <div>
                <span className="label-sm text-soft-gray">Location</span>
                <p className="text-elegant-black">{project.location}</p>
              </div>
              <div>
                <span className="label-sm text-soft-gray">Category</span>
                <p className="text-elegant-black">{project.category}</p>
              </div>
              <div>
                <span className="label-sm text-soft-gray">Tags</span>
                <div className="flex flex-wrap gap-2 mt-1">
                  {project.tags.map((tag) => (
                    <span key={tag} className="text-xs px-2 py-1 rounded-full bg-warm-beige/50">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </RevealOnScroll>
        </div>

        {/* Project Media */}
        {(project.planImage || project.modelUrl || project.gallery?.length) && (
          <RevealOnScroll>
            <div className="mb-20 rounded-[2rem] border border-white/10 bg-ink-2 p-6 sm:p-8">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="label-sm text-champagne">Project Files</p>
                  <h3 className="heading-md text-elegant-black mt-2">Explore the concept through interactive media</h3>
                </div>
                <p className="max-w-xl text-sm leading-7 text-soft-gray">
                  The thumbnail opens the project preview, the floor plan reveals the main layout, and the 3D model opens for free-form viewing.
                </p>
              </div>

              <div className="mt-8 grid gap-4 md:grid-cols-3">
                <button
                  type="button"
                  onClick={() => setSelectedMedia(project.image)}
                  className="group overflow-hidden rounded-[1.4rem] border border-warm-beige/70 bg-ivory text-left"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img src={project.image} alt={`${project.title} thumbnail`} className="object-cover transition duration-500 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-elegant-black/50 to-transparent" />
                    <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs uppercase tracking-[0.25em] text-white backdrop-blur-md">
                      <Maximize2 size={12} /> Thumbnail
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="text-sm font-medium text-elegant-black">Project Thumbnail</p>
                    <p className="mt-1 text-sm text-soft-gray">Open the visual snapshot of the concept.</p>
                  </div>
                </button>

                {project.planImage && (
                  <button
                    type="button"
                    onClick={() => setSelectedMedia(project.planImage ?? null)}
                    className="group overflow-hidden rounded-[1.4rem] border border-warm-beige/70 bg-ivory text-left"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <img src={project.planImage} alt={`${project.title} ground floor plan`} className="object-cover transition duration-500 group-hover:scale-105" />
                      <div className="absolute inset-0 bg-gradient-to-t from-elegant-black/50 to-transparent" />
                      <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs uppercase tracking-[0.25em] text-white backdrop-blur-md">
                        <Maximize2 size={12} /> Plan
                      </div>
                    </div>
                    <div className="p-4">
                      <p className="text-sm font-medium text-elegant-black">Ground Floor Plan</p>
                      <p className="mt-1 text-sm text-soft-gray">View the primary layout and spatial flow.</p>
                    </div>
                  </button>
                )}

                {project.modelUrl && (
                  <button
                    type="button"
                    onClick={() => setSelectedMedia(project.modelUrl ?? null)}
                    className="group overflow-hidden rounded-[1.4rem] border border-warm-beige/70 bg-ivory text-left w-full"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(201,169,98,0.24),transparent_40%),linear-gradient(135deg,#1a1814,#3c3429)]">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="rounded-full border border-white/20 bg-white/10 p-5 backdrop-blur-xl">
                          <Orbit size={28} className="text-champagne" />
                        </div>
                      </div>
                      <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs uppercase tracking-[0.25em] text-white backdrop-blur-md">
                        <Orbit size={12} /> 3D View
                      </div>
                    </div>
                    <div className="p-4">
                      <p className="text-sm font-medium text-elegant-black">3D Model</p>
                      <p className="mt-1 text-sm text-soft-gray">Open the spatial model for free-form rotation.</p>
                    </div>
                  </button>
                )}
              </div>
            </div>
          </RevealOnScroll>
        )}

        {/* Client Goals & Process */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-20">
          <RevealOnScroll>
            <h3 className="heading-md text-elegant-black mb-6">Client Goals</h3>
            <ul className="space-y-4">
              {project.clientGoals.map((goal, i) => (
                <li key={i} className="flex gap-4">
                  <span className="label-sm text-champagne mt-1">{String(i + 1).padStart(2, "0")}</span>
                  <p className="text-soft-gray">{goal}</p>
                </li>
              ))}
            </ul>
          </RevealOnScroll>
          <RevealOnScroll delay={0.1}>
            <h3 className="heading-md text-elegant-black mb-6">Design Process</h3>
            <ul className="space-y-4">
              {project.designProcess.map((step, i) => (
                <li key={i} className="flex gap-4">
                  <span className="w-2 h-2 rounded-full bg-champagne mt-2 shrink-0" />
                  <p className="text-soft-gray">{step}</p>
                </li>
              ))}
            </ul>
          </RevealOnScroll>
        </div>

        {/* Materials */}
        <RevealOnScroll>
          <h3 className="heading-md text-elegant-black mb-8">Material Selection</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-20">
            {project.materials.map((mat) => (
              <div key={mat.name} className="glass-card rounded-xl p-4 text-center">
                <div className="w-12 h-12 rounded-full bg-champagne/10 mx-auto mb-3" />
                <p className="text-sm text-elegant-black">{mat.name}</p>
              </div>
            ))}
          </div>
        </RevealOnScroll>

        {/* Before/After */}
        {project.beforeImage && project.afterImage && (
          <RevealOnScroll>
            <h3 className="heading-md text-elegant-black mb-8">Before & After</h3>
            <BeforeAfterSlider before={project.beforeImage} after={project.afterImage} />
          </RevealOnScroll>
        )}

        {/* Budget */}
        {project.budget && (
          <RevealOnScroll>
            <h3 className="heading-md text-elegant-black mb-8 mt-20">Investment Overview</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {project.budget.map((item) => (
                <div key={item.label} className="glass-card rounded-xl p-6">
                  <p className="text-sm text-soft-gray">{item.label}</p>
                  <p className="text-2xl font-[family-name:var(--font-display)] text-elegant-black mt-1">
                    {formatCurrency(item.amount)}
                  </p>
                </div>
              ))}
            </div>
          </RevealOnScroll>
        )}

        {/* Testimonial */}
        {project.testimonial && (
          <RevealOnScroll>
            <blockquote className="glass-card rounded-2xl p-10 mt-20 text-center">
              <p className="font-[family-name:var(--font-display)] text-2xl italic text-elegant-black">
                &ldquo;{project.testimonial.quote}&rdquo;
              </p>
              <footer className="mt-6">
                <p className="font-medium">{project.testimonial.author}</p>
                <p className="text-sm text-soft-gray">{project.testimonial.role}</p>
              </footer>
            </blockquote>
          </RevealOnScroll>
        )}

        <AnimatePresence>
          {selectedMedia && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-elegant-black/80 px-4 py-10 backdrop-blur-sm"
              onClick={() => setSelectedMedia(null)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="relative w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/20 bg-ivory shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setSelectedMedia(null)}
                  className="absolute right-4 top-4 z-10 rounded-full border border-white/20 bg-ink/80 p-2 text-bone shadow-lg"
                >
                  <X size={16} />
                </button>
                <div className="relative w-full h-[60vh] md:h-[80vh] flex items-center justify-center bg-ivory">
                  <ZoomableImage src={selectedMedia} />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Next project */}
        <div className="mt-20 pt-12 border-t border-warm-beige flex justify-between items-center">
          <span className="label-sm text-soft-gray">Next Project</span>
          <Button variant="outline" asChild>
            <Link to={`/projects/${nextProject.slug}`}>{nextProject.title}</Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
