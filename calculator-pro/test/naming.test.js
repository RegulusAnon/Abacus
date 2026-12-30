const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const favicon = fs.readFileSync(path.join(root, 'favicon.svg'), 'utf8');
const i18n = require('../i18n.js');

const version = fs.readFileSync(path.join(root, '..', 'VERSION'), 'utf8').trim();

test('the app shell is named Abacus and every file reports the same version', () => {
  assert.match(html, /<title>Abacus<\/title>/);
  assert.match(html, /<h1>Abacus<\/h1>/);
  assert.ok(html.includes('Abacus ' + version));
  assert.doesNotMatch(html, /Calculator Pro/);
  assert.ok(app.includes(`const APP_VERSION = '${version}';`));
  const tauri = path.join(root, '..', 'calculator-tauri', 'src-tauri');
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version, version);
  assert.equal(JSON.parse(fs.readFileSync(path.join(tauri, 'tauri.conf.json'), 'utf8')).version, version);
  assert.ok(fs.readFileSync(path.join(tauri, 'Cargo.toml'), 'utf8').includes(`version = "${version}"`));
  assert.ok(fs.readFileSync(path.join(root, 'launcher.py'), 'utf8').includes(`VERSION = "${version}"`));
});

test('every translation names the app Abacus', () => {
  for (const [language, dictionary] of Object.entries(i18n.TRANSLATIONS)) {
    assert.equal(dictionary['app.name'], 'Abacus', language);
  }
});

test('storage uses Abacus keys and keeps the legacy keys for migration', () => {
  for (const key of ['abacus.history.v1', 'abacus.theme', 'abacus.language']) {
    assert.match(app, new RegExp(key.replace(/\./g, '\\.')));
  }
  for (const key of ['calculator-pro.history.v1', 'calculator-pro.theme', 'calculator-pro.language']) {
    assert.match(app, new RegExp(key.replace(/\./g, '\\.')));
  }
  assert.match(i18n.STORAGE_KEY, /^abacus\.language$/);
});

test('the favicon is the three-stick abacus mark', () => {
  assert.match(favicon, /Ábaco de três hastes/);
  assert.match(favicon, /#122348/);
  assert.match(favicon, /#FFB94D/);
  assert.match(favicon, /#40E1CA/);
  assert.match(favicon, /#FF796D/);
  assert.match(css, /\.rail-toggle__logo img/);
});