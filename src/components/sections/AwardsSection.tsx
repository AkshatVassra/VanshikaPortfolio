"use client";

import { motion } from "framer-motion";
import { Award, BookOpen, Star, BadgeCheck } from "lucide-react";
import { awards } from "@/lib/data/awards";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";

const typeIcons = {
  certification: BadgeCheck,
  award: Award,
  publication: BookOpen,
  feature: Star,
};

export function AwardsSection() {
  return (
    <section id="awards" className="section-padding bg-light-cream">
      <div className="max-w-7xl mx-auto">
        <RevealOnScroll>
          <p className="label-sm text-champagne mb-4">Recognition</p>
          <h2 className="heading-lg text-elegant-black mb-16">Awards & Achievements</h2>
        </RevealOnScroll>

        <div className="relative">
          <div className="absolute left-8 top-0 bottom-0 w-px bg-champagne/20 hidden md:block" />

          <div className="space-y-4">
            {awards.map((item, i) => {
              const Icon = typeIcons[item.type];
              return (
                <RevealOnScroll key={item.id} delay={i * 0.1}>
                  <motion.div
                    className="flex gap-6 md:gap-12 items-start group"
                    whileHover={{ x: 8 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <div className="hidden md:flex flex-col items-center">
                      <div className="w-4 h-4 rounded-full bg-champagne ring-4 ring-champagne/20 z-10" />
                    </div>

                    <div className="glass-card rounded-2xl p-6 flex-1 flex items-start gap-4 group-hover:border-champagne/30 transition-colors">
                      <div className="w-12 h-12 rounded-xl bg-champagne/10 flex items-center justify-center shrink-0">
                        <Icon size={22} className="text-champagne" />
                      </div>
                      <div>
                        <span className="label-sm text-champagne">{item.year}</span>
                        <h3 className="font-medium text-elegant-black mt-1">{item.title}</h3>
                        <p className="text-sm text-soft-gray mt-1">{item.organization}</p>
                      </div>
                    </div>
                  </motion.div>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
