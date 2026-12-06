"use client";

import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { projects, projectCategories } from "@/lib/data/projects";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import { cn } from "@/lib/utils";

export function PortfolioSection() {
  const [activeCategory, setActiveCategory] = useState("All");
  const scrollRef = useRef<HTMLDivElement>(null);

  const filtered =
    activeCategory === "All"
      ? projects
      : projects.filter(
          (p) => p.category === activeCategory || p.tags.includes(activeCategory)
        );

  return (
    <section id="portfolio" className="section-padding bg-pearl">
      <div className="max-w-7xl mx-auto">
        <RevealOnScroll>
          <p className="label-sm text-champagne mb-4">Selected Works</p>
          <h2 className="heading-lg text-elegant-black mb-4">Portfolio Showcase</h2>
          <p className="text-soft-gray max-w-2xl mb-12">
            A curated collection of residential, commercial, and architectural projects
            crafted with precision and passion.
          </p>
        </RevealOnScroll>

        {/* Category filters */}
        <RevealOnScroll delay={0.2}>
          <div
            ref={scrollRef}
            className="flex gap-3 overflow-x-auto horizontal-scroll pb-6 mb-10"
          >
            {projectCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "label-sm px-5 py-2.5 rounded-full whitespace-nowrap transition-all duration-300",
                  activeCategory === cat
                    ? "bg-elegant-black text-ivory"
                    : "bg-ivory text-elegant-black/70 hover:bg-warm-beige"
                )}
                data-cursor-hover
              >
                {cat}
              </button>
            ))}
          </div>
        </RevealOnScroll>

        {/* Masonry grid */}
        <motion.div layout className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((project, index) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                className="break-inside-avoid"
              >
                <Link
                  to={`/projects/${project.slug}`}
                  className="group block relative overflow-hidden rounded-2xl glass-card"
                  data-cursor-label="View"
                >
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <img
                      src={project.image}
                      alt={project.title}
                     
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                     
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-elegant-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  </div>

                  <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500">
                    <span className="label-sm text-champagne-light">{project.category}</span>
                    <h3 className="heading-md text-ivory mt-1">{project.title}</h3>
                    <p className="text-ivory/70 text-sm mt-1">{project.subtitle}</p>
                  </div>

                  <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-ivory/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:scale-100 scale-75">
                    <ArrowUpRight size={18} className="text-elegant-black" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
