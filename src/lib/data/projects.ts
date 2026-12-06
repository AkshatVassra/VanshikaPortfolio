import type { Project } from "@/types";

export const projectCategories = [
  "All",
  "Residential",
  "Luxury Villas",
  "Commercial",
  "Hospitality",
  "Office Spaces",
  "Modular Kitchens",
  "Living Rooms",
  "Bedrooms",
] as const;

export const projects: Project[] = [
  {
    id: "1",
    slug: "master-bedroom-1",
    title: "Master Bedroom Design — I",
    subtitle: "Contemporary Luxury with CNC Artistry",
    category: "Bedrooms",
    tags: ["Residential", "Bedrooms", "CNC MDF", "Gold Accents"],
    image: "/portfolio/master-bedroom-1.webp",
    gallery: ["/portfolio/master-bedroom-1.webp"],
    description:
      "A master bedroom defined by architectural headboard CNC cutting, taper veneer panels with champagne gold trim, and a sophisticated TV wall with fluted MDF and lacquered glass. Warm cove lighting and marble flooring complete this timeless sanctuary.",
    clientGoals: [
      "Create a luxurious yet calming master retreat",
      "Integrate hidden storage without compromising aesthetics",
      "Use premium materials with gold accent detailing",
    ],
    designProcess: [
      "Client consultation & mood board development",
      "3D visualization with material sampling",
      "Technical elevation drawings & CNC specifications",
      "Material procurement & on-site execution oversight",
    ],
    materials: [
      { name: "CNC Cutting in MDF" },
      { name: "Taper Veneer" },
      { name: "Fluted MDF" },
      { name: "Lacquered Glass" },
      { name: "Marble Flooring" },
    ],
    budget: [
      { label: "Furniture & Fixtures", amount: 850000 },
      { label: "Wall Treatments", amount: 420000 },
      { label: "Lighting & Electrical", amount: 180000 },
    ],
    testimonial: {
      quote: "The attention to detail in every panel and finish exceeded our expectations. A truly bespoke bedroom experience.",
      author: "Private Client",
      role: "Residential Homeowner",
    },
    year: "2024",
    location: "Amritsar, India",
    featured: true,
  },
  {
    id: "2",
    slug: "master-bedroom-2",
    title: "Master Bedroom Design — II",
    subtitle: "Warm Terracotta & Curved Elegance",
    category: "Bedrooms",
    tags: ["Residential", "Bedrooms", "Curved MDF", "Terracotta"],
    image: "/portfolio/master-bedroom-2.webp",
    gallery: ["/portfolio/master-bedroom-2.webp"],
    description:
      "An opulent master suite featuring curved MDF with Duco finish, chevron taper veneer, grooved MDF panels, and a terracotta upholstered bed. The design balances warmth with sculptural wall treatments and integrated profile lighting.",
    clientGoals: [
      "Bold feature wall with curved architectural elements",
      "Warm color palette with terracotta accents",
      "Seamless TV unit integration with hidden storage",
    ],
    designProcess: [
      "Space planning & furniture layout optimization",
      "Custom furniture design with technical drawings",
      "Material board presentation & client approval",
      "Phased execution with quality checkpoints",
    ],
    materials: [
      { name: "Curved MDF with Duco Finish" },
      { name: "Taper Veneer Chevron" },
      { name: "Grooved MDF Panels" },
      { name: "Plywood + Mica TV Unit" },
      { name: "Terracotta Upholstery" },
    ],
    year: "2024",
    location: "Amritsar, India",
    featured: true,
  },
  {
    id: "3",
    slug: "guest-bedroom",
    title: "Guest Bedroom Design",
    subtitle: "Refined Hospitality & Comfort",
    category: "Bedrooms",
    tags: ["Residential", "Bedrooms", "Hospitality", "Marble"],
    image: "/portfolio/guest-bedroom.webp",
    gallery: ["/portfolio/guest-bedroom.webp"],
    description:
      "A guest bedroom designed for five-star hospitality — full-height grid-patterned bed back, lacquered glass with wood fluting, tile TV panel with integrated lighting, and glass shutter storage. Every detail speaks understated luxury.",
    clientGoals: [
      "Hotel-quality guest experience in a residential setting",
      "Neutral palette with warm accent lighting",
      "Maximum storage with minimal visual clutter",
    ],
    designProcess: [
      "Hospitality standards research & benchmarking",
      "Lighting design for layered ambiance",
      "Custom headboard & TV wall engineering",
      "Final styling & accessory curation",
    ],
    materials: [
      { name: "Full Height Bed Back Upholstery" },
      { name: "Lacquered Glass & Wood Fluting" },
      { name: "Tile TV Panel" },
      { name: "Glass Shutters" },
      { name: "Marble Flooring" },
    ],
    year: "2024",
    location: "Amritsar, India",
    featured: true,
  },
  {
    id: "4",
    slug: "kids-bedroom",
    title: "Kid's Bedroom Design",
    subtitle: "Whimsical Wonder & Functional Play",
    category: "Bedrooms",
    tags: ["Residential", "Bedrooms", "Kids Room"],
    image: "/portfolio/kids-bedroom.webp",
    gallery: ["/portfolio/kids-bedroom.webp"],
    description:
      "A magical children's bedroom featuring arched MDF fluting with moon & stars lighting, a teddy bear mirror, circular open storage with integrated sitting area, and a dedicated study zone — where imagination meets intelligent design.",
    clientGoals: [
      "Create an inspiring, age-appropriate environment",
      "Dedicated study and play zones",
      "Safe, durable materials with playful aesthetics",
    ],
    designProcess: [
      "Child psychology-informed space planning",
      "Custom themed element design (mirror, lighting)",
      "Safety-first material & edge selection",
      "Interactive 3D preview with family approval",
    ],
    materials: [
      { name: "MDF Fluting with Duco Paint" },
      { name: "MDF Cartoon Mirror" },
      { name: "Open Storage & Sitting Area" },
      { name: "Veneer Finish Cabinets" },
      { name: "Marble Flooring" },
    ],
    year: "2024",
    location: "Amritsar, India",
    featured: false,
  },
  {
    id: "5",
    slug: "md-office",
    title: "M.D. Office Design",
    subtitle: "Executive Authority & Refined Comfort",
    category: "Office Spaces",
    tags: ["Commercial", "Office Spaces", "Onyx", "Traventino"],
    image: "/portfolio/md-office.webp",
    gallery: ["/portfolio/md-office.webp"],
    description:
      "A commanding executive office featuring an onyx-top desk, Traventino tile feature walls, wooden flutings, geometric MDF cabinet facades, and a lounge area with terracotta velvet seating — where leadership meets luxury.",
    clientGoals: [
      "Project authority and professionalism",
      "Separate executive desk and lounge meeting zones",
      "Premium natural stone and wood finishes",
    ],
    designProcess: [
      "Brand identity alignment & space audit",
      "Executive furniture custom design",
      "Acoustic & lighting optimization",
      "Phased installation with minimal downtime",
    ],
    materials: [
      { name: "Traventino Tile" },
      { name: "Onyx Table Top" },
      { name: "MDF Geometric Cabinets" },
      { name: "Wooden Flutings" },
      { name: "Terracotta Velvet" },
    ],
    budget: [
      { label: "Executive Furniture", amount: 1200000 },
      { label: "Wall Treatments", amount: 680000 },
      { label: "Lighting & AV", amount: 320000 },
    ],
    year: "2024",
    location: "Amritsar, India",
    featured: true,
  },
  {
    id: "6",
    slug: "elevation-design-modern",
    title: "Elevation Design — Modern Villa",
    subtitle: "Architectural Exterior Excellence",
    category: "Luxury Villas",
    tags: ["Luxury Villas", "Architecture", "Exterior"],
    image: "/portfolio/modern-villa.webp",
    gallery: ["/portfolio/modern-villa.webp"],
    description:
      "Modern luxury villa elevation featuring natural stone cladding, horizontal wood-slat ceilings, glass balustrades, integrated landscape lighting, and multi-angle architectural renders — a complete exterior design vision.",
    clientGoals: [
      "Striking modern facade with natural materials",
      "Integrated landscape and lighting design",
      "Multi-perspective visualization for approval",
    ],
    designProcess: [
      "Site analysis & orientation study",
      "Facade material selection & sampling",
      "3D exterior rendering from multiple angles",
      "Technical elevation drawings for execution",
    ],
    materials: [
      { name: "Natural Stone Cladding" },
      { name: "Horizontal Wood Slats" },
      { name: "Glass Balustrades" },
      { name: "Integrated Landscape Lighting" },
    ],
    year: "2024",
    location: "India",
    featured: false,
  },
  {
    id: "7",
    slug: "bonsai-the-all-inclusive-neighbourhood-hub",
    title: "Bonsai The All Inclusive Neighbourhood Hub",
    subtitle: "A mixed-use community destination shaped around inclusive living",
    category: "Commercial",
    tags: ["Commercial", "Community", "Master Planning", "Retail"],
    image: "/ProjectBonsai/thumb.webp",
    gallery: ["/ProjectBonsai/thumb.webp", "/ProjectBonsai/ground-floor.webp"],
    planImage: "/ProjectBonsai/ground-floor.webp",
    description:
      "Bonsai is an inclusive neighbourhood hub designed as a vibrant mixed-use destination where retail, community, and everyday life meet in a fluid urban experience. The concept combines clarity of circulation, flexible public spaces, and a warm architectural language to make the project feel welcoming and memorable.",
    clientGoals: [
      "Create a welcoming neighbourhood hub with strong civic identity",
      "Blend retail, community, and shared spaces in a cohesive layout",
      "Present a clear and expressive ground floor experience",
    ],
    designProcess: [
      "Concept planning & site zoning",
      "Ground floor circulation and public realm design",
      "Visual storytelling with plan-based presentation",
      "3D model development for spatial exploration",
    ],
    materials: [
      { name: "Conceptual Retail Planning" },
      { name: "Community Focused Programming" },
      { name: "Ground Floor Circulation" },
      { name: "Spatial Identity Design" },
    ],
    year: "2025",
    location: "India",
    featured: true,
  },
];

export function getProjectBySlug(slug: string) {
  return projects.find((p) => p.slug === slug);
}

export function getFeaturedProjects() {
  return projects.filter((p) => p.featured);
}
