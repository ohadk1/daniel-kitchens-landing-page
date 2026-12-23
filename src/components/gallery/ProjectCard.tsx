import Link from 'next/link';
import ProjectCardVisual from './ProjectCardVisual';
import type { Project } from '@/data/projects';

interface Props {
  project: Project;
  index: number;
}

export default function ProjectCard({ project, index }: Props) {
  const count = project.images.length;

  return (
    <Link
      href={`/kitchens/${project.slug}`}
      data-index={index}
      aria-label={`${project.title} — ${project.subtitle}, ${count} תמונות`}
      className="group relative block h-full w-full overflow-hidden rounded-2xl bg-kitchen-deep text-start"
    >
      <ProjectCardVisual project={project} />
    </Link>
  );
}
