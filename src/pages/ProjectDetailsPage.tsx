import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import ProjectPageClient from "@/components/projects/ProjectPageClient";
import { getProjectBySlug } from "@/lib/data/projects";

export default function ProjectDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  
  if (!slug) return <div>Project Not Found</div>;

  const project = getProjectBySlug(slug);
  
  if (!project) return <div>Project Not Found</div>;

  return (
    <>
      <Helmet>
        <title>{project.title} | Vanshika Batra</title>
        <meta name="description" content={project.description} />
        <meta property="og:title" content={project.title} />
        <meta property="og:description" content={project.subtitle} />
        <meta property="og:image" content={project.image} />
      </Helmet>
      <ProjectPageClient slug={slug} />
    </>
  );
}
