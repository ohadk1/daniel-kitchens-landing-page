'use client';

import { useState } from 'react';
import { DndContext, DragOverlay, PointerSensor, KeyboardSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, useSortable, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Pencil, Trash2 } from 'lucide-react';
import type { StoredProject } from '@/lib/admin/content';
import ProjectCardVisual from '@/components/gallery/ProjectCardVisual';
import { galleryGridClass, gallerySpanClass } from '@/components/gallery/galleryLayout';
import { IconButton } from './ui';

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
  };
}

function Category({ index, ...props }: Props & { index: number }) {
  const project = props.projects[index];
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: project.slug });
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition, opacity: isDragging ? 0.25 : 1 }}
      className={`group relative isolate overflow-hidden rounded-2xl bg-kitchen-deep ${gallerySpanClass(props.projects, index)}`}>
      <button type="button" onClick={() => props.onEdit(index)} aria-label={`עריכת ${project.title || 'גלריה חדשה'}`}
        className="relative block h-full w-full text-start">
        {project.cover ? <ProjectCardVisual project={visual(project, props.previews)} /> : <span className="block p-6">{project.title || 'גלריה חדשה — הוספת תמונות'}</span>}
      </button>
      <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 bg-gradient-to-b from-black/60 to-transparent p-3 pb-8">
        <span className="rounded-lg bg-white/95 px-2 py-1 text-xs text-kitchen-ink">{index + 1} · {project.images.length} תמונות</span>
        <div className="flex gap-2">
          <IconButton ref={setActivatorNodeRef} {...attributes} {...listeners} label={`גרירת קטגוריית ${project.title}`}
            className="touch-none cursor-grab active:cursor-grabbing"><GripVertical className="h-4 w-4" /></IconButton>
          <IconButton label={`עריכת ${project.title}`} onClick={() => props.onEdit(index)}><Pencil className="h-4 w-4" /></IconButton>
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
