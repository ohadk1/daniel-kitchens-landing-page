'use client';

import { motion } from 'motion/react';
import { MessageCircle } from 'lucide-react';
import { useStillMotion } from '@/lib/useStillMotion';
import SectionReveal from '@/components/SectionReveal';
import ProjectCard from './ProjectCard';
import { fadeIn, fadeUp, stagger, viewportOnce } from '@/lib/animations';
import { gallery } from '@/data/content';
import { kitchenProjects } from '@/data/projects';
import { whatsappUrl } from '@/data/site';

import { galleryGridClass, gallerySpanClass } from './galleryLayout';

export default function ProjectGallery() {
  const reduced = useStillMotion();

  return (
    <section id="gallery" className="py-20 lg:py-28 bg-kitchen-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionReveal className="text-center">
          <h2 className="heading-rule heading-rule-center text-3xl sm:text-4xl lg:text-5xl text-kitchen-ink text-balance">
            {gallery.heading}
          </h2>
          <p className="mt-6 mx-auto max-w-2xl text-base sm:text-lg text-kitchen-muted text-balance">
            {gallery.subheading}
          </p>
        </SectionReveal>

        <motion.div
          variants={stagger(0.08)}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
          className={`mt-12 lg:mt-16 ${galleryGridClass}`}
        >
          {kitchenProjects.map((project, index) => (
            <motion.div
              key={project.slug}
              variants={reduced ? fadeIn : fadeUp}
              className={gallerySpanClass(kitchenProjects, index)}
            >
              <ProjectCard project={project} index={index} />
            </motion.div>
          ))}
        </motion.div>

        <SectionReveal className="mt-12 text-center">
          <p className="text-kitchen-muted">
            רוצים לראות עוד?{' '}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-medium text-kitchen-ink underline decoration-kitchen-wood decoration-2 underline-offset-4 transition-colors hover:decoration-kitchen-ink"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              דברו איתנו
            </a>
          </p>
        </SectionReveal>
      </div>

    </section>
  );
}
