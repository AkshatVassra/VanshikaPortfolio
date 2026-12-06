"use client";

import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";

export function CTASection() {
  return (
    <section className="section-padding relative overflow-hidden">
      <div className="absolute inset-0 ambient-gradient" />
      <motion.div
        className="absolute inset-0 opacity-30"
        animate={{
          background: [
            "radial-gradient(circle at 20% 50%, rgba(201,169,98,0.15) 0%, transparent 50%)",
            "radial-gradient(circle at 80% 50%, rgba(201,169,98,0.15) 0%, transparent 50%)",
            "radial-gradient(circle at 20% 50%, rgba(201,169,98,0.15) 0%, transparent 50%)",
          ],
        }}
        transition={{ duration: 8, repeat: Infinity }}
      />

      <div className="relative max-w-4xl mx-auto text-center">
        <RevealOnScroll>
          <p className="label-sm text-champagne mb-4">Start Your Project</p>
          <h2 className="heading-lg text-elegant-black mb-6">
            Ready to Transform Your Space?
          </h2>
          <p className="text-soft-gray text-lg mb-10 max-w-2xl mx-auto">
            Get in touch and discover how we can create a timeless interior tailored to your vision.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button variant="gold" size="lg" asChild>
              <Link to="/contact">Contact Me</Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link to="/ai-assistant">Try AI Design Assistant</Link>
            </Button>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
