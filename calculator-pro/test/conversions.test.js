const test = require('node:test');
const assert = require('node:assert/strict');
const CONV = require('../conversions.js');

const category = (id) => CONV.CONVERSIONS.find((item) => item.id === id);

test('volume converts between metric and US units', () => {
  assert.equal(CONV.convertValue(1, 'l', 'ml', category('volume')), 1000);
  assert.ok(Math.abs(CONV.convertValue(1, 'gal-us', 'l', category('volume')) - 3.785411784) < 1e-9);
});

test('length converts miles to kilometers', () => {
  assert.ok(Math.abs(CONV.convertValue(1, 'mi', 'km', category('length')) - 1.609344) < 1e-12);
});

test('temperature handles Celsius, Fahrenheit and Kelvin', () => {
  assert.equal(CONV.convertValue(0, 'c', 'f', category('temperature')), 32);
  assert.equal(CONV.convertValue(100, 'c', 'k', category('temperature')), 373.15);
  assert.equal(CONV.convertValue(32, 'f', 'c', category('temperature')), 0);
});

test('energy converts kilowatt-hours to joules', () => {
  assert.equal(CONV.convertValue(1, 'kwh', 'j', category('energy')), 3.6e6);
});

test('area converts hectares to square meters', () => {
  assert.equal(CONV.convertValue(1, 'ha', 'm2', category('area')), 10000);
});

test('speed converts kilometers per hour to meters per second', () => {
  assert.ok(Math.abs(CONV.convertValue(1, 'kmh', 'mps', category('speed')) - 0.2777777777777778) < 1e-15);
});

test('time converts days to hours', () => {
  assert.equal(CONV.convertValue(1, 'd', 'h', category('time')), 24);
});

test('power converts horsepower to watts', () => {
  assert.ok(Math.abs(CONV.convertValue(1, 'hp', 'w', category('power')) - 745.699872) < 1e-9);
});

test('data converts gigabytes to bytes', () => {
  assert.equal(CONV.convertValue(1, 'gb', 'b', category('data')), 1e9);
});

test('pressure converts bars to pascals', () => {
  assert.equal(CONV.convertValue(1, 'bar', 'pa', category('pressure')), 100000);
});

test('angle converts degrees to radians', () => {
  assert.ok(Math.abs(CONV.convertValue(180, 'deg', 'rad', category('angle')) - Math.PI) < 1e-12);
});

test('conversion rejects invalid values and units', () => {
  assert.equal(CONV.convertValue('abc', 'm', 'cm', category('length')), null);
  assert.equal(CONV.convertValue(1, 'm', 'zzz', category('length')), null);
  assert.equal(CONV.convertValue(1, 'c', 'zzz', category('temperature')), null);
});

test('formatNumber trims noise and handles extremes', () => {
  assert.equal(CONV.formatNumber(0), '0');
  assert.equal(CONV.formatNumber(1 / 3), '0.333333333333');
  assert.ok(CONV.formatNumber(1e15).includes('e'));
});