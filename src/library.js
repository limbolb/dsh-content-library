/**
 * Core of the local content library reader.
 *
 * Everything here is plain Node code (no Cordis / DSH imports) so the
 * behaviour can be unit-tested without a running Harness. `index.js` wires
 * this module to the authenticated Connection RPC.
 */
import { cp, mkdir, open, readFile, realpath, rm, stat, writeFile } from 'node:fs/promises';
import { basename, dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { homedir } from 'node:os';

export const RPC_CHANNEL = '/content-library';
export const INDEX_FILE = 'index.json';
export const ENTRIES_DIR = 'entries';

export const IMAGE_TYPES = new Map([
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.gif', 'image/gif'],
  ['.webp', 'image/webp'],
  ['.avif', 'image/avif'],
  ['.bmp', 'image/bmp'],
  ['.svg', 'image/svg+xml'],
]);

const MAX_INDEX_BYTES = 16 * 1024 * 1024;
const MAX_CONTENT_BYTES = 8 * 1024 * 1024;
const MAX_IMAGE_BYTES = 20 * 1024 * 1024;

export class LibraryError extends Error {
  constructor(reason, message, status = 500, details = {}) {
    super(message);
    this.name = 'LibraryError';
    this.reason = reason;
    this.status = status;
    this.details = details;
  }
}

function isMissing(error) {
  return !!error && (error.code === 'ENOENT' || error.code === 'ENOTDIR');
}

function textParam(value) {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.length > 0 ? String(value[0] ?? '') : '';
  return value === null || value === undefined ? '' : String(value);
}

function firstString(...values) {
  for (const value of values) {
    if (typeof value === 'string' && value.trim().length > 0) return value;
  }
  return '';
}

function cleanStrings(value) {
  return Array.isArray(value)
    ? value.filter(item => typeof item === 'string' && item.trim().length > 0)
    : [];
}

/** Expand `~` and resolve to an absolute path; empty input stays empty. */
export function normalizeDirectoryInput(value) {
  if (typeof value !== 'string') return '';
  let input = value.trim();
  if (!input) return '';
  if (input === '~') input = homedir();
  else if (input.startsWith('~/') || input.startsWith('~\\')) input = join(homedir(), input.slice(2));
  return resolve(input);
}

/** Read the raw config captured by the plugin and derive effective paths. */
export function readSettings(config) {
  const source = config && typeof config === 'object' ? config : {};
  const libraryDir = normalizeDirectoryInput(source.libraryDir);
  const exportDirInput = typeof source.exportDir === 'string' ? source.exportDir.trim() : '';
  const exportDir = normalizeDirectoryInput(exportDirInput);
  const effectiveExportDir = exportDir || (libraryDir ? resolve(dirname(libraryDir), 'exports') : '');
  return { libraryDir, exportDir, effectiveExportDir };
}

/** True when `child` equals `parent` or lives inside it (win32-aware). */
export function isInside(parent, child) {
  if (!parent || !child) return false;
  const rel = relative(parent, child);
  return rel === '' || (rel !== '..' && !rel.startsWith('..' + sep) && !isAbsolute(rel));
}

function pathsOverlap(left, right) {
  return isInside(left, right) || isInside(right, left);
}

/**
 * Resolve symlinks/junctions along a path that may not exist yet, so overlap
 * checks compare the real filesystem location rather than the spelling.
 */
async function realpathLoose(target) {
  const absolute = resolve(target);
  try {
    return await realpath(absolute);
  } catch (error) {
    if (!isMissing(error)) return absolute;
    const parent = dirname(absolute);
    if (parent === absolute) return absolute;
    return resolve(await realpathLoose(parent), basename(absolute));
  }
}

async function pathsOverlapReal(left, right) {
  return pathsOverlap(await realpathLoose(left), await realpathLoose(right));
}

async function statOptional(file) {
  try {
    return await stat(file);
  } catch (error) {
    if (isMissing(error)) return null;
    throw error;
  }
}

async function readJson(file, label) {
  const info = await statOptional(file);
  if (!info) throw new LibraryError('missing-index', `Missing ${label}: ${file}`, 404, { path: file });
  if (info.size > MAX_INDEX_BYTES) {
    throw new LibraryError('file-too-large', `${label} is too large to read: ${file}`, 413, { path: file });
  }
  let text;
  try {
    text = await readFile(file, 'utf8');
  } catch (error) {
    if (isMissing(error)) throw new LibraryError('missing-index', `Missing ${label}: ${file}`, 404, { path: file });
    throw new LibraryError('internal', `Could not read ${label}: ${error?.message ?? String(error)}`, 500, { path: file });
  }
  try {
    return JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);
  } catch {
    throw new LibraryError('invalid-index', `${label} is not valid JSON: ${file}`, 500, { path: file });
  }
}

