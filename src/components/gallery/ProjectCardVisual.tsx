import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import type { Project } from '@/data/projects';

export default function ProjectCardVisual({ project }: {
  project: Pick<Project, 'title' | 'subtitle' | 'coverImage' | 'coverAlt' | 'coverFraming'>;
}) {
  return <>
      <Image
        src={project.coverImage}
        unoptimized={project.coverImage.startsWith('blob:')}
        alt={project.coverAlt}
        fill
        loading="lazy"
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        quality={80}
        style={project.coverFraming ? {
          objectPosition: `${project.coverFraming.x}% ${project.coverFraming.y}%`,
          transformOrigin: `${project.coverFraming.x}% ${project.coverFraming.y}%`,
          transform: `scale(${project.coverFraming.zoom})`,
        } : undefined}
        className="object-cover"
      />

      {/* Scrim strength is constant at every breakpoint so the caption clears AA on any cover. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/90 from-0% via-black/65 via-35% to-transparent to-75%"
      />

      {/* RTL: the arrow points to the inline end, which is the left. */}
      <span
        aria-hidden="true"
        className="absolute top-4 end-4 grid h-9 w-9 place-items-center rounded-full bg-white/15 text-white opacity-0 backdrop-blur-sm transition-all duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        <ArrowLeft className="h-4 w-4" />
      </span>

      <div className="absolute inset-x-0 bottom-0 p-5 lg:p-6">
        <div className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:translate-y-2 lg:group-hover:translate-y-0 lg:group-focus-visible:translate-y-0">
          <h3 className="font-display text-xl text-white">{project.title}</h3>
          <p className="mt-1 text-sm text-white">{project.subtitle}</p>
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs text-white backdrop-blur-sm lg:opacity-0 lg:transition-opacity lg:duration-500 lg:group-hover:opacity-100 lg:group-focus-visible:opacity-100">
            לצפייה בפרויקט
            <ArrowLeft className="h-3 w-3" aria-hidden="true" />
          </span>
        </div>
      </div>
  </>;
}
