const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');

const THEMES = ['light', 'dark', 'olympus', 'hades', 'nimbus', 'aegean', 'verde', 'rosa', 'dourado', 'cobre', 'ametista', 'slate'];
const NEW_THEMES = THEMES.slice(2);

function cssBlock(selector) {
  const start = css.indexOf(selector);
  assert.notEqual(start, -1, `${selector} block exists`);
  const end = css.indexOf('\n}', start);
  assert.notEqual(end, -1, `${selector} block closes`);
  return css.slice(start, end);
}

function rootBlock() {
  return cssBlock(':root {');
}

test('settingsTheme lists light, dark and ten new themes', () => {
  const match = html.match(/<select id="settingsTheme">([\s\S]*?)<\/select>/);
  assert.ok(match, 'settingsTheme select exists');
  const values = [...match[1].matchAll(/<option value="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(values, THEMES);
  assert.equal(NEW_THEMES.length, 10);
});

test('every theme defines the surface tokens', () => {
  for (const theme of THEMES) {
    const blockText = theme === 'dark' ? rootBlock() : cssBlock(`[data-theme="${theme}"]`);
    for (const token of ['--bg', '--panel', '--display', '--border', '--key', '--key-hover', '--text', '--muted', '--accent', '--accent-text', '--danger']) {
      assert.match(blockText, new RegExp(`${token}:`), `${theme} defines ${token}`);
    }
  }
});

test('the ten new themes keep the marble pattern', () => {
  for (const theme of NEW_THEMES) {
    const blockText = cssBlock(`[data-theme="${theme}"]`);
    assert.ok(!/--marble:\s*none/.test(blockText), `${theme} keeps the marble pattern`);
  }
  assert.match(css, /background-image: var\(--marble\)/);
});

test('app switches themes through the shared order', () => {
  assert.match(app, /const THEME_ORDER = \['light', 'dark', 'olympus'/);
  assert.match(app, /function syncThemeToggle\(\)/);
  assert.match(app, /THEME_ORDER\.indexOf\(state\.theme\)/);
  assert.match(app, /document\.documentElement\.dataset\.theme = state\.theme;/);
});