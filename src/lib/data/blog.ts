import type { BlogPost } from "@/types";

export const blogPosts: BlogPost[] = [
  {
    id: "1",
    slug: "luxury-bedroom-design-trends-2025",
    title: "Luxury Bedroom Design Trends for 2025",
    excerpt:
      "Discover the materials, palettes, and architectural details defining premium bedroom design this year — from CNC artistry to warm terracotta tones.",
    content: `The luxury bedroom is evolving beyond mere aesthetics into a holistic sensory experience. In 2025, we're seeing a convergence of architectural wall treatments, integrated lighting, and bespoke material palettes.

## Key Trends

**CNC-Crafted Headboards** — Intricate arched patterns in MDF create sculptural focal points that rival gallery art.

**Warm Neutrals with Bold Accents** — Ivory, beige, and pearl white foundations punctuated by terracotta, champagne gold, and rich wood veneers.

**Layered Lighting** — Cove lighting, profile LEDs, and sculptural sconces work in harmony to create depth and mood.

**Material Honesty** — Clients increasingly value visible craftsmanship: fluted MDF, taper veneer, lacquered glass, and natural stone.`,
    category: "Trends",
    tags: ["Bedrooms", "Trends", "Luxury", "Materials"],
    image: "/portfolio/page-03.jpg",
    author: "Vanshika Batra",
    publishedAt: "2025-01-15",
    readTime: 6,
  },
  {
    id: "2",
    slug: "choosing-right-materials-luxury-interiors",
    title: "Choosing the Right Materials for Luxury Interiors",
    excerpt:
      "A designer's guide to selecting materials that balance beauty, durability, and value — from veneer grades to stone finishes.",
    content: `Material selection is the foundation of every luxury interior. The difference between good and exceptional lies in understanding how surfaces interact with light, touch, and time.

## Premium Material Categories

**Wood Veneers** — Taper veneer with chevron patterns adds movement and warmth. Always specify grade and finish (Duco, matte lacquer).

**Engineered Surfaces** — MDF with CNC cutting and fluting offers unlimited customization at a fraction of solid wood cost.

**Natural Stone** — Traventino, onyx, and marble each bring unique character. Consider translucency for backlit applications.

**Glass & Metal** — Lacquered glass with gold trim creates jewel-like accents. Profile lighting integration is essential.`,
    category: "Materials",
    tags: ["Materials", "Guide", "Luxury"],
    image: "/portfolio/page-07.jpg",
    author: "Vanshika Batra",
    publishedAt: "2025-02-20",
    readTime: 8,
  },
  {
    id: "3",
    slug: "office-design-productivity-aesthetics",
    title: "Office Design: Where Productivity Meets Aesthetics",
    excerpt:
      "How thoughtful commercial interior design impacts leadership presence, client impressions, and team performance.",
    content: `The modern executive office is more than a workspace — it's a statement of vision and values. Designing for MD-level spaces requires balancing authority with approachability.

## Design Principles

**Zoning** — Separate executive desk, meeting lounge, and storage zones for functional clarity.

**Material Hierarchy** — Natural stone desk surfaces, wood feature walls, and upholstered seating create tactile richness.

**Lighting Layers** — Ambient, task, and accent lighting must be independently controllable.

**Brand Integration** — Art, color accents, and spatial proportions should reflect organizational identity.`,
    category: "Commercial",
    tags: ["Office", "Commercial", "Design Tips"],
    image: "/portfolio/page-07.jpg",
    author: "Vanshika Batra",
    publishedAt: "2025-03-10",
    readTime: 5,
  },
];

export function getBlogPostBySlug(slug: string) {
  return blogPosts.find((p) => p.slug === slug);
}

export function getRelatedPosts(currentSlug: string, limit = 2) {
  const current = getBlogPostBySlug(currentSlug);
  if (!current) return blogPosts.slice(0, limit);
  return blogPosts
    .filter((p) => p.slug !== currentSlug && p.category === current.category)
    .slice(0, limit);
}
