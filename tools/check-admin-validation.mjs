import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const moduleFrom = async (file) => {
  const result = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  return import('data:text/javascript;base64,' + Buffer.from(result.outputText).toString('base64'));
};
const { galleryIssues, validGallerySlug, newGallerySlug } = await moduleFrom('src/components/admin/galleryValidation.ts');
const { parseContent } = await moduleFrom('src/lib/admin/content.ts');
const content = JSON.parse(fs.readFileSync('content/projects.json', 'utf8'));
assert.equal(parseContent(content).projects.length, content.projects.length);
const project = { ...structuredClone(content.projects[0]), title: 'טסט', slug: 'טסט', specs: [{label: 'טסט', value: ''}], credits: [{label: 'טסט', value: ''}] };
assert.equal(galleryIssues(project).length, 3);
assert.throws(() => parseContent({...content, projects: [...content.projects, project]}), /מזהה לא תקין/);
project.slug = newGallerySlug();
assert.ok(validGallerySlug(project.slug));
project.specs = [];
project.credits = [];
assert.deepEqual(galleryIssues(project), []);
assert.equal(parseContent({...content, projects: [...content.projects, project]}).projects.length, content.projects.length + 1);
assert.equal(validGallerySlug('../test'), false);
assert.equal(validGallerySlug('טסט'), false);
const incomplete = { ...project, title: '', subtitle: '', excerpt: '', body: [], specs: [{label: 'חזיתות', value: ''}], credits: [{label: '', value: 'שם הצלם'}], images: project.images.map(image => ({...image, alt: ''})) };
const draft = {...content, projects: [incomplete], heroSlides: [{file: incomplete.images[0].file, alt: ''}]};
assert.throws(() => parseContent(draft), /שם הגלריה/);
const accepted = parseContent(draft, true).projects[0];
assert.equal(accepted.title, 'גלריה ללא שם');
assert.equal(accepted.subtitle, '');
assert.equal(accepted.specs[0].label, 'חזיתות');
assert.equal(accepted.specs[0].value, '');
assert.equal(accepted.credits[0].value, 'שם הצלם');
assert.equal(accepted.images[0].alt, 'גלריה ללא שם');
assert.throws(() => parseContent({...draft, projects: [{...incomplete, slug: '../unsafe'}]}, true), /מזהה לא תקין/);
assert.throws(() => parseContent({...draft, projects: [{...incomplete, images: []}]}, true), /לפחות תמונה/);
assert.throws(() => parseContent({...draft, projects: [{...incomplete, images: [{file: '../unsafe.webp', alt: ''}]}]}, true), /שם קובץ לא תקין/);
console.log('PASS: strict validation, confirmed incomplete content, preserved partial rows, safe fallbacks and protected paths');
const framed = structuredClone(content);
framed.projects[0].coverFraming = { x: 15, y: 80, zoom: 1.75 };
assert.deepEqual(parseContent(framed).projects[0].coverFraming, framed.projects[0].coverFraming);
for (const invalid of [{x: -1, y: 50, zoom: 1}, {x: 50, y: 101, zoom: 1}, {x: 50, y: 50, zoom: 4}, {x: 50, y: 50, zoom: NaN}]) {
  framed.projects[0].coverFraming = invalid;
  assert.throws(() => parseContent(framed, true), /התאמת תמונה/);
}
console.log('PASS: cover zoom and position persist; invalid framing is rejected');
