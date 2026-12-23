const test = require('node:test');
const assert = require('node:assert/strict');
const I18n = require('../i18n.js');

test('every language defines the same keys as English', () => {
  const base = Object.keys(I18n.TRANSLATIONS.en).sort();
  for (const lang of Object.keys(I18n.TRANSLATIONS)) {
    if (lang === 'en') continue;
    assert.deepEqual(Object.keys(I18n.TRANSLATIONS[lang]).sort(), base, lang);
  }
});

test('interpolation works per language', () => {
  assert.equal(I18n.t('date.diff.result', { days: 9, duration: '1w 2d' }, 'pt-BR'), '9 dias entre si (1w 2d).');
  assert.equal(I18n.t('date.diff.result', { days: 9, duration: '1w 2d' }, 'es'), '9 días entre ellos (1w 2d).');
  assert.equal(I18n.t('date.diff.result', { days: 9, duration: '1w 2d' }, 'fr'), '9 jours d’intervalle (1w 2d).');
});

test('missing keys fall back to the source key', () => {
  assert.equal(I18n.t('missing.key', null, 'es'), 'missing.key');
});

test('setLanguage falls back for unsupported languages', () => {
  assert.equal(I18n.setLanguage('xx', false), 'en');
  assert.equal(I18n.current, 'en');
});

test('new languages are available and translate labels', () => {
  ['it', 'ru', 'zh-CN', 'mn', 'ja', 'ar', 'fa', 'tk', 'de', 'el', 'uk', 'hy', 'az'].forEach((lang) => assert.ok(I18n.LANGUAGES[lang], lang));
  assert.equal(I18n.t('nav.standard', null, 'ja'), '標準');
  assert.equal(I18n.t('nav.standard', null, 'ar'), 'قياسي');
  assert.equal(I18n.t('nav.standard', null, 'tk'), 'Standart');
  assert.equal(I18n.t('nav.standard', null, 'de'), 'Standard');
  assert.equal(I18n.t('nav.standard', null, 'el'), 'Κανονικό');
  assert.equal(I18n.t('nav.standard', null, 'uk'), 'Стандарт');
  assert.equal(I18n.t('nav.standard', null, 'hy'), 'Ստանդարտ');
  assert.equal(I18n.t('nav.standard', null, 'az'), 'Standart');
});