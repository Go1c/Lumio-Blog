/** The Feishu CLI exports XML fragments (often a title followed by sibling blocks). */
export interface Element {
  name: string;
  attrs: Record<string, string>;
  children: XmlNode[];
}

export type XmlNode = Element | string;

function decodeEntities(value: string): string {
  const named: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };
  return value.replace(/&(amp|lt|gt|quot|apos|nbsp|#\d+|#x[\da-fA-F]+);/g, (_, entity: string) => {
    if (entity[0] !== '#') return named[entity]!;
    const code = entity[1] === 'x' ? parseInt(entity.slice(2), 16) : Number(entity.slice(1));
    if (!code || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) {
      throw new Error(`Invalid XML character reference &${entity};`);
    }
    return String.fromCodePoint(code);
  });
}

export function parseXml(xml: string): XmlNode[] {
  const source = xml.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const root: Element = { name: '', attrs: {}, children: [] };
  const stack = [root];
  // Sticky matches consume every character, including '>' inside quoted attributes.
  const token = /([^<]+)|<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<\/(\w[\w:.-]*)\s*>|<([\w:.-]+)/y;
  const attribute = /\s+([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/y;
  const endTag = /\s*(\/?)>/y;
  let offset = 0;
  function invalid(message: string): never {
    throw new Error(`Invalid Feishu XML on line ${source.slice(0, offset).split('\n').length}: ${message}`);
  }
  while (offset < source.length) {
    token.lastIndex = offset;
    const match = token.exec(source);
    if (!match) invalid('expected a tag, text, or CDATA');
    offset = token.lastIndex;
    const parent = stack[stack.length - 1]!;
    const [, literal, cdata, close, open] = match;
    if (literal !== undefined) parent.children.push(decodeEntities(literal));
    else if (cdata !== undefined) parent.children.push(cdata);
    else if (close) {
      if (parent.name !== close) invalid(`unexpected </${close}> inside <${parent.name}>`);
      stack.pop();
    } else if (open) {
      const node: Element = { name: open, attrs: Object.create(null), children: [] };
      attribute.lastIndex = offset;
      let attr: RegExpExecArray | null;
      while ((attr = attribute.exec(source))) {
        const key = attr[1]!;
        if (Object.hasOwn(node.attrs, key)) invalid(`duplicate attribute ${key}`);
        node.attrs[key] = decodeEntities(attr[2] ?? attr[3]!);
        offset = attribute.lastIndex;
      }
      endTag.lastIndex = offset;
      const end = endTag.exec(source);
      if (!end) invalid(`invalid attribute or tag end on <${open}>`);
      offset = endTag.lastIndex;
      parent.children.push(node);
      if (!end[1]) stack.push(node);
    }
  }
  if (stack.length !== 1) invalid(`unclosed <${stack[stack.length - 1]!.name}>`);
  return root.children;
}

export function elements(nodes: XmlNode[]): Element[] {
  return nodes.filter((n): n is Element => typeof n !== 'string');
}

export function* descendants(nodes: XmlNode[]): Generator<Element> {
  for (const node of elements(nodes)) {
    yield node;
    yield* descendants(node.children);
  }
}

export function plainText(nodes: XmlNode[]): string {
  return nodes.map(n => typeof n === 'string' ? n : n.name === 'br' ? '\n' : plainText(n.children)).join('');
}

function compact(text: string): string {
  return text.trim().replace(/\s+/g, ' ');
}

function blockText(node: XmlNode): string {
  if (typeof node === 'string') return node;
  if (node.name === 'br') return ' ';
  const text = node.children.map(blockText).join('');
  return /^(p|paragraph|li|column|h[1-6])$/.test(node.name) ? text + ' ' : text;
}

function meaningful(nodes: XmlNode[]): XmlNode[] {
  return nodes.filter(n => typeof n !== 'string' || n.trim());
}

// A template may omit export-specific attributes such as block IDs.
function matchesTemplate(actual: XmlNode | undefined, template: XmlNode): boolean {
  if (typeof template === 'string') return typeof actual === 'string' && compact(actual) === compact(template);
  if (!actual || typeof actual === 'string' || actual.name !== template.name) return false;
  if (Object.entries(template.attrs).some(([k, v]) => actual.attrs[k] !== v)) return false;
  const children = meaningful(actual.children);
  const pattern = meaningful(template.children);
  return children.length === pattern.length && pattern.every((n, i) => matchesTemplate(children[i], n));
}

export function readDocument(xml: string, stripPromoHeader?: string) {
  const roots = meaningful(parseXml(xml));
  const first = roots[0];
  const wrapper = roots.length === 1 && first && typeof first !== 'string' &&
    ['document', 'docx', 'doc', 'page', 'fragment'].includes(first.name) ? first : undefined;
  const nodes = meaningful((wrapper?.children ?? roots).flatMap(n =>
    typeof n !== 'string' && n.name === 'body' ? n.children : [n]));
  const title = elements(nodes).find(n => n.name === 'title');
  let body = nodes.filter(n => n !== title);
  const signature = stripPromoHeader?.trim();
  if (signature && body.length) {
    if (signature.startsWith('<')) {
      const pattern = meaningful(parseXml(signature));
      if (pattern.every((n, i) => matchesTemplate(body[i], n))) body = body.slice(pattern.length);
    } else if (compact(blockText(body[0]!)) === compact(signature)) {
      body = body.slice(1);
    }
  }
  const heading = elements(body).find(n => n.name === 'h1' || (n.name === 'heading' && n.attrs.level === '1'));
  const attrs = wrapper?.attrs ?? {};
  return {
    id: attrs['doc-id'] || attrs.doc_id || attrs.docId || attrs['document-id'] || attrs.token || attrs.id,
    title: attrs.title || compact(plainText(title?.children ?? heading?.children ?? [])),
    slug: attrs.url_slug || attrs.slug,
    body,
  };
}
