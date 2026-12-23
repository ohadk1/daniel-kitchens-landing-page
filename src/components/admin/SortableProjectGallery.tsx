'use client';

import { useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { DndContext, DragOverlay, PointerSensor, KeyboardSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, useSortable, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Pencil, Trash2, SlidersHorizontal } from 'lucide-react';
import type { StoredProject } from '@/lib/admin/content';
import ProjectCardVisual from '@/components/gallery/ProjectCardVisual';
import { galleryGridClass, gallerySpanClass } from '@/components/gallery/galleryLayout';
import { Button, IconButton } from './ui';

type Props = {
  projects: StoredProject[];
  previews: Record<string, string>;
  onChange: (projects: StoredProject[]) => void;
  onEdit: (index: number) => void;
  onRemove: (index: number) => void;
};

function visual(project: StoredProject, previews: Props['previews']) {
  return {
    title: project.title || 'גלריה ללא שם', subtitle: project.subtitle,
    coverImage: previews[project.cover] ?? `/images/${project.cover}`,
    coverAlt: project.images.find((image) => image.file === project.cover)?.alt || project.title,
    coverFraming: project.coverFraming,
  };
}

function Category({ index, ...props }: Props & { index: number }) {
  const project = props.projects[index];
  const [adjusting, setAdjusting] = useState(false);
  const cardRef = useRef<HTMLButtonElement>(null);
  const [previewRatio, setPreviewRatio] = useState(4 / 3);
  const openAdjustment = () => {
    const bounds = cardRef.current?.getBoundingClientRect();
    if (bounds?.height) setPreviewRatio(bounds.width / bounds.height);
    setAdjusting(true);
  };
  const framing = project.coverFraming ?? { x: 50, y: 50, zoom: 1 };
  const setFraming = (next: typeof framing) => props.onChange(props.projects.map((entry, i) =>
    i === index ? { ...entry, coverFraming: next } : entry));
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: project.slug });
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition, opacity: isDragging ? 0.25 : 1 }}
      className={`group relative isolate overflow-hidden rounded-2xl bg-kitchen-deep ${gallerySpanClass(props.projects, index)}`}>
      <button ref={cardRef} type="button" onClick={() => props.onEdit(index)} aria-label={`עריכת ${project.title || 'גלריה חדשה'}`}
        className="relative block h-full w-full text-start">
        {project.cover ? <ProjectCardVisual project={visual(project, props.previews)} /> : <span className="block p-6">{project.title || 'גלריה חדשה — הוספת תמונות'}</span>}
      </button>
      <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 bg-gradient-to-b from-black/60 to-transparent p-3 pb-8">
        <span className="rounded-lg bg-white/95 px-2 py-1 text-xs text-kitchen-ink">{index + 1} · {project.images.length} תמונות</span>
        <div className="flex gap-2">
          <IconButton ref={setActivatorNodeRef} {...attributes} {...listeners} label={`גרירת קטגוריית ${project.title}`}
            className="touch-none cursor-grab active:cursor-grabbing"><GripVertical className="h-4 w-4" /></IconButton>
          <IconButton label={`עריכת ${project.title}`} onClick={() => props.onEdit(index)}><Pencil className="h-4 w-4" /></IconButton>
          <IconButton label={`התאמת תמונת ${project.title}`} aria-expanded={adjusting} onClick={openAdjustment}><SlidersHorizontal className="h-4 w-4" /></IconButton>
          <IconButton label={`מחיקת ${project.title}`} className="text-red-700" onClick={() => props.onRemove(index)}><Trash2 className="h-4 w-4" /></IconButton>
        </div>
      </div>
      <label className="absolute top-16 start-3 flex items-center gap-2 rounded-xl bg-white/95 px-2.5 py-1.5 text-xs text-kitchen-ink shadow-sm">
        גודל הכרטיס
        <select
          aria-label={`גודל הכרטיס של ${project.title || 'גלריה חדשה'}`}
          value={project.span ?? 'normal'}
          onChange={(event) => {
            const value = event.target.value;
            props.onChange(props.projects.map((entry, i) => i === index
              ? { ...entry, span: value === 'wide' || value === 'tall' ? value : undefined }
              : entry));
          }}
          className="min-w-24 rounded-lg border border-kitchen-line bg-white px-2 py-1.5 text-sm outline-none focus:border-kitchen-wood"
        >
          <option value="normal">מלבן רגיל</option>
          <option value="wide">רחב — לרוחב</option>
          <option value="tall">גבוה — לאורך</option>
        </select>
      </label>
      <Dialog.Root open={adjusting} onOpenChange={setAdjusting}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[100] bg-black/65 backdrop-blur-sm" />
          <Dialog.Content dir="rtl" className="fixed top-1/2 left-1/2 z-[101] max-h-[92svh] w-[calc(100%-2rem)] max-w-6xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-kitchen-light p-4 shadow-2xl sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <Dialog.Title className="font-display text-lg text-kitchen-ink">התאמת תמונת {project.title}</Dialog.Title>
              <Dialog.Close asChild><Button>סיום</Button></Dialog.Close>
            </div>
            <Dialog.Description className="mb-4 text-sm text-kitchen-muted">הזיזו והגדילו את התמונה בעזרת הפקדים. המסגרת מוצגת באותן פרופורציות כמו הכרטיס שבחרתם, בלי פקדים שמסתירים אותה.</Dialog.Description>
            <div className="grid items-center gap-5 md:grid-cols-[minmax(0,1fr)_250px]">
              <div className="flex min-w-0 justify-center rounded-xl bg-kitchen-section p-2">
                <div className="relative overflow-hidden rounded-xl bg-kitchen-deep"
                  style={{ aspectRatio: previewRatio, width: `min(100%, ${58 * previewRatio}svh)` }}>
                  {project.cover && <ProjectCardVisual project={visual(project, props.previews)} />}
                </div>
              </div>
              <div className="space-y-5 rounded-xl bg-white p-4 text-sm text-kitchen-ink">
                {([
                  ['zoom', 'הגדלה והקטנה', 0.5, 3, 0.05],
                  ['x', 'ימינה ושמאלה', 0, 100, 1],
                  ['y', 'למעלה ולמטה', 0, 100, 1],
                ] as const).map(([key, label, min, max, step]) => (
                  <label key={key} className="block">
                    <span className="mb-2 flex items-center justify-between gap-2">
                      <span>{label}</span>
                      <output dir="ltr">{Math.round(key === 'zoom' ? framing[key] * 100 : framing[key])}%</output>
                    </span>
                    <input type="range" dir="ltr" aria-label={`${label} — ${project.title}`} min={min} max={max} step={step}
                      value={framing[key]} onChange={(event) => setFraming({ ...framing, [key]: Number(event.target.value) })}
                      className="h-6 w-full accent-kitchen-wood" />
                  </label>
                ))}
                <Button onClick={() => setFraming({ x: 50, y: 50, zoom: 1 })} className="w-full">איפוס למצב המקורי</Button>
                <p className="text-xs text-kitchen-muted">בסיום לחצו על „שמירה ופרסום” במסך הראשי.</p>
              </div>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </li>
  );
}