async function readJsonOptional(file) {
  try {
    const value = await readJson(file, 'entry metadata');
    return value && typeof value === 'object' ? value : null;
  } catch {
    // A single malformed or missing meta.json must not hide the rest of the library.
    return null;
  }
}

async function readTextOptional(file, maxBytes = MAX_CONTENT_BYTES) {
  let handle;
  try {
    const info = await stat(file);
    if (info.size > maxBytes) {
      handle = await open(file, 'r');
      const buffer = Buffer.alloc(maxBytes);
      await handle.read(buffer, 0, maxBytes, 0);
      return buffer.toString('utf8');
    }
    return await readFile(file, 'utf8');
  } catch {
    return '';
  } finally {
    if (handle) await handle.close().catch(() => {});
  }
}

/** `entries/<id>` for a safe id, or null when the id could escape the folder. */
export function entryDirFor(libraryRoot, id) {
  if (!libraryRoot || typeof id !== 'string' || id.length === 0) return null;
  if (id === '.' || id === '..' || id.includes('/') || id.includes('\\') || id.includes('\0')) return null;
  const entriesRoot = resolve(libraryRoot, ENTRIES_DIR);
  const dir = resolve(entriesRoot, id);
  return isInside(entriesRoot, dir) && dir !== entriesRoot ? dir : null;
}

async function readIndex(libraryRoot) {
  const raw = await readJson(resolve(libraryRoot, INDEX_FILE), 'library index');
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.entries)) {
    throw new LibraryError('invalid-index', 'The library index is invalid: it needs an "entries" array.', 500);
  }
  return {
    updatedAt: firstString(raw.updatedAt),
    entries: raw.entries.filter(entry => entry && typeof entry.id === 'string' && entry.id.length > 0),
  };
}

function sourceOf(indexEntry, meta) {
  const fromIndex = indexEntry.source && typeof indexEntry.source === 'object' ? indexEntry.source : {};
  const fromMeta = meta.source && typeof meta.source === 'object' ? meta.source : {};
  const merged = { ...fromIndex, ...fromMeta };
  return {
    type: firstString(merged.type),
    account: firstString(merged.account),
    author: firstString(merged.author),
    publishedAt: firstString(merged.publishedAt),
    url: firstString(merged.url),
  };
}

