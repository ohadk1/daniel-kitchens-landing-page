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
assert.equal(parseContent(content).projects.length, 12);
const project = { ...structuredClone(content.projects[0]), title: 'טסט', slug: 'טסט', specs: [{label: 'טסט', value: ''}], credits: [{label: 'טסט', value: ''}] };
assert.equal(galleryIssues(project).length, 3);
assert.throws(() => parseContent({...content, projects: [...content.projects, project]}), /מזהה לא תקין/);
project.slug = newGallerySlug();
assert.ok(validGallerySlug(project.slug));
project.specs = [];
project.credits = [];
assert.deepEqual(galleryIssues(project), []);
assert.equal(parseContent({...content, projects: [...content.projects, project]}).projects.length, 13);
assert.equal(validGallerySlug('../test'), false);
assert.equal(validGallerySlug('טסט'), false);
console.log('PASS: existing content, Hebrew slug, incomplete rows, generated slug and corrected gallery validation');
