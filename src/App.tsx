import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { Preloader } from "@/components/ui/Preloader";
import { CustomCursor } from "@/components/ui/CustomCursor";
import HomePage from "./pages/HomePage";

// Secondary routes are split out so the home page loads only what it needs
const ProjectDetailsPage = lazy(() => import("./pages/ProjectDetailsPage"));
const BlogPage = lazy(() => import("./pages/BlogPage"));
const BlogPostPage = lazy(() => import("./pages/BlogPostPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const AIAssistantPage = lazy(() => import("./pages/AIAssistantPage"));

export default function App() {
  return (
    <>
      <CustomCursor />
      <Preloader />
      <Suspense fallback={<div className="min-h-screen bg-ink" />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/projects/:slug" element={<ProjectDetailsPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<BlogPostPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/ai-assistant" element={<AIAssistantPage />} />
        </Routes>
      </Suspense>
    </>
  );
}
