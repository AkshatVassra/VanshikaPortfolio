"use client";

import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform, MotionValue } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/lib/data/projects";

function ProjectCard({
  project,
  index,
  total,
  progress,
}: {
  project: any;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  // Center of the screen for this card is when progress == index / total
  const center = index / total;
  const spread = 0.2; // How much scroll progress it takes to cross the screen

  // Map progress to X position (right to left)
  const x = useTransform(
    progress,
    [center - spread, center, center + spread],
    ["120vw", "0vw", "-120vw"]
  );

  // Map progress to Y position (Sine wave for the helix)
  // When off-screen right, it's at the top. Center is middle. Off-screen left is bottom.
  // We'll create a full wave motion.
  const yOffset = useTransform(
    progress,
    [center - spread, center - spread / 2, center, center + spread / 2, center + spread],
    ["-30vh", "30vh", "0vh", "-30vh", "30vh"]
  );

  // Map progress to Scale/Z-index (Cosine wave for depth)
  const scale = useTransform(
    progress,
    [center - spread, center - spread / 2, center, center + spread / 2, center + spread],
    [0.5, 1.2, 1, 0.5, 1.2]
  );
  
  const opacity = useTransform(
    progress,
    [center - spread * 1.5, center - spread, center, center + spread, center + spread * 1.5],
    [0, 1, 1, 1, 0]
  );

  // Z-index trick: map scale to z-index so larger cards appear in front
  const zIndex = useTransform(scale, (s) => Math.round(s * 100));

  return (
    <motion.div
      style={{
        x,
        y: yOffset,
        scale,
        opacity,
        zIndex,
      }}
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[85vw] max-w-lg"
    >
      <Link
        to={`/projects/${project.slug}`}
        className="group block relative overflow-hidden rounded-[2rem] glass-card"
        data-cursor-label="View"
      >
        <div className="relative aspect-[4/5] overflow-hidden">
          <img
            src={project.image}
            alt={project.title}
            className="object-cover w-full h-full transition-transform duration-1000 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ivory via-ivory/20 to-transparent opacity-80" />
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-8 translate-y-4 group-hover:translate-y-0 transition-all duration-500">
          <span className="label-sm text-champagne">{project.category}</span>
          <h3 className="heading-md text-white mt-2">{project.title}</h3>
          <p className="text-gray-300 text-sm mt-2 line-clamp-2">{project.description}</p>
        </div>

        <div className="absolute top-6 right-6 w-12 h-12 rounded-full border border-champagne/30 bg-ivory/80 backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 group-hover:scale-100 scale-75 group-hover:rotate-45">
          <ArrowUpRight size={20} className="text-champagne" />
        </div>
      </Link>
    </motion.div>
  );
}

export function DNAGallerySection() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Background atmosphere shifts color/glow based on scroll
  const bgOpacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.1, 0.3, 0.1]);

  return (
    <section 
      id="portfolio" 
      ref={containerRef} 
      // Total height gives us enough room to scroll through all projects
      style={{ height: `${projects.length * 80}vh` }} 
      className="relative bg-elegant-black"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
        
        {/* Title layer */}
        <div className="absolute top-24 left-6 md:left-12 z-50 mix-blend-difference">
          <p className="label-sm text-champagne mb-4">Selected Works</p>
          <h2 className="heading-lg text-white">DNA Gallery</h2>
        </div>

        {/* Ambient background glow */}
        <motion.div 
          style={{ opacity: bgOpacity }}
          className="absolute inset-0 ambient-gradient pointer-events-none"
        />

        {/* The Spiral */}
        <div className="relative w-full h-full max-w-7xl mx-auto flex items-center justify-center perspective-[1000px]">
          {projects.map((project, index) => (
            <ProjectCard 
              key={project.id} 
              project={project} 
              index={index} 
              total={projects.length} 
              progress={scrollYProgress} 
            />
          ))}
        </div>
        
        {/* Scroll indicator overlay */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-50">
          <span className="label-sm text-champagne">Keep scrolling</span>
          <div className="w-[1px] h-12 bg-gradient-to-b from-champagne to-transparent" />
        </div>
      </div>
    </section>
  );
}
