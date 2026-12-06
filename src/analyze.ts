// Structural analysis of an HTML document. Works on any Document-like object (browser DOMParser or a test DOM).

export interface Heading {
  level: number;
  text: string;
}

export interface Report {
  elements: number;
  maxDepth: number;
  headings: Heading[];
  skippedHeadings: number;
  images: number;
  imagesWithoutAlt: number;
  scripts: number;
  blockingScripts: number;
  stylesheets: number;
  forms: number;
  unlabeledInputs: number;
  emptyLinks: number;
  htmlBytes: number;
}

interface Node {
  nodeType: number;
  tagName?: string;
  textContent: string | null;
  parentElement: Node | null;
  children?: ArrayLike<Node>;
  getAttribute?(name: string): string | null;
  hasAttribute?(name: string): boolean;
  querySelectorAll?(sel: string): ArrayLike<Node>;
  querySelector?(sel: string): Node | null;
  id?: string;
}

interface Doc {
  documentElement: Node;
  head: Node | null;
  body: Node | null;
  querySelectorAll(sel: string): ArrayLike<Node>;
  querySelector(sel: string): Node | null;
}

const ELEMENT = 1;

function depthOf(el: Node): number {
  let d = 0;
  let cur: Node | null = el;
  while (cur && cur.nodeType === ELEMENT) {
    d++;
    cur = cur.parentElement;
  }
  return d;
}

function walk(root: Node, visit: (n: Node) => void): void {
  const stack: Node[] = [root];
  while (stack.length) {
    const n = stack.pop() as Node;
    if (n.nodeType === ELEMENT) visit(n);
    const kids = n.children ?? [];
    for (let i = kids.length - 1; i >= 0; i--) stack.push(kids[i] as Node);
  }
}

const attr = (el: Node, name: string): string | null => el.getAttribute?.(name) ?? null;

export function analyze(doc: Doc, source = ''): Report {
  let elements = 0;
  let maxDepth = 0;
  walk(doc.documentElement, (el) => {
    elements++;
    maxDepth = Math.max(maxDepth, depthOf(el));
  });

  const headings: Heading[] = [];
  for (const h of Array.from(doc.querySelectorAll('h1,h2,h3,h4,h5,h6'))) {
    const level = Number((h.tagName ?? 'H1').slice(1));
    headings.push({ level, text: (h.textContent ?? '').trim().slice(0, 80) });
  }
  let skippedHeadings = 0;
  for (let i = 1; i < headings.length; i++) {
    const prev = headings[i - 1];
    const cur = headings[i];
    if (prev && cur && cur.level > prev.level + 1) skippedHeadings++;
  }

  const imgs = Array.from(doc.querySelectorAll('img'));
  const imagesWithoutAlt = imgs.filter((i) => !i.getAttribute?.('alt') && !(i.hasAttribute?.('alt') ?? false)).length;

  const scripts = Array.from(doc.querySelectorAll('script'));
  // A classic script in the head stops parsing until it has loaded; defer, async and modules do not.
  const blockingScripts = scripts.filter((s) => {
    const inHead = !!doc.head && isInside(s, doc.head);
    const deferred = s.hasAttribute?.('defer') || s.hasAttribute?.('async') || attr(s, 'type') === 'module';
    return inHead && !deferred;
  }).length;

  const stylesheets = Array.from(doc.querySelectorAll('link[rel="stylesheet"]')).length;

  const forms = Array.from(doc.querySelectorAll('form')).length;
  const inputs = Array.from(doc.querySelectorAll('input,select,textarea')).filter(
    (i) => attr(i, 'type') !== 'hidden' && attr(i, 'type') !== 'submit',
  );
  const unlabeledInputs = inputs.filter((i) => {
    const id = attr(i, 'id');
    const labelled = !!attr(i, 'aria-label') || !!attr(i, 'aria-labelledby') || !!attr(i, 'title');
    const wrapped = !!i.parentElement && i.parentElement.tagName === 'LABEL';
    const forLabel = !!id && doc.querySelector(`label[for="${id}"]`) !== null;
    return !(labelled || wrapped || forLabel);
  }).length;

  const emptyLinks = Array.from(doc.querySelectorAll('a')).filter((a) => {
    const text = (a.textContent ?? '').trim();
    return text.length === 0 && !attr(a, 'aria-label') && !(a.querySelector?.('img') ?? null);
  }).length;

  return {
    elements,
    maxDepth,
    headings,
    skippedHeadings,
    images: imgs.length,
    imagesWithoutAlt,
    scripts: scripts.length,
    blockingScripts,
    stylesheets,
    forms,
    unlabeledInputs,
    emptyLinks,
    htmlBytes: new TextEncoder().encode(source).length,
  };
}

function isInside(node: Node, ancestor: Node): boolean {
  let cur: Node | null = node.parentElement;
  while (cur) {
    if (cur === ancestor) return true;
    cur = cur.parentElement;
  }
  return false;
}

/** Human-readable hints, ordered by how much they matter. Keys are translated by the interface. */
export function hints(r: Report): string[] {
  const out: string[] = [];
  if (r.elements > 1500) out.push('large');
  if (r.maxDepth > 15) out.push('deep');
  if (r.blockingScripts > 0) out.push('blocking');
  if (r.imagesWithoutAlt > 0) out.push('alt');
  if (r.unlabeledInputs > 0) out.push('labels');
  if (r.emptyLinks > 0) out.push('links');
  if (r.skippedHeadings > 0) out.push('headings');
  if (r.headings.filter((h) => h.level === 1).length !== 1) out.push('h1');
  return out;
}
