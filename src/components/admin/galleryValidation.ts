import type { StoredProject } from '@/lib/admin/content';

export const validGallerySlug = (slug: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);

export function newGallerySlug() {
  return `gallery-${crypto.randomUUID().slice(0, 8)}`;
}

/** Explain incomplete rows while the owner is still editing the gallery. */
export function galleryIssues(project: StoredProject): string[] {
  const issues: string[] = [];
  if (!project.title.trim()) issues.push('יש למלא את שם הגלריה.');
  if (!validGallerySlug(project.slug)) {
    issues.push('כתובת הדף צריכה להיות באנגלית, למשל test. אפשר ליצור כתובת אוטומטית.');
  }
  if (!project.subtitle.trim()) issues.push('יש למלא כותרת משנה.');
  if (!project.excerpt.trim()) issues.push('יש למלא תיאור קצר.');
  if (!project.body.some((paragraph) => paragraph.trim())) issues.push('חסר תיאור מלא.');
  for (const [name, rows] of [['מפרט', project.specs], ['קרדיטים', project.credits ?? []]] as const) {
    rows.forEach((row, i) => {
      if (Boolean(row.label.trim()) !== Boolean(row.value.trim())) {
        issues.push(`בשורת ${name} ${i + 1} יש למלא גם שם וגם ערך, או למחוק את השורה אם אינה נחוצה.`);
      }
    });
  }
  if (!project.images.length) issues.push('יש להוסיף לפחות תמונה אחת.');
  project.images.forEach((image, i) => {
    if (!image.alt.trim()) issues.push(`יש למלא תיאור לתמונה ${i + 1}.`);
  });
  return issues;
}
