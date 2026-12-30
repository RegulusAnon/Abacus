const test = require('node:test');
const assert = require('node:assert/strict');
const Calculator = require('../calculator.js');

const KEYS = {
  '+': ['op', '+'], '-': ['op', '-'], '×': ['op', '*'], '÷': ['op', '/'], '^': ['op', '^'],
  AND: ['op', 'and'], OR: ['op', 'or'], XOR: ['op', 'xor'], '<<': ['op', '<<'], '>>': ['op', '>>'],
  '=': ['equals'], '.': ['dot'], '±': ['sign'], '%': ['percent'], '(': ['lp'], ')': ['rp'], π: ['pi'],
  CLR: ['clear'], CE: ['ce'], '⌫': ['backspace'], NOT: ['not'], ANGLE: ['angle'],
  '√': ['func', 'sqrt'], '|x|': ['func', 'abs'], 'x²': ['func', 'square'], '1/x': ['func', 'reciprocal'],
  '!': ['func', 'factorial'],
  BIN: ['base', '2'], OCT: ['base', '8'], DEC: ['base', '10'], HEX: ['base', '16'],
  '8bit': ['word', '8'], '16bit': ['word', '16'], '32bit': ['word', '32'], '64bit': ['word', '64']
};
for (const name of ['sin', 'cos', 'tan', 'log', 'ln', 'asin', 'acos', 'atan']) KEYS[name] = ['func', name];
for (const name of ['MC', 'MR', 'M+', 'M-', 'MS']) KEYS[name] = ['memory', name];

function type(calculator, keys) {
  for (const key of keys.split(' ')) {
    if (KEYS[key]) calculator.press(...KEYS[key]);
    else for (const character of key) calculator.press('digit', character);
  }
}

function press(keys, mode) {
  const calculator = Calculator.create();
  calculator.setMode(mode || 'scientific');
  type(calculator, keys);
  return calculator;
}

function shows(cases, mode) {
  for (const [keys, expected] of cases) {
    const { text, error } = press(keys, mode).display();
    assert.equal(error || text, expected, keys);
  }
}

test('sign toggles only the last operand', () => {
  shows([
    ['5 ±', '-5'], ['5 ± ±', '5'], ['5 ± ± ±', '-5'],
    ['8 + 5 ± =', '3'], ['8 + 5 ± ± =', '13'], ['8 × 5 ± ± =', '40'],
    ['2 + ( 3 ) ± =', '-1'], ['2 + ( 3 ) ± ± =', '5'], ['3 = ± =', '-3']
  ]);
});

test('root and absolute value act on the last operand and show at once', () => {
  shows([
    ['9 √', '3'], ['5 ± |x|', '5'], ['1 + 9 √ =', '4'], ['1 + ( 9 ) √ =', '4'],
    ['√ 9 =', '3'], ['16 √ √', '2'], ['1 ± √ =', 'Domain error']
  ]);
});

test('powers apply to the displayed value', () => {
  shows([
    ['5 ± x² =', '25'], ['3 x² x² =', '81'], ['5 x² 1/x =', '0.04'], ['3 x² ^ 3 =', '729'],
    ['2 ^ 3 x² =', '512'], ['3 ! x² =', '36'], ['0 1/x =', 'Cannot divide by zero']
  ]);
});

test('fifteen digits survive equals', () => {
  shows([
    ['123456789012345 =', '123,456,789,012,345'], ['9999999999999999', '999,999,999,999,999'],
    ['123456789012345 + 1 =', '123,456,789,012,346']
  ]);
});

test('results keep full precision between operations', () => {
  shows([['1 ÷ 3 = × 3 =', '1'], ['0 . 1 + 0 . 2 = - 0 . 3 =', '0'], ['2 √ = x² =', '2']]);
});

test('open parentheses close on their own', () => {
  shows([['sin 30 =', '0.5'], ['2 × ( 3 + 4 =', '14'], ['2 + =', '2'], ['sin =', '0']]);
  assert.equal(press('sin 30 =').expression(), 'sin(30) =');
});

test('adjacent operands multiply', () => {
  shows([['( 2 ) 3 =', '6'], ['2 ( 3 ) =', '6'], ['π 2 =', '6.28318530717959'], ['2 π =', '6.28318530717959']]);
});

test('equals repeats the last operation', () => {
  shows([['2 + 3 = = =', '11'], ['2 + 3 × 4 = =', '56'], ['100 - 10 % = =', '80']]);
  assert.equal(press('5 = = =').state.history.length, 1);
});

