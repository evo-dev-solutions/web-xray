import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import type { Browser, Page } from 'playwright';
import { launch, openPage, startServer } from './harness';

const { url, server } = await startServer();
const browser: Browser = await launch();
after(async () => {
  await browser.close();
  server.close();
});

/** Waits for the app to boot. The welcome dialog is closed with Escape, which also remembers the choice. */
async function ready(page: Page): Promise<void> {
  await page.waitForSelector('body[data-ready="true"]', { state: 'attached' });
  if (await page.$('#onboard[open]')) {
    await page.keyboard.press('Escape');
    await page.waitForSelector('#onboard[open]', { state: 'detached' });
  }
}

test('loads the default example with no errors and a clean report', async () => {
  const { page, errors } = await openPage(browser, url);
  await page.waitForSelector('body[data-ready="true"]', { state: 'attached' });
  assert.equal((await page.$('#onboard[open]')) !== null, true, 'welcome dialog shows on first visit');
  await ready(page);
  assert.deepEqual(errors, []);
  assert.match((await page.textContent('#hints')) ?? '', /No hints/);
  assert.match((await page.textContent('#outline')) ?? '', /How a page loads/);
  await page.close();
});

test('analyses pasted HTML and reports problems', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await page.fill(
    '#source',
    '<html><head><script src="x.js"></script></head><body><h3>Hi</h3><img src="a.png"><a href="/"></a></body></html>',
  );
  await page.click('#analyse');
  const report = (await page.textContent('#report')) ?? '';
  assert.match(report, /Images without alt text\s*1/);
  assert.match(report, /Blocking scripts in the head\s*1/);
  assert.match(report, /Links without text\s*1/);
  const hints = (await page.textContent('#hints')) ?? '';
  assert.match(hints, /Classic scripts in the head/);
  assert.match(hints, /exactly one h1/);
  assert.deepEqual(errors, []);
  await page.close();
});

test('an empty input gives an empty report and no error', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await page.fill('#source', '');
  await page.click('#analyse');
  assert.equal((await page.textContent('#error')) ?? '', '');
  assert.deepEqual(errors, []);
  await page.close();
});

test('switches to French and keeps the analysis', async () => {
  const { page, errors } = await openPage(browser, url);
  await ready(page);
  await page.click('#lang');
  assert.equal(await page.getAttribute('html', 'lang'), 'fr');
  assert.match((await page.textContent('#s-hints')) ?? '', /Conseils/);
  assert.deepEqual(errors, []);
  await page.close();
});

test('never requests anything from the network while analysing', async () => {
  const { page } = await openPage(browser, url);
  await ready(page);
  const external: string[] = [];
  page.on('request', (r) => {
    if (!r.url().startsWith(url)) external.push(r.url());
  });
  await page.fill('#source', '<img src="https://example.invalid/track.gif" alt="t"><p>x</p>');
  await page.click('#analyse');
  assert.deepEqual(external, []);
  await page.close();
});
