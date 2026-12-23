const test = require('node:test');
const assert = require('node:assert/strict');
const Programmer = require('../programmer.js');

function value(expression, base, bits) {
  const result = Programmer.evaluate(expression, base, bits);
  assert.equal(result.ok, true, expression + ' failed: ' + result.error);
  return result.value;
}

test('hex addition', () => {
  assert.equal(Programmer.formatValue(value('FF + 1', 16, 32), 16), '100');
});

test('binary addition', () => {
  assert.equal(Programmer.formatValue(value('1010 + 10', 2, 32), 2), '1100');
});

test('octal parsing and result', () => {
  assert.equal(Programmer.formatValue(value('17 + 1', 8, 32), 8), '20');
});

test('bitwise XOR', () => {
  assert.equal(Programmer.formatValue(value('A xor 5', 16, 32), 16), 'F');
});

test('bitwise AND', () => {
  assert.equal(Programmer.formatValue(value('FF and F0', 16, 32), 16), 'F0');
});

test('bitwise OR', () => {
  assert.equal(Programmer.formatValue(value('A or 5', 16, 32), 16), 'F');
});

test('left shift', () => {
  assert.equal(Programmer.formatValue(value('1 << 4', 10, 32), 10), '16');
});

test('right shift', () => {
  assert.equal(Programmer.formatValue(value('1000 >> 3', 10, 32), 10), '125');
});

test('word size truncates results', () => {
  assert.equal(Programmer.formatValue(value('255 + 1', 10, 8), 10), '0');
});

test('NOT uses the word size', () => {
  assert.equal(Programmer.formatValue(value('not 0', 10, 8), 10), '255');
});

test('exponentiation', () => {
  assert.equal(Programmer.formatValue(value('2 ^ 8', 10, 32), 10), '256');
});

test('division truncates toward zero', () => {
  assert.equal(Programmer.formatValue(value('7 / 2', 10, 32), 10), '3');
});

test('multiplication before addition', () => {
  assert.equal(Programmer.formatValue(value('2 + 3 * 4', 10, 32), 10), '14');
});

test('bitwise operators bind looser than addition', () => {
  assert.equal(Programmer.formatValue(value('2 + 3 and 1', 10, 32), 10), '1');
});

test('parentheses', () => {
  assert.equal(Programmer.formatValue(value('(2 + 3) * 4', 10, 32), 10), '20');
});

test('division by zero is an error', () => {
  assert.equal(Programmer.evaluate('1 / 0', 10, 32).ok, false);
});

test('a digit invalid for the base is an error', () => {
  assert.equal(Programmer.evaluate('8', 2, 8).ok, false);
});

test('unknown words are an error', () => {
  assert.equal(Programmer.evaluate('foo bar', 10, 32).ok, false);
});

test('results are masked to sixty four bits when asked', () => {
  assert.equal(Programmer.formatValue(value('FFFFFFFFFFFFFFFF + 1', 16, 64), 16), '0');
});