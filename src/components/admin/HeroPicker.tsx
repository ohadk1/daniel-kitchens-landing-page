'use client';

import { useMemo, useState } from 'react';
import { DndContext, DragOverlay, PointerSensor, KeyboardSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, useSortable, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import { hero } from '@/data/content';
import type { StoredContent, StoredImage } from '@/lib/admin/content';
import { IconButton } from './ui';

function SlideCard({ slide, index, count, src, onMove, onRemove, onPreview }: {
  slide: StoredImage; index: number; count: number; src: string;
  onMove: (to: number) => void; onRemove: () => void; onPreview: () => void;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: slide.file });
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition, opacity: isDragging ? 0.3 : 1 }} className="min-w-0 overflow-hidden rounded-2xl bg-white shadow-sm">
      <div className="relative aspect-video">
        <button type="button" onClick={onPreview} className="absolute inset-0 h-full w-full" aria-label={`תצוגה מקדימה של שקופית ${index + 1}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- supports blob previews */}
          <img src={src} alt={slide.alt} draggable={false} className="h-full w-full object-cover" />
        </button>
        <span className="pointer-events-none absolute top-2 right-2 rounded-lg bg-white/95 px-2 py-1 text-xs">{index + 1}{index === 0 ? ' · ראשונה באתר' : ''}</span>
        <IconButton ref={setActivatorNodeRef} {...attributes} {...listeners} label={`גרירת שקופית ${index + 1}`} className="absolute top-2 left-2 touch-none cursor-grab active:cursor-grabbing">
          <GripVertical className="h-4 w-4" />
        </IconButton>
      </div>
      <div className="p-3">
        <p className="truncate text-xs text-kitchen-muted">{slide.alt}</p>
        <div className="mt-2 flex gap-2">
          <IconButton label={`הקדמת שקופית ${index + 1}`} disabled={index === 0} onClick={() => onMove(index - 1)}>↑</IconButton>
          <IconButton label={`איחור שקופית ${index + 1}`} disabled={index === count - 1} onClick={() => onMove(index + 1)}>↓</IconButton>
          <IconButton label={`הסרת שקופית ${index + 1} מראש הדף`} disabled={count === 1} onClick={onRemove} className="ms-auto text-red-700">✕</IconButton>
        </div>
      </div>
    </li>
  );
}

/** Chooses which frames run in the slideshow at the top of the home page. Only frames
 *  that already belong to a gallery can be picked, plus the dedicated `hero-*` files. */
export default function HeroPicker({
  content,
  previews,
  onChange,
}: {
  content: StoredContent;
  previews: Record<string, string>;
  onChange: (slides: StoredImage[]) => void;
}) {
  const chosen = content.heroSlides;
  const [previewFile, setPreviewFile] = useState<string | null>(null);
  const [activeFile, setActiveFile] = useState<string | null>(null);
  const preview = chosen.find((slide) => slide.file === previewFile) ?? chosen[0];
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const candidates = useMemo(
    () =>
      content.projects.flatMap((project) =>
        project.images.map((image) => ({
          file: image.file,
          title: project.title,
          alt: image.alt,
        })),
      ),
    [content.projects],
  );

  /* Slides added before this panel existed point at hero-*.webp files that are not in
     any gallery. They stay listed so they can be removed, just not re-added. */
  const orphans = chosen.filter((slide) => !candidates.some((c) => c.file === slide.file));

  const srcOf = (file: string) => previews[file] ?? `/images/${file}`;
  const isChosen = (file: string) => chosen.some((slide) => slide.file === file);

  const toggle = (file: string, alt: string, title: string) => {
    if (isChosen(file)) {
      if (chosen.length === 1) return;
      onChange(chosen.filter((slide) => slide.file !== file));
      return;
    }
    onChange([...chosen, { file, alt: alt ? `${alt} — ${title}` : title }]);
  };

  const move = (index: number, to: number) => {
    if (to < 0 || to >= chosen.length) return;
    const next = [...chosen];
    const [slide] = next.splice(index, 1);
    next.splice(to, 0, slide);
    onChange(next);
  };

  return (
    <section className="mt-10">
      <h2 className="font-display text-lg text-kitchen-ink">תמונות ראש הדף</h2>
      <p className="mt-1 text-xs text-kitchen-muted">
        התמונות שמתחלפות בראש דף הבית. עדיף תמונות לרוחב — בראש הדף הן נפרשות על כל המסך.
      </p>

      <p className="mt-2 text-xs text-kitchen-muted">גררו בעזרת הידית לסידור השקופיות. הסדר כאן הוא סדר ההחלפה באתר. לחצו על תמונה לתצוגה מקדימה.</p>
      {preview && (
        <div className="relative mt-4 isolate flex aspect-[3/4] items-center justify-center overflow-hidden rounded-2xl bg-kitchen-charcoal sm:aspect-video">
          {/* eslint-disable-next-line @next/next/no-img-element -- supports blob previews */}
          <img src={srcOf(preview.file)} alt={preview.alt} className="absolute inset-0 -z-20 h-full w-full object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/55 to-black/35" />
          <div className="px-6 text-center text-white">
            <p className="text-xs">{hero.eyebrow}</p>
            <p className="mt-4 whitespace-pre-line font-display text-3xl font-bold sm:text-4xl">{hero.headline}</p>
          </div>
          <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
            {chosen.map((slide, index) => <button key={slide.file} type="button" onClick={() => setPreviewFile(slide.file)}
              aria-label={`הצגת שקופית ${index + 1}`} aria-pressed={slide.file === preview.file}
              className={`h-8 min-w-8 rounded-full px-2 text-xs ${slide.file === preview.file ? 'bg-white text-kitchen-ink' : 'bg-black/50 text-white'}`}>{index + 1}</button>)}
          </div>
        </div>
      )}
      <DndContext sensors={sensors} collisionDetection={closestCenter}
        accessibility={{ screenReaderInstructions: { draggable: 'לחצו רווח להרמה, חצים להזזה, רווח להנחה או Escape לביטול.' } }}
        onDragStart={({ active }) => setActiveFile(String(active.id))}
        onDragCancel={() => setActiveFile(null)}
        onDragEnd={({ active, over }) => {
          setActiveFile(null);
          if (!over || active.id === over.id) return;
          const from = chosen.findIndex((slide) => slide.file === active.id);
          const to = chosen.findIndex((slide) => slide.file === over.id);
          if (from >= 0 && to >= 0) onChange(arrayMove(chosen, from, to));
        }}>
        <SortableContext items={chosen.map((slide) => slide.file)} strategy={rectSortingStrategy}>
          <ol className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {chosen.map((slide, index) => <SlideCard key={slide.file} slide={slide} index={index} count={chosen.length}
              src={srcOf(slide.file)} onPreview={() => setPreviewFile(slide.file)}
              onMove={(to) => move(index, to)} onRemove={() => onChange(chosen.filter((_, i) => i !== index))} />)}
          </ol>
        </SortableContext>
        <DragOverlay>
          {activeFile ? (
            // eslint-disable-next-line @next/next/no-img-element -- supports blob previews
            <img src={srcOf(activeFile)} alt="" draggable={false} className="aspect-video w-full rounded-2xl object-cover shadow-2xl ring-4 ring-kitchen-wood" />
          ) : null}
        </DragOverlay>
      </DndContext>

      {orphans.length > 0 && (
        <p className="mt-2 text-xs text-kitchen-muted">
          {orphans.length === 1 ? 'שקופית אחת משתמשת' : `${orphans.length} שקופיות משתמשות`} בתמונה
          ייעודית שאינה חלק מגלריה. אפשר להסיר אותה, אך לא להוסיף אותה מחדש מכאן.
        </p>
      )}

      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-medium text-kitchen-ink">
          בחירת תמונות מהגלריות
        </summary>
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
          {candidates.map((candidate) => (
            <button
              key={candidate.file}
              type="button"
              onClick={() => toggle(candidate.file, candidate.alt, candidate.title)}
              aria-pressed={isChosen(candidate.file)}
              title={`${candidate.title} — ${candidate.alt}`}
              className={`relative overflow-hidden rounded-lg border-2 transition-colors ${
                isChosen(candidate.file) ? 'border-kitchen-wood' : 'border-transparent'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- blob previews cannot go through the image optimizer */}
              <img
                src={srcOf(candidate.file)}
                alt={`${candidate.title} — ${candidate.alt}`}
                className="aspect-[4/3] w-full bg-kitchen-section object-cover"
              />
            </button>
          ))}
        </div>
      </details>
    </section>
  );
}
