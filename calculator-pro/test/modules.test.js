const test = require('node:test');
const assert = require('node:assert/strict');
const MODULES = require('../modules.js');

test('parseDate accepts valid ISO dates and rejects impossible ones', () => {
  assert.ok(MODULES.parseDate('2024-02-29'));
  assert.equal(MODULES.parseDate('2023-02-29'), null);
  assert.equal(MODULES.parseDate('2024-13-01'), null);
  assert.equal(MODULES.parseDate('2024-00-10'), null);
  assert.equal(MODULES.parseDate('not-a-date'), null);
  assert.equal(MODULES.parseDate(''), null);
});

test('daysBetween returns signed whole days', () => {
  assert.equal(MODULES.daysBetween('2024-01-01', '2024-01-10'), 9);
  assert.equal(MODULES.daysBetween('2024-01-10', '2024-01-01'), -9);
  assert.equal(MODULES.daysBetween('2024-03-01', '2024-03-01'), 0);
  assert.equal(MODULES.daysBetween('2024-01-01', '2024-12-31'), 365);
  assert.equal(MODULES.daysBetween('2023-01-01', '2024-01-01'), 365);
  assert.equal(MODULES.daysBetween('2024-01-01', '2025-01-01'), 366);
  assert.equal(MODULES.daysBetween('2024-01-01', 'invalid'), null);
});

test('addDays handles month and year boundaries', () => {
  assert.equal(MODULES.addDays('2024-01-31', 1), '2024-02-01');
  assert.equal(MODULES.addDays('2024-03-01', -1), '2024-02-29');
  assert.equal(MODULES.addDays('2024-12-31', 1), '2025-01-01');
  assert.equal(MODULES.addDays('2024-03-01', 0), '2024-03-01');
  assert.equal(MODULES.addDays('2024-01-01', 1.5), null);
  assert.equal(MODULES.addDays('2024-01-01', 'bad'), null);
  assert.equal(MODULES.addDays('bad', 1), null);
});

test('aspectRatio reduces by the greatest common divisor', () => {
  assert.equal(MODULES.aspectRatio(1920, 1080), '16:9');
  assert.equal(MODULES.aspectRatio(1024, 768), '4:3');
  assert.equal(MODULES.aspectRatio(1366, 768), '683:384');
  assert.equal(MODULES.aspectRatio(1, 1), '1:1');
});

test('resolutionInfo computes aspect, megapixels and PPI', () => {
  const info = MODULES.resolutionInfo(1920, 1080, 24);
  assert.equal(info.width, 1920);
  assert.equal(info.height, 1080);
  assert.equal(info.aspect, '16:9');
  assert.equal(info.megapixels, 2.0736);
  assert.ok(info.diagonalPixels > 2202 && info.diagonalPixels < 2203);
  assert.ok(Math.abs(info.ppi - 91.7878) < 0.01);
});

test('resolutionInfo leaves PPI out when no diagonal is given', () => {
  const info = MODULES.resolutionInfo(800, 600, '');
  assert.equal(info.aspect, '4:3');
  assert.equal(info.megapixels, 0.48);
  assert.equal(info.ppi, null);
});

test('resolutionInfo rejects non-positive dimensions', () => {
  assert.equal(MODULES.resolutionInfo(0, 100, 24), null);
  assert.equal(MODULES.resolutionInfo(100, -10, 24), null);
  assert.equal(MODULES.resolutionInfo('', 100, 24), null);
});

test('resolutionInfo treats a zero diagonal as no PPI', () => {
  const info = MODULES.resolutionInfo(100, 100, 0);
  assert.ok(info);
  assert.equal(info.aspect, '1:1');
  assert.equal(info.ppi, null);
});