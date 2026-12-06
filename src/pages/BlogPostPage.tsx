import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowLeft, Clock } from "lucide-react";
import { getBlogPostBySlug, getRelatedPosts } from "@/lib/data/blog";

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();

  if (!slug) return <div className="pt-24 section-padding">Post Not Found</div>;

  const post = getBlogPostBySlug(slug);
  if (!post) return <div className="pt-24 section-padding">Post Not Found</div>;

  const related = getRelatedPosts(slug);

  return (
    <article className="pt-24">
      <Helmet>
        <title>{post.title} | Vanshika Batra</title>
        <meta name="description" content={post.excerpt} />
        <meta property="og:image" content={post.image} />
      </Helmet>

      <div className="relative h-[50vh] min-h-[400px]">
        <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-elegant-black/80 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 section-padding pb-10">
          <div className="max-w-4xl mx-auto">
            <Link to="/blog" className="inline-flex items-center gap-2 label-sm text-ivory/70 hover:text-champagne mb-4">
              <ArrowLeft size={14} /> Back to Journal
            </Link>
            <span className="label-sm text-champagne-light block mb-2">{post.category}</span>
            <h1 className="heading-lg text-ivory">{post.title}</h1>
            <div className="flex items-center gap-4 mt-4 text-ivory/60 text-sm">
              <span>{post.author}</span>
              <span>{new Date(post.publishedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</span>
              <span className="flex items-center gap-1"><Clock size={12} /> {post.readTime} min read</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto section-padding">
        <div className="prose prose-lg text-soft-gray leading-relaxed whitespace-pre-line">
          {post.content}
        </div>

        <div className="flex flex-wrap gap-2 mt-10 pt-8 border-t border-warm-beige">
          {post.tags.map((tag) => (
            <span key={tag} className="text-xs px-3 py-1 rounded-full bg-warm-beige/50 text-elegant-black">{tag}</span>
          ))}
        </div>

        {related.length > 0 && (
          <div className="mt-16">
            <h3 className="heading-md text-elegant-black mb-8">Related Articles</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {related.map((r) => (
                <Link key={r.id} to={`/blog/${r.slug}`} className="glass-card rounded-xl p-4 hover:border-champagne/30 transition-colors block">
                  <p className="font-medium text-elegant-black">{r.title}</p>
                  <p className="text-sm text-soft-gray mt-1 line-clamp-2">{r.excerpt}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
