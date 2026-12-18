import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, stat, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import {
  LibraryError,
  entryDirFor,
  handleEntries,
  handleEntry,
  handleExport,
  handleImage,
  handleSettings,
  isInside,
  readSettings,
  renderExportHtml,
  validateSettingsInput,
} from '../src/library.js';

const ENTRIES = [
  {
    id: 'entry-one',
    title: 'Alpha & <beta>',
    category: 'research',
    tags: ['design', 'notes'],
    summary: 'First summary',
    source: { type: 'rss', account: 'Desk', publishedAt: '2026-01-02T00:00:00.000Z', url: 'https://example.com/a' },
    ingestedAt: '2026-02-01T00:00:00.000Z',
    wordCount: 3,
  },
  {
    id: 'entry-two',
    title: 'Gamma',
    category: 'design',
    tags: ['design'],
    summary: 'Second summary',
    source: { type: 'rss', publishedAt: '2026-03-04T00:00:00.000Z' },
    ingestedAt: '2026-03-05T00:00:00.000Z',
    wordCount: 1,
  },
];

const PNG_BYTES = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9ZQmcAAAAASUVORK5CYII=',
  'base64',
);

async function makeLibrary() {
  const root = await mkdtemp(join(tmpdir(), 'content-library-test-'));
  const library = join(root, 'library');
  await mkdir(join(library, 'entries', 'entry-one', 'images'), { recursive: true });
  await mkdir(join(library, 'entries', 'entry-two'), { recursive: true });
  await writeFile(join(library, 'index.json'), JSON.stringify({ updatedAt: '2026-03-06T00:00:00.000Z', entries: ENTRIES }));
  await writeFile(join(library, 'entries', 'entry-one', 'meta.json'), JSON.stringify({
    keyPoints: ['point one'],
    actions: ['do one thing'],
    images: [{ file: 'images/cover.png' }],
  }));
  await writeFile(join(library, 'entries', 'entry-one', 'content.md'), '## 摘要\n\nintro\n\n## 原文\n\nHello original text.');
  await writeFile(join(library, 'entries', 'entry-one', 'images', 'cover.png'), PNG_BYTES);
  await writeFile(join(library, 'entries', 'entry-two', 'content.md'), '## 原文\n\nSecond body');
  return { root, library };
}

function settingsFor(library, exportDir = '') {
  return readSettings({ libraryDir: library, exportDir });
}

test('entryDirFor rejects traversal ids', () => {
  assert.equal(entryDirFor('/lib', '../etc'), null);
  assert.equal(entryDirFor('/lib', 'a/b'), null);
  assert.equal(entryDirFor('/lib', 'a\\b'), null);
  assert.equal(entryDirFor('/lib', '.'), null);
  assert.equal(entryDirFor('/lib', '..'), null);
  assert.ok(entryDirFor('/lib', 'entry-one').endsWith('entry-one'));
});

test('isInside treats dot-prefixed sibling names correctly', () => {
  const parent = resolve('/tmp/library');
  assert.equal(isInside(parent, resolve(parent, '..exports')), true);
  assert.equal(isInside(parent, resolve(parent, '..', 'outside')), false);
  assert.equal(isInside(parent, parent), true);
});

test('readSettings derives a sibling export directory', () => {
  const settings = readSettings({ libraryDir: '/data/library' });
  assert.equal(settings.libraryDir, resolve('/data', 'library'));
  assert.equal(settings.effectiveExportDir, resolve('/data', 'exports'));
  const custom = readSettings({ libraryDir: '/data/library', exportDir: '/tmp/out' });
  assert.equal(custom.effectiveExportDir, resolve('/tmp', 'out'));
});

