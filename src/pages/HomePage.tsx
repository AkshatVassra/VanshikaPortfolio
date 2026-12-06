import { Helmet } from "react-helmet-async";
import { HeroSection } from "@/components/hero/HeroSection";
import { MarqueeBand } from "@/components/sections/MarqueeBand";
import { ManifestoSection } from "@/components/sections/ManifestoSection";
import { WorkSection } from "@/components/sections/WorkSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { ToolkitSection } from "@/components/sections/ToolkitSection";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";

export default function HomePage() {
  return (
    <>
      <Helmet>
        <title>Vanshika Batra — Interior Designer, Dubai</title>
        <meta
          name="description"
          content="Luxury interior design portfolio of Vanshika Batra — residential, commercial and hospitality spaces that blend elegance, function and emotion."
        />
      </Helmet>
      <HeroSection />
      <MarqueeBand />
      <ManifestoSection />
      <WorkSection />
      <ServicesSection />
      <AboutSection />
      <ToolkitSection />
      <TestimonialsSection />
    </>
  );
}
