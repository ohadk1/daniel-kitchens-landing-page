export const galleryGridClass = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 lg:grid-flow-dense auto-rows-[240px] sm:auto-rows-[280px] lg:auto-rows-[300px] gap-4 lg:gap-6';

export function gallerySpanClass(projects: { span?: string }[], index: number) {
  const project = projects[index];
  if (project.span === 'wide') return 'lg:col-span-2';
  if (project.span === 'tall') return 'lg:row-span-2';
  return '';
}
