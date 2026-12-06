import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Clock } from "lucide-react";
import { blogPosts } from "@/lib/data/blog";

export default function BlogPage() {
  return (
    <div className="pt-24 section-padding ambient-gradient min-h-screen">
      <Helmet>
        <title>Design Journal | Vanshika Batra</title>
        <meta name="description" content="Interior design insights, trends, and expert guides from Vanshika Batra." />
      </Helmet>
      <div className="max-w-7xl mx-auto">
        <p className="label-sm text-champagne mb-4">Insights</p>
        <h1 className="heading-lg text-elegant-black mb-16">Design Journal</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {blogPosts.map((post) => (
            <Link key={post.id} to={`/blog/${post.slug}`} className="group block">
              <div className="relative aspect-[16/10] rounded-2xl overflow-hidden mb-4">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute top-4 left-4 label-sm bg-ivory/90 text-elegant-black px-3 py-1 rounded-full">
                  {post.category}
                </span>
              </div>
              <h2 className="font-[family-name:var(--font-display)] text-xl text-elegant-black group-hover:text-champagne transition-colors">
                {post.title}
              </h2>
              <p className="text-sm text-soft-gray mt-2 line-clamp-2">{post.excerpt}</p>
              <div className="flex items-center gap-4 mt-3 text-xs text-soft-gray">
                <span>{post.author}</span>
                <span className="flex items-center gap-1"><Clock size={12} /> {post.readTime} min</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
