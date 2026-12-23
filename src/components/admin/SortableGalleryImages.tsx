'use client';

import { useState } from 'react';
import { DndContext, DragOverlay, PointerSensor, KeyboardSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, useSortable, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Star, Trash2 } from 'lucide-react';
import type { StoredImage } from '@/lib/admin/content';
import { IconButton, TextInput } from './ui';

type Props = {
  images: StoredImage[];
  cover: string;
  srcOf: (file: string) => string;
  onChange: (images: StoredImage[]) => void;
  onCover: (file: string) => void;
  onRemove: (index: number) => void;
};

function ImageCard({ image, index, ...props }: Props & { image: StoredImage; index: number }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: image.file });
  return (
    <li ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition, opacity: isDragging ? 0.3 : 1 }}
      className={`min-w-0 overflow-hidden rounded-2xl bg-white shadow-sm ${index === 0 ? 'sm:col-span-2' : ''}`}>
      <div className={`relative aspect-[4/3] bg-kitchen-section ${index === 0 ? 'sm:aspect-[16/9]' : ''}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- supports local blob previews */}
        <img src={props.srcOf(image.file)} alt={image.alt} draggable={false} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 bg-gradient-to-b from-black/60 to-transparent p-3 pb-8">
          <span className="rounded-lg bg-white/95 px-2 py-1 text-xs text-kitchen-ink">
            {index + 1}{index === 0 ? ' · תמונה ראשונה' : ''}
          </span>
          <div className="flex gap-2">
            <IconButton label={`גרירת תמונה ${index + 1}`} ref={setActivatorNodeRef} {...attributes} {...listeners}
              className="touch-none cursor-grab active:cursor-grabbing">
              <GripVertical className="h-4 w-4" />
            </IconButton>
            <IconButton label={props.cover === image.file ? 'זו תמונת השער' : 'הגדרה כתמונת שער'} onClick={() => props.onCover(image.file)}
              className={props.cover === image.file ? 'text-kitchen-wood' : ''}>
              <Star className="h-4 w-4" fill={props.cover === image.file ? 'currentColor' : 'none'} />
            </IconButton>
            <IconButton label={`מחיקת תמונה ${index + 1}`} className="text-red-700" onClick={() => props.onRemove(index)}>
              <Trash2 className="h-4 w-4" />
            </IconButton>
          </div>
        </div>
      </div>
      <div className="space-y-2 p-3">
        <TextInput value={image.alt} placeholder="מה רואים בתמונה" aria-label={`תיאור תמונה ${index + 1}`}
          onChange={(event) => props.onChange(props.images.map((entry, i) => i === index ? { ...entry, alt: event.target.value } : entry))} />
        <div className="flex gap-2">
          <IconButton label={`הקדמת תמונה ${index + 1}`} disabled={index === 0} onClick={() => props.onChange(arrayMove(props.images, index, index - 1))}>↑</IconButton>
          <IconButton label={`איחור תמונה ${index + 1}`} disabled={index === props.images.length - 1} onClick={() => props.onChange(arrayMove(props.images, index, index + 1))}>↓</IconButton>
          {props.cover === image.file && <span className="self-center text-xs text-kitchen-wood">תמונת שער</span>}
        </div>
      </div>
    </li>
  );
}

export default function SortableGalleryImages(props: Props) {
  const [activeFile, setActiveFile] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter}
      accessibility={{ screenReaderInstructions: { draggable: 'לחצו רווח להרמה, חצים להזזה, רווח להנחה או Escape לביטול.' } }}
      onDragStart={({ active }) => setActiveFile(String(active.id))}
      onDragCancel={() => setActiveFile(null)}
      onDragEnd={({ active, over }) => {
        setActiveFile(null);
        if (!over || active.id === over.id) return;
        const from = props.images.findIndex((image) => image.file === active.id);
        const to = props.images.findIndex((image) => image.file === over.id);
        if (from >= 0 && to >= 0) props.onChange(arrayMove(props.images, from, to));
      }}>
      <SortableContext items={props.images.map((image) => image.file)} strategy={rectSortingStrategy}>
        <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-6">
          {props.images.map((image, index) => <ImageCard key={image.file} {...props} image={image} index={index} />)}
        </ul>
      </SortableContext>
      <DragOverlay>
        {activeFile ? (
          // eslint-disable-next-line @next/next/no-img-element -- supports blob previews
          <img src={props.srcOf(activeFile)} alt="" draggable={false} className="h-full max-h-72 w-full rounded-2xl object-cover shadow-2xl ring-4 ring-kitchen-wood" />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