function normalizeRelativeFile(file) {
  if (typeof file !== 'string') return '';
  return file.trim().replace(/\\/g, '/').replace(/^\.\//, '');
}

function addLocalImage(files, seen, rawFile) {
  const file = normalizeRelativeFile(rawFile);
  if (!file || seen.has(file)) return;
  if (file.startsWith('http://') || file.startsWith('https://') || file.startsWith('//') || file.startsWith('data:')) return;
  if (file.includes('\0')) return;
  if (!IMAGE_TYPES.has(extname(file).toLowerCase())) return;
  if (file.startsWith('/') || /^[A-Za-z]:/.test(file)) return;
  if (file.split('/').some(part => part === '..')) return;
  seen.add(file);
  files.push(file);
}

function collectImages(meta, content) {
  const files = [];
  const seen = new Set();
  const metaImages = meta && Array.isArray(meta.images) ? meta.images : null;
  if (metaImages) {
    for (const image of metaImages) {
      if (image && image.ok !== false) addLocalImage(files, seen, image.file);
    }
  }
  if (!metaImages || (metaImages.length === 0 && files.length === 0)) {
    // Older entries may lack meta.images; recover local image references from content.md.
    const pattern = /!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
    let match;
    while ((match = pattern.exec(content || '')) !== null) addLocalImage(files, seen, match[1]);
  }
  return files;
}

function buildEntry(indexEntry, meta, content) {
  const title = firstString(indexEntry.title, meta.title, indexEntry.id);
  const summary = firstString(indexEntry.summary, meta.summary);
  const category = firstString(indexEntry.category, meta.category);
  const indexTags = cleanStrings(indexEntry.tags);
  const tags = indexTags.length > 0 ? indexTags : cleanStrings(meta.tags);
  const source = sourceOf(indexEntry, meta);
  const images = collectImages(meta, content);
  const wordCount = Number.isFinite(indexEntry.wordCount)
    ? indexEntry.wordCount
    : (Number.isFinite(meta.wordCount) ? meta.wordCount : 0);
  const imageCount = Number.isFinite(indexEntry.imageCount) ? indexEntry.imageCount : images.length;
  const entry = {
    id: indexEntry.id,
    title,
    category,
    tags,
    summary,
    keyPoints: cleanStrings(meta.keyPoints),
    actions: cleanStrings(meta.actions),
    source,
    ingestedAt: firstString(indexEntry.ingestedAt, meta.ingestedAt),
    updatedAt: firstString(indexEntry.updatedAt, meta.updatedAt),
    publishedAt: source.publishedAt,
    wordCount,
    imageCount,
    archiveQuality: firstString(indexEntry.archiveQuality, meta.archiveQuality),
    images,
  };
  const searchText = [title, summary, tags.join(' '), content].join('\n').toLowerCase();
  return { entry, searchText, content };
}

function publicEntry(entry) {
  return {
    id: entry.id,
    title: entry.title,
    category: entry.category,
    tags: entry.tags,
    summary: entry.summary,
    source: entry.source,
    ingestedAt: entry.ingestedAt,
    updatedAt: entry.updatedAt,
    publishedAt: entry.publishedAt,
    wordCount: entry.wordCount,
    imageCount: entry.imageCount,
    archiveQuality: entry.archiveQuality,
  };
}

async function loadEntry(libraryRoot, indexEntry) {
  const entryDir = entryDirFor(libraryRoot, indexEntry.id);
  if (!entryDir) return buildEntry(indexEntry, {}, '');
  const [meta, content] = await Promise.all([
    readJsonOptional(resolve(entryDir, 'meta.json')),
    readTextOptional(resolve(entryDir, 'content.md')),
  ]);
  return buildEntry(indexEntry, meta || {}, content);
}

function localDateKey(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function uniqueSorted(values) {
  return [...new Set(values.filter(value => typeof value === 'string' && value.length > 0))]
    .sort((left, right) => left.localeCompare(right, 'zh-Hans-CN'));
}

function checkDate(value) {
  if (!value) return '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new LibraryError('invalid-date', 'Dates must use YYYY-MM-DD.', 400);
  }
  return value;
}

async function loadAllEntries(libraryRoot) {
  const index = await readIndex(libraryRoot);
  const loaded = await Promise.all(index.entries.map(entry => loadEntry(libraryRoot, entry)));
  return { updatedAt: index.updatedAt, entries: loaded };
}

function requireLibrary(settings) {
  if (!settings || !settings.libraryDir) {
    throw new LibraryError('not-configured', 'No library directory is configured yet.', 400);
  }
  return settings.libraryDir;
}

/** Check that a user-entered directory looks like a content library. */
export async function inspectLibraryDomain(dir) {
  if (!dir) return 'missing-dir';
  const info = await statOptional(dir);
  if (!info) return 'missing-dir';
  if (!info.isDirectory()) return 'not-a-directory';
  const index = await statOptional(resolve(dir, INDEX_FILE));
  if (!index || !index.isFile()) return 'missing-index';
  return '';
}

/** Validate settings submitted from the settings dialog before saving them. */
export async function validateSettingsInput(input) {
  const libraryDir = normalizeDirectoryInput(textParam(input?.libraryDir));
  if (!libraryDir) {
    throw new LibraryError('missing-dir', 'Choose a library directory.', 400);
  }
  const problem = await inspectLibraryDomain(libraryDir);
  if (problem === 'missing-dir') {
    throw new LibraryError('missing-dir', `The directory does not exist: ${libraryDir}`, 400, { path: libraryDir });
  }
  if (problem === 'not-a-directory') {
    throw new LibraryError('not-a-directory', `Not a directory: ${libraryDir}`, 400, { path: libraryDir });
  }
  if (problem === 'missing-index') {
    throw new LibraryError('missing-index', `index.json was not found in: ${libraryDir}`, 400, { path: libraryDir });
  }
  const exportDirInput = typeof input?.exportDir === 'string' ? input.exportDir.trim() : '';
  const exportDir = exportDirInput ? normalizeDirectoryInput(exportDirInput) : '';
  const effectiveExportDir = exportDir || resolve(dirname(libraryDir), 'exports');
  if (await pathsOverlapReal(libraryDir, effectiveExportDir)) {
    throw new LibraryError('export-inside-library', 'The export directory must be outside the library directory.', 400, {
      path: effectiveExportDir,
    });
  }
  return { libraryDir, exportDir, effectiveExportDir };
}

/** Get the current settings plus a problem code for the configured library. */
export async function handleSettings(settings) {
  if (!settings.libraryDir) {
    return {
      configured: false,
      libraryDir: '',
      exportDir: settings.exportDir,
      effectiveExportDir: settings.effectiveExportDir,
      problem: '',
      problemPath: '',
    };
  }
  const problem = await inspectLibraryDomain(settings.libraryDir);
  return {
    configured: true,
    libraryDir: settings.libraryDir,
    exportDir: settings.exportDir,
    effectiveExportDir: settings.effectiveExportDir,
    problem,
    problemPath: problem ? settings.libraryDir : '',
  };
}

export async function handleEntries(settings, payload) {
  const libraryRoot = requireLibrary(settings);
  const params = payload && typeof payload === 'object' ? payload : {};
  const query = textParam(params.q).trim().toLowerCase();
  const category = textParam(params.category);
  const tag = textParam(params.tag);
  const from = checkDate(textParam(params.from));
  const to = checkDate(textParam(params.to));
  const library = await loadAllEntries(libraryRoot);
  const all = library.entries;
  const matched = all.filter(({ entry, searchText }) => {
    if (query && !searchText.includes(query)) return false;
    if (category && entry.category !== category) return false;
    if (tag && !entry.tags.includes(tag)) return false;
    if (from || to) {
      const dateKey = localDateKey(entry.publishedAt || entry.ingestedAt);
      if (!dateKey) return false;
      if (from && dateKey < from) return false;
      if (to && dateKey > to) return false;
    }
    return true;
  });
  return {
    total: all.length,
    matched: matched.length,
    updatedAt: library.updatedAt,
    entries: matched.map(({ entry }) => publicEntry(entry)),
    facets: {
      categories: uniqueSorted(all.map(({ entry }) => entry.category)),
      tags: uniqueSorted(all.flatMap(({ entry }) => entry.tags)),
    },
  };
}

function extractOriginal(content) {
  if (typeof content !== 'string' || content.trim().length === 0) return '';
  const lines = content.replace(/\r\n?/g, '\n').split('\n');
  const headingIndex = lines.findIndex(line => /^##\s*原文\s*$/.test(line.trim()));
  const start = headingIndex >= 0 ? headingIndex + 1 : 0;
  return lines.slice(start)
    .map(line => line
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/^\s*#{1,6}\s+/, ''))
    .filter(line => !/^\s*(?:-{3,}|\*{3,})\s*$/.test(line))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function findIndexEntry(libraryRoot, id) {
  if (!id) throw new LibraryError('invalid-request', 'Missing entry id.', 400);
  const index = await readIndex(libraryRoot);
  const indexEntry = index.entries.find(entry => entry.id === id);
  if (!indexEntry) throw new LibraryError('entry-not-found', 'This entry was not found in the library.', 404);
  return indexEntry;
}

export async function handleEntry(settings, id) {
  const libraryRoot = requireLibrary(settings);
  const indexEntry = await findIndexEntry(libraryRoot, textParam(id));
  const loaded = await loadEntry(libraryRoot, indexEntry);
  const { entry, content } = loaded;
  return {
    entry: {
      ...publicEntry(entry),
      keyPoints: entry.keyPoints,
      actions: entry.actions,
      images: entry.images.map(file => ({ file })),
      original: extractOriginal(content),
      imageDir: join(libraryRoot, ENTRIES_DIR, indexEntry.id, 'images'),
    },
  };
}

export async function handleImage(settings, id, file) {
  const libraryRoot = requireLibrary(settings);
  if (!id || !file) throw new LibraryError('invalid-request', 'Missing image parameters.', 400);
  const indexEntry = await findIndexEntry(libraryRoot, textParam(id));
  const entryDir = entryDirFor(libraryRoot, indexEntry.id);
  if (!entryDir) throw new LibraryError('image-not-found', 'This image was not found.', 404);
  const loaded = await loadEntry(libraryRoot, indexEntry);
  const wanted = normalizeRelativeFile(file);
  if (!wanted || !loaded.entry.images.includes(wanted)) {
    throw new LibraryError('image-not-found', 'The image is not part of this entry.', 404);
  }
  const absolute = resolve(entryDir, wanted);
  if (!isInside(entryDir, absolute)) throw new LibraryError('image-not-found', 'This image was not found.', 404);
  const mediaType = IMAGE_TYPES.get(extname(wanted).toLowerCase());
  if (!mediaType) throw new LibraryError('unsupported-image', 'Unsupported image format.', 415);
  let realDir;
  let realFile;
  try {
    realDir = await realpath(entryDir);
    realFile = await realpath(absolute);
  } catch (error) {
    if (isMissing(error)) throw new LibraryError('image-not-found', 'The image file is not in the library folder.', 404);
    throw error;
  }
  if (!isInside(realDir, realFile)) throw new LibraryError('image-not-found', 'This image was not found.', 404);
  const info = await statOptional(realFile);
  if (!info || !info.isFile()) throw new LibraryError('image-not-found', 'The image file is not in the library folder.', 404);
  if (info.size > MAX_IMAGE_BYTES) {
    throw new LibraryError('file-too-large', 'The image is too large to display.', 413, { path: wanted });
  }
  const data = await readFile(realFile);
  return { mediaType, data: data.toString('base64') };
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

function exportDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return date.getFullYear() + '-' + month + '-' + day;
}

const EXPORT_MARKER = '.content-library-export.json';
const EXPORT_MARKER_FORMAT = 'dsh-content-library-export';

const EXPORT_COPY = {
  zh: {
    htmlLang: 'zh-CN',
    separator: ' ｜ ',
    wechatAccount: value => `公众号「${value}」`,
    author: value => `作者：${value}`,
    published: value => `发布：${value}`,
    category: value => `分类：${value}`,
    collected: value => `收藏：${value}`,
    summary: '一句话摘要',
    keyPoints: '核心要点',
    actions: '可执行动作',
    original: '原文',
    noOriginal: '（无原文）',
    images: count => `图片（${count}）`,
    imageAlt: index => `图片 ${index}`,
  },
  en: {
    htmlLang: 'en',
    separator: ' | ',
    wechatAccount: value => `WeChat account “${value}”`,
    author: value => `Author: ${value}`,
    published: value => `Published: ${value}`,
    category: value => `Category: ${value}`,
    collected: value => `Saved: ${value}`,
    summary: 'Summary',
    keyPoints: 'Key points',
    actions: 'Suggested actions',
    original: 'Original text',
    noOriginal: '(no original text)',
    images: count => `Images (${count})`,
    imageAlt: index => `Image ${index}`,
  },
};

export function renderExportHtml(entry, locale = 'zh') {
  const labels = locale === 'en' ? EXPORT_COPY.en : EXPORT_COPY.zh;
  const source = entry.source && typeof entry.source === 'object' ? entry.source : {};
  const meta = [];
  if (source.account) meta.push(source.type === 'wechat' ? labels.wechatAccount(source.account) : source.account);
  if (source.author) meta.push(labels.author(source.author));
  if (source.publishedAt) meta.push(labels.published(exportDate(source.publishedAt)));
  if (entry.category) meta.push(labels.category(entry.category));
  if (entry.ingestedAt) meta.push(labels.collected(exportDate(entry.ingestedAt)));
  const tags = Array.isArray(entry.tags) && entry.tags.length
    ? `<div class="tags">${entry.tags.map(tag => `<span>#${escapeHtml(tag)}</span>`).join('')}</div>`
    : '';
  const sourceUrl = typeof source.url === 'string' && /^https?:\/\//i.test(source.url)
    ? `<p class="source"><a href="${escapeHtml(source.url)}" target="_blank" rel="noreferrer">${escapeHtml(source.url)}</a></p>`
    : '';
  const paragraphs = String(entry.original || '')
    .split(/\n{2,}/)
    .map(paragraph => paragraph.trim())
    .filter(Boolean)
    .map(paragraph => `<p>${escapeHtml(paragraph).replace(/\n/g, '<br>')}</p>`)
    .join('\n');
  const keyPoints = Array.isArray(entry.keyPoints) && entry.keyPoints.length
    ? `<h2>${escapeHtml(labels.keyPoints)}</h2><ul>${entry.keyPoints.map(point => `<li>${escapeHtml(point)}</li>`).join('')}</ul>`
    : '';
  const actions = Array.isArray(entry.actions) && entry.actions.length
    ? `<h2>${escapeHtml(labels.actions)}</h2><ul>${entry.actions.map(action => `<li>${escapeHtml(action)}</li>`).join('')}</ul>`
    : '';
  const images = Array.isArray(entry.images) && entry.images.length
    ? `<h2>${escapeHtml(labels.images(entry.images.length))}</h2><div class="gallery">${entry.images.map((file, index) =>
      `<figure><img src="${escapeHtml(file)}" alt="${escapeHtml(labels.imageAlt(index + 1))}" loading="lazy"><figcaption>${escapeHtml(file)}</figcaption></figure>`
    ).join('')}</div>`
    : '';
  return `<!doctype html>
<html lang="${labels.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(entry.title || entry.id)}</title>
<style>
  :root { color-scheme: light; }
  body { margin: 0; background: #f5f4f0; color: #24231f; font: 16px/1.8 -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif; }
  article { box-sizing: border-box; max-width: 860px; margin: 32px auto; padding: 36px 42px 56px; background: #fff; border-radius: 14px; box-shadow: 0 8px 30px rgba(30, 28, 20, .08); }
  h1 { margin: 0 0 14px; font-size: 30px; line-height: 1.35; }
  h2 { margin: 30px 0 10px; font-size: 19px; border-left: 4px solid #c9782c; padding-left: 10px; }
  .meta { color: #77736a; font-size: 13px; margin: 0 0 8px; }
  .source { margin: 4px 0 0; font-size: 13px; overflow-wrap: anywhere; }
  .source a { color: #8c5a20; }
  .tags { display: flex; flex-wrap: wrap; gap: 6px; margin: 12px 0 0; }
  .tags span { padding: 1px 9px; border: 1px solid #ddd8cd; border-radius: 99px; color: #66615a; font-size: 12px; }
  .summary { margin: 18px 0 0; padding: 14px 16px; border-radius: 10px; background: #fbf6ee; }
  .original p { margin: 0 0 14px; white-space: pre-wrap; }
  .gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; }
  figure { margin: 0; border: 1px solid #e7e3da; border-radius: 10px; overflow: hidden; background: #faf9f6; }
  figure img { display: block; width: 100%; max-height: 360px; object-fit: contain; }
  figcaption { padding: 4px 8px; color: #8a857b; font-size: 11px; }
  @media print { body { background: #fff; } article { margin: 0; max-width: none; box-shadow: none; padding: 0; } }
</style>
</head>
<body>
<article>
  <h1>${escapeHtml(entry.title || entry.id)}</h1>
  <p class="meta">${meta.map(escapeHtml).join(labels.separator)}</p>
  ${sourceUrl}
  ${tags}
  ${entry.summary ? `<div class="summary"><strong>${escapeHtml(labels.summary)}</strong><p>${escapeHtml(entry.summary)}</p></div>` : ''}
  ${keyPoints}
  ${actions}
  <h2>${escapeHtml(labels.original)}</h2>
  <div class="original">${paragraphs || `<p>${escapeHtml(labels.noOriginal)}</p>`}</div>
  ${images}
</article>
</body>
</html>
`;
}

/**
 * Pick the output folder without ever deleting a directory this plugin did
 * not create: a folder carrying our export marker for this entry is reused;
 * any other existing folder is left untouched and a numbered sibling is used.
 */
async function pickExportDir(exportRoot, id) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const name = attempt === 0 ? id : `${id}-${attempt + 1}`;
    const candidate = resolve(exportRoot, name);
    if (candidate === exportRoot || !isInside(exportRoot, candidate)) continue;
    const info = await statOptional(candidate);
    if (!info) return { dir: candidate, reuse: false };
    if (!info.isDirectory()) continue;
    let marker = null;
    try {
      marker = JSON.parse(await readFile(resolve(candidate, EXPORT_MARKER), 'utf8'));
    } catch {
      marker = null;
    }
    if (marker && marker.format === EXPORT_MARKER_FORMAT && marker.version === 1 && marker.id === id) {
      return { dir: candidate, reuse: true };
    }
  }
  throw new LibraryError('export-conflict', 'Could not find a free export folder name.', 409, { path: exportRoot });
}

export async function handleExport(settings, id, locale = 'zh') {
  const libraryRoot = requireLibrary(settings);
  const entryId = textParam(id);
  if (!entryId) throw new LibraryError('invalid-request', 'Missing entry id.', 400);
  const indexEntry = await findIndexEntry(libraryRoot, entryId);
  const entryDir = entryDirFor(libraryRoot, indexEntry.id);
  if (!entryDir) throw new LibraryError('entry-not-found', 'This entry was not found in the library.', 404);
  const exportRoot = settings.effectiveExportDir;
  if (!exportRoot) throw new LibraryError('not-configured', 'No export directory is available.', 400);
  if (await pathsOverlapReal(libraryRoot, exportRoot)) {
    throw new LibraryError('export-inside-library', 'The export directory must be outside the library directory.', 400, {
      path: exportRoot,
    });
  }
  const loaded = await loadEntry(libraryRoot, indexEntry);
  await mkdir(exportRoot, { recursive: true });
  const target = await pickExportDir(exportRoot, indexEntry.id);
  if (target.reuse) await rm(target.dir, { recursive: true, force: true });
  await mkdir(target.dir, { recursive: true });
  await cp(entryDir, target.dir, { recursive: true, force: true });
  const htmlPath = resolve(target.dir, 'article.html');
  const language = locale === 'en' ? 'en' : 'zh';
  await writeFile(htmlPath, renderExportHtml({ ...loaded.entry, original: extractOriginal(loaded.content) }, language), 'utf8');
  await writeFile(resolve(target.dir, EXPORT_MARKER), JSON.stringify({
    format: EXPORT_MARKER_FORMAT,
    version: 1,
    id: indexEntry.id,
    exportedAt: new Date().toISOString(),
  }), 'utf8');
  return {
    id: indexEntry.id,
    title: loaded.entry.title,
    directory: target.dir,
    markdown: resolve(target.dir, 'content.md'),
    html: htmlPath,
    imageCount: loaded.entry.images.length,
  };
}