export default function SortableProjectGallery(props: Props) {
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const active = props.projects.find((project) => project.slug === activeSlug);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter}
      accessibility={{ screenReaderInstructions: { draggable: 'לחצו רווח להרמה, חצים להזזה, רווח להנחה או Escape לביטול.' } }}
      onDragStart={({ active }) => setActiveSlug(String(active.id))} onDragCancel={() => setActiveSlug(null)}
      onDragEnd={({ active, over }) => {
        setActiveSlug(null);
        if (!over || active.id === over.id) return;
        const from = props.projects.findIndex((project) => project.slug === active.id);
        const to = props.projects.findIndex((project) => project.slug === over.id);
        if (from >= 0 && to >= 0) props.onChange(arrayMove(props.projects, from, to));
      }}>
      <SortableContext items={props.projects.map((project) => project.slug)} strategy={rectSortingStrategy}>
        <ul className={`mt-4 ${galleryGridClass}`}>
          {props.projects.map((project, index) => <Category key={project.slug} {...props} index={index} />)}
        </ul>
      </SortableContext>
      <DragOverlay>
        {active && <div className="relative h-60 overflow-hidden rounded-2xl bg-kitchen-deep shadow-2xl ring-4 ring-kitchen-wood">
          {active.cover ? <ProjectCardVisual project={visual(active, props.previews)} /> : active.title || 'גלריה חדשה'}
        </div>}
      </DragOverlay>
    </DndContext>
  );
}
