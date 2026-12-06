"use client";

import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Clock } from "lucide-react";
import { blogPosts } from "@/lib/data/blog";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";

export function BlogPreviewSection() {
  const featured = blogPosts.slice(0, 3);

  return (
    <section className="section-padding bg-pearl">
      <div className="max-w-7xl mx-auto">
        <RevealOnScroll>
          <div className="flex justify-between items-end mb-12">
            <div>
              <p className="label-sm text-champagne mb-4">Insights</p>
              <h2 className="heading-lg text-elegant-black">Design Journal</h2>
            </div>
            <Link
              to="/blog"
              className="label-sm text-elegant-black hover:text-champagne transition-colors flex items-center gap-2"
              data-cursor-hover
            >
              View All <ArrowRight size={14} />
            </Link>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featured.map((post, i) => (
            <RevealOnScroll key={post.id} delay={i * 0.1}>
              <Link to={`/blog/${post.slug}`} className="group block" data-cursor-hover>
                <div className="relative aspect-[16/10] rounded-2xl overflow-hidden mb-4">
                  <img
                    src={post.image}
                    alt={post.title}
                   
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                   
                  />
                  <span className="absolute top-4 left-4 label-sm bg-ivory/90 text-elegant-black px-3 py-1 rounded-full">
                    {post.category}
                  </span>
                </div>
                <h3 className="font-[family-name:var(--font-display)] text-xl text-elegant-black group-hover:text-champagne transition-colors">
                  {post.title}
                </h3>
                <p className="text-sm text-soft-gray mt-2 line-clamp-2">{post.excerpt}</p>
                <div className="flex items-center gap-2 mt-3 text-xs text-soft-gray">
                  <Clock size={12} />
                  {post.readTime} min read
                </div>
              </Link>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
