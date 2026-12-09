import { createHash, randomUUID } from 'node:crypto';
import { lstat, mkdir, readFile, readdir, rename, unlink, writeFile } from 'node:fs/promises';
import { basename, dirname, extname, join, relative, resolve, sep, win32 } from 'node:path';
import { isMedia, mediaKeys, pageMetadata, renderDocument, type FeishuCatalogEntry } from './feishu-markdown.js';
import { descendants, readDocument, type Element } from './feishu-xml.js';

export { convertFeishuXmlToMarkdown } from './feishu-markdown.js';
export type { FeishuCatalogEntry, FeishuConvertOptions, FeishuConvertResult } from './feishu-markdown.js';

export interface FeishuImportDirOptions {
  inputDir: string;
  outDir: string;
  /** Defaults to catalog.json in the export. The JSON object is keyed by document ID. */
  catalogPath?: string;
  /** Defaults to <outDir>/_attachments. The Markdown URL prefix is /_attachments/. */
  attachmentsDir?: string;
  strict?: boolean;
  stripPromoHeader?: string;
}

export interface FeishuImportReport {
  pages: number;
  converted: number;
  localizedAssets: number;
  unresolvedCites: string[];
  warnings: { page: string; message: string }[];
}

export const reportFilename = 'migration-report.json';

function isMissing(err: unknown): boolean {
  return (err as NodeJS.ErrnoException).code === 'ENOENT';
}

function validateEntry(id: string, value: unknown): asserts value is FeishuCatalogEntry {
  if (!value || typeof value !== 'object') throw new Error(`Invalid catalog entry: ${id}`);
  const entry = value as Record<string, unknown>;
  if (typeof entry.slug !== 'string' || !entry.slug.trim() || /[/\\?#|\[\]\x00-\x1f]/.test(entry.slug) ||
      typeof entry.title !== 'string' || !entry.title.trim()) throw new Error(`Invalid title or slug for ${id}`);
  for (const key of ['targetPath', 'doc_status', 'doc_parent']) {
    if (entry[key] !== undefined && typeof entry[key] !== 'string') throw new Error(`Invalid ${key} for ${id}`);
  }
  if (entry.doc_order !== undefined && !Number.isSafeInteger(entry.doc_order)) throw new Error(`Invalid doc_order for ${id}`);
}

async function loadCatalog(input: string, catalogPath?: string): Promise<Map<string, FeishuCatalogEntry>> {
  const path = catalogPath ?? join(input, 'catalog.json');
  let json: string;
  try {
    json = await readFile(path, 'utf8');
  } catch (err) {
    if (catalogPath === undefined && isMissing(err)) return new Map();
    throw err;
  }
  const obj: unknown = JSON.parse(json);
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new Error(`Expected a document ID map in ${path}`);
  const result = new Map<string, FeishuCatalogEntry>();
  for (const [id, entry] of Object.entries(obj)) {
    validateEntry(id, entry);
    result.set(id, entry);
  }
  return result;
}

async function walk(root: string, skip: Set<string>): Promise<string[]> {
  const files: string[] = [];
  async function visit(dir: string) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory() && !skip.has(path)) await visit(path);
      else if (entry.isFile()) files.push(path);
    }
  }
  await visit(root);
  return files.sort();
}

const imageExt = /^\.(?:png|jpe?g|gif|webp|svg|avif|bmp|tiff?|ico)$/i;

/** Resolve only enumerated regular files. Prefer page-relative and export-relative paths over unique tokens. */
function indexMedia(input: string, files: string[]) {
  const paths = new Set(files.filter(path => imageExt.test(extname(path)) || !extname(path) || extname(path) === '.bin'));
  const byName = new Map<string, string | undefined>();
  for (const path of paths) {
    const stem = basename(path, extname(path));
    for (const key of new Set([basename(path), stem, join(dirname(path), stem)])) {
      byName.set(key, byName.has(key) ? undefined : path);
    }
  }
  return (node: Element, source: string) => {
    for (const key of mediaKeys(node)) {
      if (/^(?:[a-z][\w+.-]*:|\/\/)/i.test(key)) continue;
      let ref = key.replace(/^@(?=[./])/, '');
      try { ref = decodeURIComponent(ref); } catch { /* Literal % in a local filename. */ }
      for (const base of [dirname(source), input]) {
        const candidate = resolve(base, ref);
        const path = paths.has(candidate) ? candidate : byName.get(candidate);
        if (path) return { key, path };
      }
      const match = byName.get(ref);
      if (match) return { key, path: match };
    }
    return undefined;
  };
}

function digest(bytes: Uint8Array): string {
  return createHash('sha256').update(bytes).digest('hex');
}