test('percent follows the Windows rule', () => {
  shows([
    ['200 + 10 % =', '220'], ['200 - 10 % =', '180'], ['50 %', '0.5'], ['100 + 50 × 10 % =', '105'],
    ['2 × ( 200 + 10 % ) =', '440'], ['200 + ( 10 ) % =', '220']
  ]);
});

test('memory stores, recalls, adds and subtracts', () => {
  shows([
    ['5 MS CLR MR', '5'], ['5 M+ MR', '5'], ['5 M- CLR 2 × MR =', '-10'], ['5 MS 3 + MR =', '8'],
    ['5 MS M+ CLR MR', '10'], ['5 MS MC CLR MR', '0']
  ]);
});

test('typing, deleting and clearing', () => {
  shows([
    ['1 . 50', '1.50'], ['0 .', '0.'], ['5 + 3 CE 7 =', '12'], ['12 ⌫', '1'], ['5 + sin ⌫', '5'],
    ['5 + × 3 =', '15'], ['12 = 3', '3'], ['5 ÷ 0 = 7', '7'], ['5 ÷ 0 =', 'Cannot divide by zero']
  ]);
  assert.equal(press('5 + sin ⌫').expression(), '5+');
});

test('changing the base converts the number', () => {
  shows([
    ['255 HEX', 'FF'], ['255 BIN', '11111111'], ['255 = HEX', 'FF'], ['255 HEX + 1 =', '100'],
    ['12 + 3 HEX =', 'F'], ['HEX FF DEC', '255']
  ], 'programmer');
});

test('programmer entry is limited by the word size', () => {
  shows([
    ['64bit BIN ' + '1'.repeat(70), '1'.repeat(64)], ['8bit 256', '25'], ['64bit HEX FFFFFFFFFFFFFFFFF', 'F'.repeat(16)],
    ['300 8bit', '44'], ['BIN 12', '1']
  ], 'programmer');
});

test('programmer operators', () => {
  shows([
    ['12 AND OR 1 =', '13'], ['12 AND ⌫', '12'], ['8bit NOT', '255'], ['8bit 5 ± =', '251'],
    ['5 + 3 NOT =', '1'], ['8bit 255 + 1 =', '0'], ['1 << 4 =', '16'], ['12 AND NOT 4 =', '8'],
    ['HEX A ±', 'FFFFFFF6'], ['5 . 5', '55'], ['5 %', '5'], ['2 ^ 3 ^ 2 =', '512']
  ], 'programmer');
});

test('the angle unit changes the result', () => {
  shows([['ANGLE sin π =', '0'], ['ANGLE ANGLE sin 100 =', '1']]);
});

test('keys do nothing outside the calculator modes', () => {
  assert.equal(press('5 + 3 =', 'date').state.history.length, 0);
});

test('history entries restore value, base and word size', () => {
  const calculator = press('64bit HEX FFFFFFFFFF =', 'programmer');
  const [entry] = calculator.state.history;
  calculator.setMode('standard');
  calculator.press('digit', '1');
  calculator.loadEntry(entry);
  assert.equal(calculator.display().text, 'FFFFFFFFFF');
  assert.equal(calculator.state.wordSize, 64);

  const older = Calculator.create();
  older.loadEntry({ expression: 'x', result: 'FFFFFFFFFF', value: '1099511627775', mode: 'programmer', base: 16 });
  assert.equal(older.display().text, 'FFFFFFFFFF');
});

test('stored history is validated', () => {
  const good = { expression: '1+1', result: '2', value: '2', mode: 'standard', base: 10 };
  for (const raw of ['null', '{}', '[null]', 'oops', '[{"mode":"xyz","expression":"a","result":"b","value":"1"}]']) {
    assert.deepEqual(Calculator.parseHistory(raw), [], raw);
  }
  assert.deepEqual(Calculator.parseHistory(JSON.stringify([null, good])), [good]);
});

test('random key sequences never throw or show NaN', () => {
  const keys = Object.keys(KEYS).concat([...'0123456789ABCDEF']);
  let seed = 7;
  const random = (n) => (seed = (seed * 48271) % 2147483647) % n;
  for (let run = 0; run < 1500; run++) {
    const sequence = Array.from({ length: 14 }, () => keys[random(keys.length)]);
    const calculator = press(sequence.join(' '), run % 2 ? 'programmer' : 'scientific');
    const { text, error } = calculator.display();
    calculator.expression();
    assert.ok(error !== undefined || /^-?[\dA-F][\dA-F,.]*(e[+-]\d+)?$/.test(text), sequence.join(' ') + ' -> ' + text);
    assert.ok(!error || !/token|Expected|character|Unknown|Invalid/.test(error), sequence.join(' ') + ' -> ' + error);
  }
});
