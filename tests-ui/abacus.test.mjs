import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';
import { chromium } from 'playwright';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const page_ = pathToFileURL(path.join(root, 'calculator-pro', 'index.html')).href;
const PANELS = { standard: '#standardPanel', scientific: '#scientificPanel', programmer: '#programmerPanel' };
let browser;

before(async () => {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
});
after(() => browser.close());

async function open(t, { mode = 'standard', storage = {}, locale = 'en-US', width = 1100, height = 900 } = {}) {
  const context = await browser.newContext({ locale, viewport: { width, height } });
  t.after(() => context.close());
  await context.addInitScript((entries) => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    for (const [key, value] of Object.entries(entries)) localStorage.setItem(key, value);
  }, storage);
  const page = await context.newPage();
  page.errors = [];
  page.on('pageerror', (error) => page.errors.push(error.message));
  await page.goto(page_);
  if (mode !== 'standard') await go(page, mode);
  return page;
}

async function go(page, mode) {
  await page.click('#railToggle');
  await page.click(`.rail [data-mode="${mode}"]`);
}

// Clicks keys by their label, e.g. click(page, 'standard', '8 + 5 ± =').
async function click(page, mode, labels) {
  for (const label of labels.split(' ')) {
    const scope = /^(M[CRS]|M[+-])$/.test(label) ? '#memoryBar' : PANELS[mode];
    await page.locator(scope).getByText(label, { exact: true }).last().click();
  }
}

const display = (page) => page.textContent('#value');

test('clicked keys give the right result', async (t) => {
  const cases = [
    ['standard', '8 × 5 ± ± =', '40'],
    ['standard', '9 √', '3'],
    ['standard', '2 + 3 = = =', '11'],
    ['standard', '5 MS C 2 × MR =', '10'],
    ['scientific', '1 + ( 9 ) √ =', '4'],
    ['scientific', '5 ± x² =', '25'],
    ['scientific', 'sin 3 0 =', '0.5'],
    ['programmer', '2 5 5 HEX', 'FF'],
    ['programmer', '1 2 AND OR 1 =', '13'],
    ['programmer', '1 5 + 1 CE 2 =', '17']
  ];
  for (const [mode, keys, expected] of cases) {
    const page = await open(t, { mode });
    await click(page, mode, keys);
    assert.equal(await display(page), expected, keys);
    assert.deepEqual(page.errors, [], keys);
  }
});

test('the keyboard types, and Enter means equals after a click', async (t) => {
  const page = await open(t);
  await click(page, 'standard', '5 + 3');
  await page.keyboard.press('Enter');
  assert.equal(await display(page), '8');
  await page.keyboard.press('Escape');
  await page.keyboard.type('1,5*2');
  await page.keyboard.press('Enter');
  assert.equal(await display(page), '3');

  await go(page, 'programmer');
  await click(page, 'programmer', 'HEX');
  await page.keyboard.type('fF');
  assert.equal(await display(page), 'FF');
});

test('Enter activates a focused button', async (t) => {
  const page = await open(t);
  await page.focus('#standardPanel [data-value="7"]');
  await page.keyboard.press('Enter');
  assert.equal(await display(page), '7');
  await page.focus('#settingsToggle');
  await page.keyboard.press('Enter');
  assert.ok(await page.isVisible('#settingsPanel'));
});

test('settings keep the focus inside and Escape closes them', async (t) => {
  const page = await open(t);
  await page.click('#settingsToggle');
  for (let i = 0; i < 9; i++) {
    await page.keyboard.press('Tab');
    assert.ok(await page.evaluate(() => Boolean(document.activeElement.closest('#settingsPanel'))));
  }
  await page.keyboard.press('Shift+Tab');
  assert.ok(await page.evaluate(() => Boolean(document.activeElement.closest('#settingsPanel'))));
  await page.keyboard.press('Escape');
  assert.ok(await page.isHidden('#settingsPanel'));
});

test('typing in another module leaves the calculator alone', async (t) => {
  const page = await open(t, { mode: 'date' });
  await page.keyboard.type('5+3=');
  assert.equal(await page.locator('.history__item').count(), 0);
});

test('damaged history does not stop the app', async (t) => {
  for (const raw of ['null', '{}', '[null]', 'oops']) {
    const page = await open(t, { storage: { 'abacus.history.v1': raw } });
    await click(page, 'standard', '5 + 3 =');
    assert.equal(await display(page), '8', raw);
    assert.deepEqual(page.errors, [], raw);
  }
});

test('history, theme and language survive a reload, old keys included', async (t) => {
  const entry = { expression: '1+1', result: '2', value: '2', mode: 'standard', base: 10 };
  const page = await open(t, {
    storage: { 'calculator-pro.history.v1': JSON.stringify([entry]), 'calculator-pro.theme': 'hades', 'calculator-pro.language': 'fr' }
  });
  await click(page, 'standard', '7 + 1 =');
  await page.reload();
  assert.equal(await page.locator('.history__item').count(), 2);
  assert.equal(await page.getAttribute('html', 'data-theme'), 'hades');
  assert.equal(await page.getAttribute('html', 'lang'), 'fr');
  await page.click('#historyToggle');
  await page.locator('.history__item').first().click();
  assert.equal(await display(page), '8');
});

test('Portuguese shows Portuguese numbers, errors and labels', async (t) => {
  const page = await open(t, { locale: 'pt-BR' });
  await click(page, 'standard', '1 2 3 4 , 5');
  assert.equal(await display(page), '1.234,5');
  await click(page, 'standard', 'C 5 ÷ 0 =');
  assert.equal(await display(page), 'Não é possível dividir por zero');
  assert.match(await page.textContent('#themeToggle'), /^Tema: /);
  await go(page, 'conversion');
  const text = await page.innerText('#conversionPanel');
  assert.match(text, /Valor/);
  assert.doesNotMatch(text, /Value/);
});

test('every mode fits the width, and the edge button covers no key', async (t) => {
  for (const width of [320, 390, 430, 721, 1280]) {
    const page = await open(t, { width, height: 700 });
    for (const mode of ['standard', 'scientific', 'programmer', 'date', 'resolution', 'conversion']) {
      if (mode !== 'standard') await go(page, mode);
      const { overflow, covered } = await page.evaluate(() => {
        const box = document.getElementById('railToggle').getBoundingClientRect();
        const hits = [...document.querySelectorAll('.calculator button, .calculator input')].filter((element) => {
          const other = element.getBoundingClientRect();
          return other.width && other.left < box.right && other.right > box.left && other.top < box.bottom && other.bottom > box.top;
        });
        return { overflow: document.documentElement.scrollWidth - innerWidth, covered: hits.length };
      });
      assert.ok(overflow <= 0, `${mode} at ${width}`);
      assert.equal(covered, 0, `${mode} at ${width}`);
    }
  }
});

test('the native window shows every keypad without scrolling', async (t) => {
  const page = await open(t, { width: 430, height: 700 });
  for (const mode of ['standard', 'scientific', 'programmer']) {
    if (mode !== 'standard') await go(page, mode);
    const extra = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    assert.ok(extra <= 0, `${mode} overflows by ${extra}px`);
  }
});
