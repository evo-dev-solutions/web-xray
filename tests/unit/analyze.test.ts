import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseHTML } from 'linkedom';
import { analyze, hints } from '../../src/analyze';

function doc(html: string): ReturnType<typeof parseHTML>['document'] {
  return parseHTML(html).document;
}

const GOOD = `<!doctype html><html><head><title>t</title><link rel="stylesheet" href="a.css"><script defer src="a.js"></script></head>
<body><h1>Title</h1><h2>Part</h2><img src="x.png" alt="a chart"><form><label>Name <input type="text"></label></form>
<a href="/x">Read more</a></body></html>`;

test('a clean page has no hints', () => {
  const r = analyze(doc(GOOD) as never, GOOD);
  assert.equal(r.imagesWithoutAlt, 0);
  assert.equal(r.blockingScripts, 0);
  assert.equal(r.unlabeledInputs, 0);
  assert.equal(r.emptyLinks, 0);
  assert.equal(r.skippedHeadings, 0);
  assert.deepEqual(hints(r), []);
});

test('counts elements and depth', () => {
  const r = analyze(doc('<html><body><div><div><div><p>deep</p></div></div></div></body></html>') as never);
  // html, body, three divs and the paragraph
  assert.equal(r.elements, 6);
  assert.equal(r.maxDepth, 6);
});

test('finds images without alt, blocking scripts and unlabeled inputs', () => {
  const html = `<html><head><script src="blocking.js"></script></head><body>
    <h1>One</h1><img src="a.png"><form><input type="text" id="q"></form><a href="/"></a></body></html>`;
  const r = analyze(doc(html) as never, html);
  assert.equal(r.imagesWithoutAlt, 1);
  assert.equal(r.blockingScripts, 1);
  assert.equal(r.unlabeledInputs, 1);
  assert.equal(r.emptyLinks, 1);
  assert.deepEqual(hints(r).sort(), ['alt', 'blocking', 'labels', 'links'].sort());
});

test('heading outline with skipped levels', () => {
  const r = analyze(doc('<h1>a</h1><h3>skipped</h3><h2>ok</h2>') as never);
  assert.deepEqual(
    r.headings.map((h) => h.level),
    [1, 3, 2],
  );
  assert.equal(r.skippedHeadings, 1);
});

test('a page without a single h1 is flagged', () => {
  const r = analyze(doc('<h2>only</h2>') as never);
  assert.ok(hints(r).includes('h1'));
});

test('size is measured in UTF-8 bytes', () => {
  const r = analyze(doc('<p>é</p>') as never, '<p>é</p>');
  assert.equal(r.htmlBytes, 9);
});
