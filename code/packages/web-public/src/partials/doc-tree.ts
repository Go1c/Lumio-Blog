import { docsFolderOf, encodedSlug, isDocSourcePath, publicSlug, type NoteRow, type SiteConfig } from '@opennote/core';
import { escHtml as esc } from '@opennote/ui/ssg';
import { prefix } from '../locale-render.js';

export type DocNote = NoteRow & {
  doc_order?: number;
  doc_group?: string;
  doc_parent?: string;
  doc_status?: string;
  notify?: boolean;
  changelog?: string;
  raw_markdown?: string;
};

export interface DocTreeNode {
  title: string;
  path: string;
  doc?: DocNote;
  children: DocTreeNode[];
}

const natural = new Intl.Collator('en', { numeric: true });
const filename = (path: string) => path.replaceAll('\\', '/').split('/').at(-1)!;
const order = (doc?: DocNote) => typeof doc?.doc_order === 'number' && Number.isFinite(doc.doc_order) ? doc.doc_order : Infinity;

export function sortDocNotes(docs: readonly DocNote[]): DocNote[] {
  return [...docs].sort((a, b) => order(a) - order(b) ||
    natural.compare(filename(a.source_path), filename(b.source_path)) ||
    natural.compare(a.source_path, b.source_path) || natural.compare(a.slug, b.slug));
}

export function relativeDocPath(source: string, config: SiteConfig): string {
  const path = source.replaceAll('\\', '/').replace(/^\/+/, '');
  const folder = docsFolderOf(config) + '/';
  if (path.startsWith(folder)) return path.slice(folder.length);
  // isDocSourcePath also accepts <locale>/Doc/ for older vaults.
  return isDocSourcePath(path, docsFolderOf(config)) ? path.slice(path.indexOf(folder) + folder.length) : path;
}

/** Build directories first, so overview discovery and explicit parents do not depend on input order. */
export function buildDocTree(docs: readonly DocNote[], config: SiteConfig): DocTreeNode[] {
  const root: DocTreeNode = { title: '', path: '', children: [] };
  const folders = new Map([['', root]]);
  const parents = new Map<DocTreeNode, DocTreeNode>();
  const bySlug = new Map<string, DocTreeNode>();
  function attach(node: DocTreeNode, parent: DocTreeNode) {
    parents.set(node, parent);
    parent.children.push(node);
  }
  function folderAt(parts: string[]): DocTreeNode {
    let node = root;
    for (const part of parts) {
      const path = node.path ? node.path + '/' + part : part;
      let folder = folders.get(path);
      if (!folder) {
        folder = { title: part, path, children: [] };
        folders.set(path, folder);
        attach(folder, node);
      }
      node = folder;
    }
    return node;
  }
  const entries = sortDocNotes(docs).map(doc => {
    const path = relativeDocPath(doc.source_path, config);
    const parts = path.split('/');
    const name = parts.pop()!;
    const rank = /^index\.md$/i.test(name) ? 0 : /^readme\.md$/i.test(name) ? 1 : 2;
    return { doc, path, rank, parent: folderAt(parts) };
  });

  for (const { doc, path, rank, parent } of entries.sort((a, b) => a.rank - b.rank)) {
    const folder = rank < 2 ? parent : /\.md$/i.test(path) ? folders.get(path.slice(0, -3)) : undefined;
    let node = folder;
    if (!node || node.doc) {
      node = { title: doc.title, path, children: [] };
      attach(node, parent);
    }
    node.doc = doc;
    node.title = doc.title;
    bySlug.set(publicSlug(doc), node);
    bySlug.set(doc.slug, node);
  }

  for (const { doc } of entries) {
    if (!doc.doc_parent) continue;
    const node = bySlug.get(doc.slug)!;
    const target = bySlug.get(doc.doc_parent);
    const old = parents.get(node);
    if (!old || !target || old === target) continue;
    let ancestor: DocTreeNode | undefined = target;
    while (ancestor && ancestor !== node) ancestor = parents.get(ancestor);
    if (ancestor) continue;
    old.children.splice(old.children.indexOf(node), 1);
    attach(node, target);
  }

  function sortChildren(node: DocTreeNode) {
    node.children.forEach(sortChildren);
    node.children = node.children.filter(child => child.doc || child.children.length);
    node.children.sort((a, b) => order(a.doc) - order(b.doc) ||
      natural.compare(filename(a.path), filename(b.path)) || natural.compare(a.doc?.slug ?? '', b.doc?.slug ?? ''));
  }
  sortChildren(root);
  return root.doc ? [root] : root.children;
}

export function treeBranch(nodes: readonly DocTreeNode[], slug: string): DocTreeNode[] {
  for (const node of nodes) {
    if (node.doc?.slug === slug) return [node];
    const branch = treeBranch(node.children, slug);
    if (branch.length) return [node, ...branch];
  }
  return [];
}

/**
 * 过滤掉 publicSlug === 'index' 的首页节点（兼容 Doc/home.md 设 url_slug: 'index'
 * 以及根目录 Doc/index.md 挂载在 root.doc 两种写法）；若首页节点下挂有子节点，保留并提升到当前层。
 */
export function stripIndexNodes(nodes: readonly DocTreeNode[]): DocTreeNode[] {
  const out: DocTreeNode[] = [];
  for (const node of nodes) {
    const children = stripIndexNodes(node.children);
    if (node.doc && publicSlug(node.doc) === 'index') {
      out.push(...children);
    } else {
      const same = children.length === node.children.length && children.every((c, i) => c === node.children[i]);
      out.push(same ? node : { ...node, children });
    }
  }
  return out;
}

export function docHref(doc: DocNote) { return prefix() + '/docs/' + encodedSlug(doc) + '.html'; }

export function treeHtml(nodes: readonly DocTreeNode[], branch: readonly DocTreeNode[], autoOpenRoot = false): string {
  return `<ul>${nodes.map(node => {
    const open = branch.includes(node) || autoOpenRoot;
    const current = branch.includes(node) && branch.at(-1) === node;
    const title = esc(node.title);
    const children = node.children.length > 0;
    const caret = children
      ? `<button type="button" class="wiki-node__caret" data-toggle-node aria-label="${title}" aria-expanded="${open}">▸</button>`
      : '<span class="wiki-node__leaf-pad"></span>';
    const label = node.doc
      ? `<a class="wiki-node__label" title="${title}" href="${docHref(node.doc)}"${current ? ' aria-current="page"' : ''}>${title}</a>`
      : `<button type="button" class="wiki-node__label" data-toggle-node title="${title}" aria-expanded="${open}">${title}</button>`;
    return `<li class="wiki-node${open ? ' is-open' : ''}"><div class="wiki-node__row${current ? ' is-active' : ''}">${caret}<span class="wiki-node__icon" aria-hidden="true">${children ? '📁' : '📄'}</span>${label}</div>${children ? treeHtml(node.children, branch, false) : ''}</li>`;
  }).join('')}</ul>`;
}

/** A virtual folder has no URL. Its nearest document children supply the cards. */
export function subpageCards(nodes: readonly DocTreeNode[]): string {
  const cards: string[] = [];
  function visit(node: DocTreeNode) {
    if (!node.doc) { node.children.forEach(visit); return; }
    const doc = node.doc;
    const summary = doc.summary || doc.body_text.slice(0, 120);
    cards.push(`<a class="fs-subcard" href="${docHref(doc)}"><strong>📄 ${esc(node.title)}</strong>${summary ? `<span>${esc(summary)}</span>` : ''}</a>`);
  }
  nodes.forEach(visit);
  return `<div class="fs-subpages">${cards.join('')}</div>`;
}
