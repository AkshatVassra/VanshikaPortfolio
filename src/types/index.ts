export type ProjectCategory =
  | "Residential"
  | "Luxury Villas"
  | "Commercial"
  | "Hospitality"
  | "Office Spaces"
  | "Modular Kitchens"
  | "Living Rooms"
  | "Bedrooms";

export interface Project {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  tags: string[];
  image: string;
  gallery: string[];
  planImage?: string;
  modelUrl?: string;
  beforeImage?: string;
  afterImage?: string;
  description: string;
  clientGoals: string[];
  designProcess: string[];
  materials: { name: string; image?: string }[];
  budget?: { label: string; amount: number }[];
  testimonial?: { quote: string; author: string; role: string };
  year: string;
  location: string;
  featured: boolean;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  icon: string;
  features: string[];
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  quote: string;
  rating: number;
  image?: string;
  videoUrl?: string;
}

export interface Award {
  id: string;
  year: string;
  title: string;
  organization: string;
  type: "certification" | "award" | "publication" | "feature";
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  image: string;
  author: string;
  publishedAt: string;
  readTime: number;
}

export interface Lead {
  name: string;
  email: string;
  phone: string;
  projectType: string;
  budget: string;
  message: string;
  preferredDate?: string;
}