test('handleEntries supports search, facets and filters', async () => {
  const { root, library } = await makeLibrary();
  try {
    const settings = settingsFor(library);
    const all = await handleEntries(settings, {});
    assert.equal(all.total, 2);
    assert.equal(all.matched, 2);
    assert.deepEqual(all.facets.categories.sort(), ['design', 'research']);

    const searched = await handleEntries(settings, { q: 'original' });
    assert.equal(searched.matched, 1);
    assert.equal(searched.entries[0].id, 'entry-one');

    const byTag = await handleEntries(settings, { tag: 'design' });
    assert.equal(byTag.matched, 2);

    const byDate = await handleEntries(settings, { from: '2026-03-01' });
    assert.equal(byDate.matched, 1);
    assert.equal(byDate.entries[0].id, 'entry-two');

    await assert.rejects(() => handleEntries(settings, { from: 'bad' }), error =>
      error instanceof LibraryError && error.reason === 'invalid-date');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('handleEntries reports an unconfigured library', async () => {
  await assert.rejects(() => handleEntries(readSettings({}), {}), error =>
    error instanceof LibraryError && error.reason === 'not-configured');
});

test('handleEntry returns detail fields and original text', async () => {
  const { root, library } = await makeLibrary();
  try {
    const detail = await handleEntry(settingsFor(library), 'entry-one');
    assert.equal(detail.entry.title, 'Alpha & <beta>');
    assert.deepEqual(detail.entry.keyPoints, ['point one']);
    assert.deepEqual(detail.entry.actions, ['do one thing']);
    assert.deepEqual(detail.entry.images, [{ file: 'images/cover.png' }]);
    assert.equal(detail.entry.original, 'Hello original text.');
    await assert.rejects(() => handleEntry(settingsFor(library), 'missing'), error =>
      error instanceof LibraryError && error.reason === 'entry-not-found');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('handleImage serves listed images only', async () => {
  const { root, library } = await makeLibrary();
  try {
    const settings = settingsFor(library);
    const image = await handleImage(settings, 'entry-one', 'images/cover.png');
    assert.equal(image.mediaType, 'image/png');
    assert.equal(Buffer.from(image.data, 'base64').equals(PNG_BYTES), true);
    await assert.rejects(() => handleImage(settings, 'entry-one', 'images/other.png'), error =>
      error instanceof LibraryError && error.reason === 'image-not-found');
    await assert.rejects(() => handleImage(settings, 'entry-one', '../entry-two/x.png'), error =>
      error instanceof LibraryError && error.reason === 'image-not-found');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('handleExport writes HTML and copies images outside the library', async () => {
  const { root, library } = await makeLibrary();
  try {
    const result = await handleExport(settingsFor(library), 'entry-one');
    assert.equal(result.id, 'entry-one');
    assert.equal(result.imageCount, 1);
    const html = await readFile(result.html, 'utf8');
    assert.match(html, /Alpha &amp; &lt;beta&gt;/);
    assert.match(html, /images\/cover\.png/);
    assert.match(html, /Hello original text\./);
    const copied = await readFile(join(result.directory, 'images', 'cover.png'));
    assert.equal(copied.equals(PNG_BYTES), true);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('handleExport refuses an export directory inside the library', async () => {
  const { root, library } = await makeLibrary();
  try {
    const settings = settingsFor(library, join(library, 'out'));
    await assert.rejects(() => handleExport(settings, 'entry-one'), error =>
      error instanceof LibraryError && error.reason === 'export-inside-library');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('handleExport never deletes a folder it did not create', async () => {
  const { root, library } = await makeLibrary();
  try {
    const settings = settingsFor(library);
    const exportRoot = settings.effectiveExportDir;
    const existing = join(exportRoot, 'entry-one');
    await mkdir(existing, { recursive: true });
    await writeFile(join(existing, 'keep.txt'), 'mine');

    const first = await handleExport(settings, 'entry-one');
    assert.equal(first.directory, join(exportRoot, 'entry-one-2'));
    assert.equal(await readFile(join(existing, 'keep.txt'), 'utf8'), 'mine');
    assert.equal((await stat(join(first.directory, 'article.html'))).isFile(), true);

    // A folder carrying our marker for this entry is reused on the next export.
    const second = await handleExport(settings, 'entry-one');
    assert.equal(second.directory, first.directory);
    assert.equal(await readFile(join(existing, 'keep.txt'), 'utf8'), 'mine');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('handleExport writes English HTML labels when asked', async () => {
  const { root, library } = await makeLibrary();
  try {
    const result = await handleExport(settingsFor(library), 'entry-one', 'en');
    const html = await readFile(result.html, 'utf8');
    assert.match(html, /<html lang="en">/);
    assert.match(html, /Original text/);
    assert.match(html, /Summary/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('an export directory junction pointing inside the library is rejected', async t => {
  const { root, library } = await makeLibrary();
  try {
    const target = join(library, 'out');
    await mkdir(target, { recursive: true });
    const link = join(root, 'exports-link');
    try {
      await symlink(target, link, 'junction');
    } catch (error) {
      t.skip('directory junction unavailable: ' + error.message);
      return;
    }
    await assert.rejects(
      () => validateSettingsInput({ libraryDir: library, exportDir: link }),
      error => error instanceof LibraryError && error.reason === 'export-inside-library',
    );
    await assert.rejects(
      () => handleExport(settingsFor(library, link), 'entry-one'),
      error => error instanceof LibraryError && error.reason === 'export-inside-library',
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('validateSettingsInput checks the directory and derived export path', async () => {
  const { root, library } = await makeLibrary();
  try {
    const ok = await validateSettingsInput({ libraryDir: library, exportDir: '' });
    assert.equal(ok.libraryDir, library);
    assert.equal(ok.effectiveExportDir, join(root, 'exports'));

    await assert.rejects(() => validateSettingsInput({ libraryDir: join(root, 'nope') }), error =>
      error instanceof LibraryError && error.reason === 'missing-dir');
    await assert.rejects(() => validateSettingsInput({ libraryDir: join(library, 'entries') }), error =>
      error instanceof LibraryError && error.reason === 'missing-index');
    await assert.rejects(() => validateSettingsInput({ libraryDir: library, exportDir: join(library, 'out') }), error =>
      error instanceof LibraryError && error.reason === 'export-inside-library');

    const settings = await handleSettings(readSettings({ libraryDir: library }));
    assert.equal(settings.configured, true);
    assert.equal(settings.problem, '');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('renderExportHtml escapes untrusted fields', () => {
  const html = renderExportHtml({
    id: 'x',
    title: '<script>alert(1)</script>',
    summary: 'a & b',
    tags: ['<tag>'],
    source: { url: 'javascript:alert(1)', account: '<acct>' },
    original: 'body <img onerror=x>',
    images: [],
  });
  assert.doesNotMatch(html, /<script>alert\(1\)<\/script>/);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(html, /javascript:alert/);
  assert.doesNotMatch(html, /body <img onerror=x>/);
});
