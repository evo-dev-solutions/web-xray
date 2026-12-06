// Interface: paste HTML or load an example, parse it with DOMParser (no network), then show the structure, outline and hints.
import { applyStatic, detectLang, lang, onLang, pick, setLang, t } from './i18n';
import { EXAMPLES } from './examples';
import { analyze, hints, type Report } from './analyze';

const $ = <T extends HTMLElement = HTMLElement>(id: string): T => {
  const node = document.getElementById(id);
  if (!node) throw new Error(`missing #${id}`);
  return node as T;
};

let lastSource = '';

function row(label: string, value: string | number): HTMLElement {
  const dt = document.createElement('dt');
  dt.textContent = label;
  const dd = document.createElement('dd');
  dd.textContent = String(value);
  const frag = document.createElement('div');
  frag.append(dt, dd);
  return frag;
}

function renderReport(r: Report): void {
  const box = $('report');
  box.replaceChildren(
    row(t('elements'), r.elements),
    row(t('depth'), r.maxDepth),
    row(t('images'), r.images),
    row(t('imagesNoAlt'), r.imagesWithoutAlt),
    row(t('scripts'), r.scripts),
    row(t('blocking'), r.blockingScripts),
    row(t('stylesheets'), r.stylesheets),
    row(t('forms'), r.forms),
    row(t('unlabeled'), r.unlabeledInputs),
    row(t('emptyLinks'), r.emptyLinks),
    row(t('skipped'), r.skippedHeadings),
    row(t('bytes'), r.htmlBytes.toLocaleString(lang() === 'fr' ? 'fr-FR' : 'en-US')),
  );
  const outline = $('outline');
  outline.replaceChildren();
  if (!r.headings.length) {
    const li = document.createElement('li');
    li.className = 'muted';
    li.textContent = '—';
    outline.append(li);
  }
  for (const h of r.headings) {
    const li = document.createElement('li');
    li.style.marginLeft = `${(h.level - 1) * 1.1}rem`;
    const tag = document.createElement('code');
    tag.textContent = `h${h.level}`;
    li.append(tag, ' ', h.text || '…');
    outline.append(li);
  }
  const hl = $('hints');
  hl.replaceChildren();
  const list = hints(r);
  if (!list.length) {
    const li = document.createElement('li');
    li.textContent = t('noHints');
    hl.append(li);
  }
  for (const h of list) {
    const li = document.createElement('li');
    li.textContent = t('h_' + h);
    hl.append(li);
  }
}

function analyseNow(): void {
  lastSource = $<HTMLTextAreaElement>('source').value;
  $('error').textContent = '';
  try {
    const parsed = new DOMParser().parseFromString(lastSource, 'text/html');
    renderReport(analyze(parsed as never, lastSource));
  } catch (e) {
    $('error').textContent = e instanceof Error ? e.message : String(e);
  }
}

function renderExamples(): void {
  const sel = $<HTMLSelectElement>('example');
  const current = sel.value;
  sel.replaceChildren();
  EXAMPLES.forEach((ex, i) => {
    const o = document.createElement('option');
    o.value = String(i);
    o.textContent = pick(ex);
    sel.append(o);
  });
  sel.value = current || '0';
}

function boot(): void {
  setLang(detectLang());
  applyStatic();
  renderExamples();
  $<HTMLTextAreaElement>('source').value = EXAMPLES[0]?.html ?? '';
  $('analyse').addEventListener('click', analyseNow);
  $('load-example').addEventListener('click', () => {
    $<HTMLTextAreaElement>('source').value = EXAMPLES[Number($<HTMLSelectElement>('example').value)]?.html ?? '';
    analyseNow();
  });
  $('lang').addEventListener('click', () => setLang(lang() === 'en' ? 'fr' : 'en'));
  onLang(() => {
    applyStatic();
    renderExamples();
    if (lastSource) analyseNow();
  });
  analyseNow();
  const dlg = $<HTMLDialogElement>('onboard');
  if (!localStorage.getItem('web-xray:onboarded') && typeof dlg.showModal === 'function') {
    dlg.showModal();
    dlg.addEventListener('close', () => {
      try {
        localStorage.setItem('web-xray:onboarded', '1');
      } catch {
        // ignore blocked storage
      }
    });
  }
  document.body.dataset['ready'] = 'true';
}

boot();