function imageExtension(path: string, bytes: Buffer): string {
  // Downloads named only by token have no extension. Prefer the actual format
  // so that copies with different names still share an attachment.
  if (bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return 'png';
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpg';
  if (/^GIF8[79]a/.test(bytes.toString('ascii', 0, 6))) return 'gif';
  if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  if (/^ftypavi[fs]$/.test(bytes.toString('ascii', 4, 12))) return 'avif';
  if (/<svg[\s>]/i.test(bytes.toString('utf8', 0, 512))) return 'svg';
  const ext = extname(path).slice(1).toLowerCase();
  if (ext === 'jpeg') return 'jpg';
  if (ext === 'tif') return 'tiff';
  return imageExt.test('.' + ext) ? ext : '';
}

function targetFile(out: string, path: string): string {
  if (win32.parse(path).root || path.includes('\\') || path.split('/').includes('..') || !/\.md$/i.test(path)) {
    throw new Error(`Expected a relative .md targetPath inside the output directory: ${path}`);
  }
  return resolve(out, path);
}

async function checkDestination(root: string, target: string): Promise<void> {
  const parts = relative(root, target).split(sep);
  let path = root;
  for (const part of ['', ...parts]) {
    path = join(path, part);
    let stat;
    try {
      stat = await lstat(path);
    } catch (err) {
      if (isMissing(err)) return;
      throw err;
    }
    if (path === target ? !stat.isFile() : !stat.isDirectory()) throw new Error(`Invalid output path: ${path}`);
  }
}

async function writeAtomic(target: string, data: string | Buffer): Promise<void> {
  try {
    const previous = await readFile(target);
    if (typeof data === 'string' ? previous.toString('utf8') === data : previous.equals(data)) return;
  } catch (err) {
    if (!isMissing(err)) throw err;
  }
  await mkdir(dirname(target), { recursive: true });
  const tmp = join(dirname(target), '.feishu-' + randomUUID() + '.tmp');
  try {
    await writeFile(tmp, data, { flag: 'wx' });
    await rename(tmp, target);
  } finally {
    await unlink(tmp).catch(err => { if (!isMissing(err)) throw err; });
  }
}

/** Plan the entire migration before replacing any vault files, including in strict mode. */
export async function importFeishuDirectory(opts: FeishuImportDirOptions): Promise<FeishuImportReport> {
  const input = resolve(opts.inputDir);
  const out = resolve(opts.outDir);
  const attachments = resolve(opts.attachmentsDir ?? join(out, '_attachments'));
  const files = await walk(input, new Set([out, attachments]));
  const catalog = await loadCatalog(input, opts.catalogPath);
  const pages = [];
  const stems = new Map<string, number>();
  for (const source of files.filter(path => extname(path).toLowerCase() === '.xml')) {
    const name = relative(input, source).split(sep).join('/');
    const stem = basename(source, extname(source));
    try {
      const doc = readDocument(await readFile(source, 'utf8'), opts.stripPromoHeader);
      pages.push({ source, name, stem, doc });
      stems.set(stem, (stems.get(stem) ?? 0) + 1);
    } catch (err) {
      throw new Error(`${name}: ${(err as Error).message}`);
    }
  }
  const ids = new Set<string>();
  const targets = new Set<string>();
  const plans = pages.map(page => {
    const { name, stem, doc } = page;
    const id = doc.id || (stems.get(stem) === 1 ? stem : name.slice(0, -4));
    if (ids.has(id)) throw new Error(`${name}: duplicate document ID ${id}`);
    ids.add(id);
    const entry = catalog.get(id) ?? pageMetadata(doc, id, stem);
    validateEntry(id, entry);
    catalog.set(id, entry);
    const target = targetFile(out, entry.targetPath ?? join(dirname(name), entry.slug + '.md').split(sep).join('/'));
    const normalized = target.normalize('NFC').toLowerCase();
    if (targets.has(normalized)) throw new Error(`${name}: duplicate Markdown target ${target}`);
    targets.add(normalized);
    return { ...page, entry, target };
  });

  const locate = indexMedia(input, files);
  const bySource = new Map<string, string>();
  const byHash = new Map<string, { filename: string; source: string }>();
  const notes = new Map<string, string>();
  const unresolved = new Set<string>();
  const warnings: FeishuImportReport['warnings'] = [];
  for (const page of plans) {
    const assets = new Map<string, string>();
    for (const node of descendants(page.doc.body)) {
      if (!isMedia(node)) continue;
      const match = locate(node, page.source);
      if (!match) continue;
      let filename = bySource.get(match.path);
      if (!filename) {
        const bytes = await readFile(match.path);
        const hash = digest(bytes);
        const ext = imageExtension(match.path, bytes);
        if (!ext) continue;
        filename = byHash.get(hash)?.filename ?? `${hash}.${ext}`;
        byHash.set(hash, { filename, source: match.path });
        bySource.set(match.path, filename);
      }
      assets.set(match.key, filename);
    }
    const result = renderDocument(page.doc, page.entry, { catalog, assets });
    for (const message of result.warnings) warnings.push({ page: page.name, message });
    for (const id of result.unresolvedCites) unresolved.add(id);
    notes.set(page.target, result.markdown);
  }
  if (opts.strict && warnings.length) throw new Error(warnings.map(w => `${w.page}: ${w.message}`).join('\n'));
  const reportPath = join(out, reportFilename);
  const destinations = new Map([...notes.keys(), reportPath].map(path => [path, out]));
  for (const { filename } of byHash.values()) destinations.set(join(attachments, filename), attachments);
  // Also catch conflicts between planned files before the output directory exists.
  const plannedFiles = new Set([...destinations.keys()].map(path => path.normalize('NFC').toLowerCase()));
  for (const [target, root] of destinations) {
    for (let dir = dirname(target); dir !== dirname(dir); dir = dirname(dir)) {
      if (plannedFiles.has(dir.normalize('NFC').toLowerCase())) throw new Error(`Conflicting output paths: ${dir}, ${target}`);
    }
    await checkDestination(root, target);
  }

  // Keep only paths and digests between passes, even for exports with many large previews.
  for (const [hash, asset] of byHash) {
    const bytes = await readFile(asset.source);
    if (digest(bytes) !== hash) throw new Error(`Asset changed during import: ${asset.source}`);
    await writeAtomic(join(attachments, asset.filename), bytes);
  }
  for (const [target, markdown] of notes) await writeAtomic(target, markdown);
  const report = { pages: pages.length, converted: notes.size, localizedAssets: byHash.size,
    unresolvedCites: [...unresolved], warnings };
  await writeAtomic(reportPath, JSON.stringify(report, null, 2) + '\n');
  return report;
}
