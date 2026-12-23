const test = require('node:test');
const assert = require('node:assert/strict');
const Engine = require('../engine.js');

function value(expression, mode) {
  const result = Engine.evaluate(expression, mode);
  assert.equal(result.ok, true, expression + ' failed: ' + result.error);
  return result.value;
}

test('multiplication binds tighter than addition', () => {
  assert.equal(value('2+3*2'), 8);
});

test('parentheses override precedence', () => {
  assert.equal(value('(2+3)*2'), 10);
});

test('exponent is right associative', () => {
  assert.equal(value('2^3^2'), 512);
});

test('unary minus applies after the exponent', () => {
  assert.equal(value('-2^2'), -4);
});

test('floating point noise stays out of the way', () => {
  assert.ok(Math.abs(value('0.1+0.2') - 0.3) < 1e-12);
});

test('percent divides by one hundred', () => {
  assert.equal(value('50%'), 0.5);
  assert.equal(value('200*10%'), 20);
});

test('percent rewrite for addition follows the Windows rule', () => {
  const rewritten = Engine.percentExpression('200+10', 'DEG');
  assert.equal(rewritten, '200+20');
  assert.equal(value(rewritten), 220);
});

test('percent rewrite for subtraction', () => {
  assert.equal(Engine.percentExpression('200-10', 'DEG'), '200-20');
});

test('trigonometry in degrees', () => {
  assert.ok(Math.abs(value('sin(30)') - 0.5) < 1e-12);
  assert.ok(Math.abs(value('cos(60)') - 0.5) < 1e-12);
  assert.ok(Math.abs(value('tan(45)') - 1) < 1e-12);
});

test('trigonometry in radians', () => {
  assert.ok(Math.abs(value('sin(90)', 'RAD') - Math.sin(90)) < 1e-12);
});

test('logarithm and natural log', () => {
  assert.equal(value('log(1000)'), 3);
  assert.ok(Math.abs(value('ln(e)') - 1) < 1e-12);
});

test('square root and absolute value', () => {
  assert.equal(value('sqrt(16)'), 4);
  assert.equal(value('abs(-4)'), 4);
});

test('factorial', () => {
  assert.equal(value('5!'), 120);
  assert.equal(value('0!'), 1);
});

test('inverse sine returns degrees', () => {
  assert.ok(Math.abs(value('asin(0.5)') - 30) < 1e-9);
});

test('division by zero is an error', () => {
  const result = Engine.evaluate('1/0');
  assert.equal(result.ok, false);
  assert.equal(result.error, 'Cannot divide by zero');
});

test('negative square root is a domain error', () => {
  const result = Engine.evaluate('sqrt(-1)');
  assert.equal(result.ok, false);
  assert.equal(result.error, 'Domain error');
});

test('tangent of 90 degrees is undefined', () => {
  assert.equal(Engine.evaluate('tan(90)').ok, false);
});

test('factorial above the supported limit is an error', () => {
  assert.equal(Engine.evaluate('171!').ok, false);
});

test('unknown function is an error', () => {
  assert.equal(Engine.evaluate('foo(2)').ok, false);
});

test('exponent notation parses', () => {
  assert.equal(value('1e3'), 1000);
});

test('formatting adds thousands separators', () => {
  assert.equal(Engine.formatResult(1234567), '1,234,567');
});

test('formatting drops floating point noise', () => {
  assert.equal(Engine.formatResult(0.1 + 0.2), '0.3');
});

test('formatting uses exponent notation for huge values', () => {
  assert.match(Engine.formatResult(1e21), /^1e/);
});

test('formatting handles negative numbers', () => {
  assert.equal(Engine.formatResult(-1234.5), '-1,234.5');
});