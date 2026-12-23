'use strict';

const ENGINE = window.CalcEngine;
const PROGRAMMER = window.ProgrammerEngine;
const MODULES = window.CalculatorModules;

const valueEl = document.getElementById('value');
const expressionEl = document.getElementById('expression');
const memoryIndicator = document.getElementById('memoryIndicator');
const angleIndicator = document.getElementById('angleIndicator');
const baseIndicator = document.getElementById('baseIndicator');
const memoryBar = document.getElementById('memoryBar');
const historyPanel = document.getElementById('historyPanel');
const historyToggle = document.getElementById('historyToggle');
const historyList = document.getElementById('historyList');
const historyEmpty = document.getElementById('historyEmpty');
const clearHistoryButton = document.getElementById('clearHistory');
const historyClose = document.getElementById('historyClose');
const themeToggle = document.getElementById('themeToggle');
const calculatorDisplay = document.querySelector('.display');
const datePanel = document.getElementById('datePanel');
const resolutionPanel = document.getElementById('resolutionPanel');
const dateStart = document.getElementById('dateStart');
const dateEnd = document.getElementById('dateEnd');
const dateBase = document.getElementById('dateBase');
const dateDays = document.getElementById('dateDays');
const dateDiffResult = document.getElementById('dateDiffResult');
const dateShiftResult = document.getElementById('dateShiftResult');
const dateDiffButton = document.getElementById('dateDiff');
const dateShiftButton = document.getElementById('dateShift');
const resWidth = document.getElementById('resWidth');
const resHeight = document.getElementById('resHeight');
const resDiagonal = document.getElementById('resDiagonal');
const resolutionResult = document.getElementById('resolutionResult');
const resolutionFacts = document.getElementById('resolutionFacts');
const resolutionButton = document.getElementById('resolutionCalc');
const railToggle = document.getElementById('railToggle');
const moduleRail = document.getElementById('moduleRail');
const railBackdrop = document.getElementById('railBackdrop');
const plane = document.getElementById('plane');
const planeCanvas = document.getElementById('planeCanvas');
const planeReset = document.getElementById('planeReset');
const conversionPanel = document.getElementById('conversionPanel');
const conversionGrid = document.getElementById('conversionGrid');
const MEASUREMENTS = window.MeasureConversions;
const settingsPanel = document.getElementById('settingsPanel');
const settingsToggle = document.getElementById('settingsToggle');
const settingsClose = document.getElementById('settingsClose');
const settingsCloseButton = document.getElementById('settingsCloseButton');
const settingsLanguage = document.getElementById('settingsLanguage');
const settingsTheme = document.getElementById('settingsTheme');
const settingsVersion = document.getElementById('settingsVersion');
const footerVersion = document.getElementById('footerVersion');
const APP_VERSION = '0.2.0';
const STORAGE_KEYS = {
  history: 'abacus.history.v1',
  theme: 'abacus.theme',
  language: 'abacus.language'
};
const LEGACY_STORAGE_KEYS = {
  history: 'calculator-pro.history.v1',
  theme: 'calculator-pro.theme',
  language: 'calculator-pro.language'
};
const state = {
  mode: 'standard',
  expr: '',
  justEvaluated: false,
  lastExpression: '',
  error: null,
  memory: 0,
  hasMemory: false,
  angleMode: 'DEG',
  base: 10,
  wordSize: 32,
  history: [],
  theme: 'dark'
};

const THEME_ORDER = ['light', 'dark', 'olympus', 'hades', 'nimbus', 'aegean', 'verde', 'rosa', 'dourado', 'cobre', 'ametista', 'slate'];
const THEME_NAMES = {
  light: 'Light',
  dark: 'Dark',
  olympus: 'Olympus',
  hades: 'Hades',
  nimbus: 'Nimbus',
  aegean: 'Aegean',
  verde: 'Verde',
  rosa: 'Rosa',
  dourado: 'Dourado',
  cobre: 'Cobre',
  ametista: 'Ametista',
  slate: 'Slate'
};

const OPERATOR_END = /(\+|-|\*|\/|\^|<<|>>|and|or|xor|not)$/;
const NUMBER_END = /(\d+\.?\d*(?:[eE][+-]?\d+)?)$/;
const OPERATOR_CHARS = /[+\-*/^]$/;

function key(label, action, value, options) {
  return Object.assign({
    label,
    action,
    value,
    aria: label,
    span: 1,
    digit: null
  }, options || {});
}

const STANDARD_ROWS = [
  [key('C', 'clear'), key('CE', 'ce'), key('⌫', 'backspace', { aria: 'Backspace' }), key('÷', 'op', '/')],
  [key('7', 'digit', '7'), key('8', 'digit', '8'), key('9', 'digit', '9'), key('×', 'op', '*')],
  [key('4', 'digit', '4'), key('5', 'digit', '5'), key('6', 'digit', '6'), key('−', 'op', '-')],
  [key('1', 'digit', '1'), key('2', 'digit', '2'), key('3', 'digit', '3'), key('+', 'op', '+')],
  [key('±', 'sign'), key('%', 'percent'), key('√', 'func', 'sqrt'), key('=', 'equals')],
  [key('0', 'digit', '0', { span: 3 }), key('.', 'dot')]
];

const SCIENTIFIC_FUNCTIONS = [
  [key('sin', 'func', 'sin'), key('cos', 'func', 'cos'), key('tan', 'func', 'tan'), key('log', 'func', 'log'), key('ln', 'func', 'ln')],
  [key('√', 'func', 'sqrt'), key('x²', 'func', 'square'), key('1/x', 'func', 'reciprocal'), key('|x|', 'func', 'abs'), key('!', 'func', 'factorial')],
  [key('asin', 'func', 'asin'), key('acos', 'func', 'acos'), key('atan', 'func', 'atan'), key('π', 'pi'), key('^', 'op', '^')],
  [key('(', 'lp'), key(')', 'rp'), key('±', 'sign'), key('%', 'percent'), key('⌫', 'backspace', { aria: 'Backspace' })]
];

const SCIENTIFIC_ROWS = [
  [key('C', 'clear', null, { span: 2 }), key('CE', 'ce'), key('÷', 'op', '/')],
  [key('7', 'digit', '7'), key('8', 'digit', '8'), key('9', 'digit', '9'), key('×', 'op', '*')],
  [key('4', 'digit', '4'), key('5', 'digit', '5'), key('6', 'digit', '6'), key('−', 'op', '-')],
  [key('1', 'digit', '1'), key('2', 'digit', '2'), key('3', 'digit', '3'), key('+', 'op', '+')],
  [key('0', 'digit', '0', { span: 2 }), key('.', 'dot'), key('=', 'equals')]
];

const PROGRAMMER_BASE_ROWS = [
  [key('BIN', 'base', '2'), key('OCT', 'base', '8'), key('HEX', 'base', '16'), key('DEC', 'base', '10')]
];

const PROGRAMMER_WORD_ROWS = [
  [key('8', 'word', '8'), key('16', 'word', '16'), key('32', 'word', '32'), key('64', 'word', '64')]
];

const PROGRAMMER_FUNCTIONS = [
  [key('AND', 'op', 'and'), key('OR', 'op', 'or'), key('XOR', 'op', 'xor'), key('NOT', 'not')],
  [key('<<', 'op', '<<'), key('>>', 'op', '>>'), key('^', 'op', '^'), key('C', 'clear')],
  [key('(', 'lp'), key(')', 'rp'), key('±', 'sign'), key('⌫', 'backspace', { aria: 'Backspace' })]
];

const PROGRAMMER_DIGIT_ROWS = [
  [key('1', 'digit', '1', { digit: '1' }), key('2', 'digit', '2', { digit: '2' }), key('3', 'digit', '3', { digit: '3' }), key('4', 'digit', '4', { digit: '4' }), key('+', 'op', '+')],
  [key('5', 'digit', '5', { digit: '5' }), key('6', 'digit', '6', { digit: '6' }), key('7', 'digit', '7', { digit: '7' }), key('8', 'digit', '8', { digit: '8' }), key('−', 'op', '-')],
  [key('9', 'digit', '9', { digit: '9' }), key('A', 'digit', 'A', { digit: 'A' }), key('B', 'digit', 'B', { digit: 'B' }), key('C', 'digit', 'C', { digit: 'C' }), key('×', 'op', '*')],
  [key('D', 'digit', 'D', { digit: 'D' }), key('E', 'digit', 'E', { digit: 'E' }), key('F', 'digit', 'F', { digit: 'F' }), key('0', 'digit', '0', { digit: '0' }), key('÷', 'op', '/')],
  [key('=', 'equals', null, { span: 5 })]
];

function buildGrid(container, rows) {
  container.textContent = '';
  rows.forEach((row) => {
    row.forEach((item) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'key';
      button.textContent = item.label;
      button.setAttribute('aria-label', item.aria);
      button.dataset.action = item.action;
      if (item.value !== undefined && item.value !== null) button.dataset.value = item.value;
      if (item.digit) button.dataset.digit = item.digit;
      if (item.span > 1) button.style.gridColumn = 'span ' + item.span;

      if (item.cls) {
        button.classList.add(item.cls);
      } else if (item.action === 'op') {
        button.classList.add('key--operator');
      } else if (item.action === 'equals') {
        button.classList.add('key--equals');
      } else if (['func', 'lp', 'rp', 'pi', 'backspace', 'ce', 'sign', 'percent', 'factorial'].includes(item.action)) {
        button.classList.add('key--function');
      }
      if (item.action === 'base' || item.action === 'word') {
        button.classList.add('key--utility');
      }

      container.appendChild(button);
    });
  });
}

function buildPads() {
  buildGrid(document.querySelector('[data-pad="standard"]'), STANDARD_ROWS);
  buildGrid(document.querySelector('[data-pad="scientific-functions"]'), SCIENTIFIC_FUNCTIONS);
  buildGrid(document.querySelector('[data-pad="scientific"]'), SCIENTIFIC_ROWS);
  buildGrid(document.querySelector('[data-pad="base"]'), PROGRAMMER_BASE_ROWS);
  buildGrid(document.querySelector('[data-pad="word"]'), PROGRAMMER_WORD_ROWS);
  buildGrid(document.querySelector('[data-pad="programmer-functions"]'), PROGRAMMER_FUNCTIONS);
  buildGrid(document.querySelector('[data-pad="programmer"]'), PROGRAMMER_DIGIT_ROWS);
}

function pretty(expression, mode) {
  let text = expression.replace(/\*/g, '×').replace(/\//g, '÷');
  if (mode === 'programmer') {
    text = text.replace(/\band\b/g, 'AND').replace(/\bor\b/g, 'OR')
      .replace(/\bxor\b/g, 'XOR').replace(/\bnot\b/g, 'NOT');
  }
  return text;
}

function parenthesesOpen(expression) {
  let depth = 0;
  for (const ch of expression) {
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
  }
  return depth;
}

function evaluateExpression(expression) {
  if (state.mode === 'programmer') {
    if (expression.trim() === '') return { ok: true, text: '0', value: 0n };
    const result = PROGRAMMER.evaluate(expression, state.base, state.wordSize);
    if (!result.ok) return { ok: false, error: result.error };
    return {
      ok: true,
      value: result.value,
      text: PROGRAMMER.formatValue(result.value, state.base)
    };
  }

  if (expression.trim() === '') return { ok: true, text: '0', value: 0 };
  const result = ENGINE.evaluate(expression, state.angleMode);
  if (!result.ok) return { ok: false, error: result.error };
  return { ok: true, value: result.value, text: ENGINE.formatResult(result.value) };
}

function fallbackText() {
  let candidate = state.expr;

  for (let attempt = 0; attempt < 6; attempt++) {
    if (candidate.trim() === '') return '0';
    const result = evaluateExpression(candidate);
    if (result.ok) return result.text;

    const next = candidate.replace(OPERATOR_END, '');
    if (next === candidate) break;
    candidate = next;
  }

  const match = state.expr.match(NUMBER_END);
  if (!match) return '0';

  if (state.mode === 'programmer') {
    try {
      return PROGRAMMER.formatValue(BigInt(match[1]), state.base);
    } catch (error) {
      return '0';
    }
  }

  return ENGINE.formatResult(Number(match[1]));
}

function displayText() {
  if (state.error) return state.error;
  const result = evaluateExpression(state.expr);
  if (result.ok) return result.text;
  return fallbackText();
}

function baseName(base) {
  return { 2: 'BIN', 8: 'OCT', 10: 'DEC', 16: 'HEX' }[base] || 'DEC';
}

function render() {
  const isModule = state.mode === 'date' || state.mode === 'resolution' || state.mode === 'conversion';
  document.getElementById('standardPanel').classList.toggle('is-hidden', state.mode !== 'standard');
  document.getElementById('scientificPanel').classList.toggle('is-hidden', state.mode !== 'scientific');
  document.getElementById('programmerPanel').classList.toggle('is-hidden', state.mode !== 'programmer');
  datePanel.classList.toggle('is-hidden', state.mode !== 'date');
  resolutionPanel.classList.toggle('is-hidden', state.mode !== 'resolution');
  conversionPanel.classList.toggle('is-hidden', state.mode !== 'conversion');
  calculatorDisplay.classList.toggle('is-hidden', isModule);

  document.querySelectorAll('[data-mode]').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.mode === state.mode);
  });

  memoryBar.classList.toggle('is-hidden', isModule || state.mode === 'programmer');
  memoryIndicator.hidden = !(state.hasMemory && state.mode !== 'programmer');
  angleIndicator.hidden = state.mode !== 'scientific';
  baseIndicator.hidden = state.mode !== 'programmer';

  if (state.mode === 'scientific') angleIndicator.textContent = state.angleMode;
  if (state.mode === 'programmer') baseIndicator.textContent = baseName(state.base);

  document.querySelectorAll('[data-pad="base"] button').forEach((button) => {
    button.classList.toggle('is-active', Number(button.dataset.value) === state.base);
  });
  document.querySelectorAll('[data-pad="word"] button').forEach((button) => {
    button.classList.toggle('is-active', Number(button.dataset.value) === state.wordSize);
  });

  document.querySelectorAll('[data-pad="programmer"] [data-digit]').forEach((button) => {
    button.disabled = parseInt(button.dataset.digit, 16) >= state.base;
  });

  const text = displayText();
  valueEl.textContent = text;
  valueEl.classList.toggle('is-long', text.length > 12);
  valueEl.classList.toggle('is-very-long', text.length > 18);

  expressionEl.textContent = expressionLine();
  syncThemeToggle();

  if (state.mode === 'resolution') requestAnimationFrame(drawPlane);
}

function expressionLine() {
  if (state.lastExpression && state.justEvaluated) return state.lastExpression + ' =';
  return pretty(state.expr, state.mode);
}

function resetExpression() {
  state.expr = '';
  state.justEvaluated = false;
  state.lastExpression = '';
  state.error = null;
}

function clearAll() {
  resetExpression();
  render();
}

function clearEntry() {
  if (state.error) {
    clearAll();
    return;
  }
  const match = state.expr.match(NUMBER_END);
  if (match) {
    state.expr = state.expr.slice(0, match.index) + '0' + state.expr.slice(match.index + match[1].length);
  } else if (state.expr.endsWith(')')) {
    state.expr = '0';
  } else {
    state.expr = '0';
  }
  state.justEvaluated = false;
  state.lastExpression = '';
  render();
}

function inputDigit(digit) {
  if (state.error) resetExpression();
  if (state.justEvaluated) {
    state.expr = digit;
    state.justEvaluated = false;
    state.lastExpression = '';
  } else if (state.expr === '0') {
    state.expr = digit;
  } else if (state.expr === '-0') {
    state.expr = '-' + digit;
  } else {
    const match = state.expr.match(NUMBER_END);
    const current = match ? match[1] : '';
    if (current.replace(/\./g, '').length >= 15) return;
    state.expr += digit;
  }
  render();
}

function inputDot() {
  if (state.error) resetExpression();
  if (state.justEvaluated) {
    state.expr = '0.';
    state.justEvaluated = false;
    state.lastExpression = '';
  } else {
    const match = state.expr.match(/(\d*\.?\d*)$/);
    const current = match ? match[1] : '';
    if (current.includes('.')) return;
    if (current === '') {
      if (state.expr === '' || /[+\-*/^(]$/.test(state.expr)) state.expr += '0.';
    } else {
      state.expr += '.';
    }
  }
  render();
}

function inputOperator(value) {
  if (state.error) return;
  if (state.justEvaluated) {
    state.justEvaluated = false;
    state.lastExpression = '';
  }
  let expression = state.expr;
  if (value === 'and' || value === 'or' || value === 'xor' || value === 'not') {
    value = ' ' + value + ' ';
  }
  if (expression === '') expression = '0';
  if (OPERATOR_END.test(expression)) {
    expression = expression.replace(OPERATOR_END, value);
  } else {
    expression += value;
  }
  state.expr = expression;
  render();
}

function inputOpenParen() {
  if (state.error) resetExpression();
  if (state.justEvaluated) {
    state.justEvaluated = false;
    state.lastExpression = '';
  }
  const prefix = /[0-9.)]$/.test(state.expr) || /[!%]$/.test(state.expr) ? '*' : '';
  state.expr += prefix + '(';
  render();
}

function inputCloseParen() {
  if (state.error) return;
  if (parenthesesOpen(state.expr) <= 0) return;
  if (OPERATOR_END.test(state.expr)) return;
  state.expr += ')';
  render();
}

function inputFunction(name) {
  if (state.error) resetExpression();
  if (state.justEvaluated) {
    state.justEvaluated = false;
    state.lastExpression = '';
  }
  const prefix = /[0-9.)]$/.test(state.expr) || /[!%]$/.test(state.expr) ? '*' : '';
  state.expr += prefix + name + '(';
  render();
}

function inputPi() {
  if (state.error) resetExpression();
  if (state.justEvaluated) {
    state.justEvaluated = false;
    state.lastExpression = '';
  }
  const prefix = /[0-9.)]$/.test(state.expr) || /[!%]$/.test(state.expr) ? '*' : '';
  state.expr += prefix + 'pi';
  render();
}

function inputFactorial() {
  if (state.error) resetExpression();
  if (state.justEvaluated) {
    state.justEvaluated = false;
    state.lastExpression = '';
  }
  if (!/[\d.)]$/.test(state.expr) && !/[!%]$/.test(state.expr)) return;
  state.expr += '!';
  render();
}

function trailingNumber(expression) {
  const match = expression.match(NUMBER_END);
  if (!match) return null;

  let start = match.index;
  const before = expression.slice(0, start);
  if (before.endsWith('-') && (before.length === 1 || /[+\-*/^(]$/.test(before.slice(0, -1)))) {
    start -= 1;
  }

  return { text: expression.slice(start), start };
}

function wrapTrailing(open, close) {
  if (state.error) return;
  if (state.justEvaluated) {
    state.justEvaluated = false;
    state.lastExpression = '';
  }
  const expression = state.expr;
  if (expression.endsWith(')')) {
    state.expr = open + expression + close;
    return;
  }
  const match = trailingNumber(expression);
  if (match) {
    state.expr = expression.slice(0, match.start) + open + match.text + close;
    return;
  }
  state.expr = open + expression + close;
}

function inputNot() {
  if (state.error) resetExpression();
  if (state.justEvaluated) {
    state.justEvaluated = false;
    state.lastExpression = '';
  }
  state.expr = 'not(' + (state.expr || '0') + ')';
  render();
}

function inputSquare() {
  if (state.error) return;
  if (!/[\d.)]$/.test(state.expr) && !/[!%]$/.test(state.expr)) return;
  if (state.justEvaluated) {
    state.justEvaluated = false;
    state.lastExpression = '';
  }
  state.expr += '^2';
  render();
}

function inputReciprocal() {
  if (state.error) return;
  if (!/[\d.)]$/.test(state.expr) && !/[!%]$/.test(state.expr)) return;
  if (state.justEvaluated) {
    state.justEvaluated = false;
    state.lastExpression = '';
  }
  state.expr += '^-1';
  render();
}

function inputAbs() {
  wrapTrailing('abs(', ')');
}

function inputSqrt() {
  wrapTrailing('sqrt(', ')');
}

function inputPercent() {
  if (state.error) return;
  if (state.justEvaluated) {
    state.justEvaluated = false;
    state.lastExpression = '';
  }
  const replaced = ENGINE.percentExpression(state.expr, state.angleMode);
  state.expr = replaced === null ? state.expr + '%' : replaced;
  render();
}

function inputSign() {
  if (state.error) resetExpression();
  const expression = state.expr;
  const match = trailingNumber(expression);

  if (match) {
    if (match.text.startsWith('-')) {
      state.expr = expression.slice(0, match.start - 1) + expression.slice(match.start);
    } else {
      state.expr = expression.slice(0, match.start) + '-' + match.text;
    }
  } else if (expression.endsWith(')')) {
    state.expr = '-(' + expression + ')';
  } else {
    return;
  }

  state.justEvaluated = false;
  state.lastExpression = '';
  render();
}

function backspace() {
  if (state.error) {
    clearAll();
    return;
  }
  let expression = state.expr;
  const removable = ['<<', '>>', 'xor', 'and', 'or', 'not'];
  const matched = removable.find((token) => expression.endsWith(token));
  if (matched) expression = expression.slice(0, -matched.length);
  else expression = expression.slice(0, -1);

  state.expr = expression;
  state.justEvaluated = false;
  state.lastExpression = '';
  render();
}

function equals() {
  if (state.error) return;
  if (state.expr.trim() === '') return;

  const result = evaluateExpression(state.expr);
  if (!result.ok) {
    state.error = result.error;
    render();
    return;
  }

  const entry = {
    expression: pretty(state.expr, state.mode),
    result: result.text,
    value: state.mode === 'programmer' ? result.value.toString(10) : ENGINE.formatRaw(result.value),
    mode: state.mode,
    base: state.base
  };

  state.history.unshift(entry);
  if (state.history.length > 100) state.history.length = 100;
  saveHistory();
  renderHistory();

  state.expr = state.mode === 'programmer' ? result.text : ENGINE.formatRaw(result.value);
  state.lastExpression = entry.expression;
  state.justEvaluated = true;
  state.error = null;
  render();
}

function currentValue() {
  const result = evaluateExpression(state.expr);
  return result.ok ? result.value : 0;
}

function memoryAction(action) {
  if (state.mode === 'programmer') return;

  if (action === 'MC') {
    state.memory = 0;
    state.hasMemory = false;
  } else if (action === 'M+') {
    state.memory += Number(currentValue());
    state.hasMemory = state.memory !== 0;
  } else if (action === 'M-') {
    state.memory -= Number(currentValue());
    state.hasMemory = state.memory !== 0;
  } else if (action === 'MR') {
    if (state.error) resetExpression();
    if (state.justEvaluated) {
      state.justEvaluated = false;
      state.lastExpression = '';
    }
    const needsMultiply = /[0-9.)]$/.test(state.expr) || /[!%]$/.test(state.expr);
    state.expr += (needsMultiply && state.expr !== '' ? '*' : '') + ENGINE.formatRaw(state.memory);
  }
  render();
}

function cycleAngle() {
  const modes = ['DEG', 'RAD', 'GRAD'];
  const index = modes.indexOf(state.angleMode);
  state.angleMode = modes[(index + 1) % modes.length];
  render();
}

function setBase(base) {
  state.base = base;
  render();
}

function setWordSize(size) {
  state.wordSize = size;
  render();
}

function setMode(mode) {
  state.mode = mode;
  state.expr = '';
  state.justEvaluated = false;
  state.lastExpression = '';
  state.error = null;
  render();
}

function loadEntry(entry) {
  state.mode = entry.mode;
  if (entry.mode === 'programmer') {
    state.base = entry.base || 10;
    state.expr = PROGRAMMER.formatValue(BigInt(entry.value), state.base);
  } else {
    state.expr = entry.value;
  }
  state.justEvaluated = true;
  state.lastExpression = entry.expression;
  state.error = null;
  render();
}

function readStored(key, legacyKey) {
  try {
    const value = localStorage.getItem(key);
    if (value !== null) return value;
    return localStorage.getItem(legacyKey);
  } catch (error) {
    return null;
  }
}

function writeStored(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    // Storage is optional; the theme still applies for this session.
  }
}

function saveHistory() {
  writeStored(STORAGE_KEYS.history, JSON.stringify(state.history));
}

function loadHistory() {
  const raw = readStored(STORAGE_KEYS.history, LEGACY_STORAGE_KEYS.history);
  if (!raw) return;
  try {
    state.history = JSON.parse(raw);
  } catch (error) {
    state.history = [];
  }
  if (localStorage.getItem(STORAGE_KEYS.history) === null) {
    writeStored(STORAGE_KEYS.history, raw);
  }
}

function renderHistory() {
  historyList.textContent = '';
  historyEmpty.classList.toggle('is-hidden', state.history.length > 0);

  state.history.forEach((entry) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'history__item';

    const expression = document.createElement('span');
    expression.className = 'history__expr';
    expression.textContent = entry.expression + ' =';

    const result = document.createElement('span');
    result.className = 'history__result';
    result.textContent = entry.result;

    button.append(expression, result);
    button.addEventListener('click', () => loadEntry(entry));
    item.appendChild(button);
    historyList.appendChild(item);
  });
}

function syncThemeToggle() {
  if (state.theme === 'light' || state.theme === 'dark') {
    themeToggle.textContent = state.theme === 'dark' ? I18n.t('theme.actionLight') : I18n.t('theme.actionDark');
  } else {
    themeToggle.textContent = `Theme: ${THEME_NAMES[state.theme] || state.theme}`;
  }
}

function applyTheme() {
  document.documentElement.dataset.theme = state.theme;
  syncThemeToggle();
}

function toggleTheme() {
  const current = THEME_ORDER.indexOf(state.theme);
  state.theme = THEME_ORDER[current >= 0 ? (current + 1) % THEME_ORDER.length : 0];
  try {
    writeStored(STORAGE_KEYS.theme, state.theme);
  } catch (error) {
    // Theme still applies for this session.
  }
  applyTheme();
  render();
}

function handleAction(action, value) {
  switch (action) {
    case 'digit': return inputDigit(value);
    case 'dot': return inputDot();
    case 'op': return inputOperator(value);
    case 'equals': return equals();
    case 'clear': return clearAll();
    case 'ce': return clearEntry();
    case 'backspace': return backspace();
    case 'sign': return inputSign();
    case 'percent': return inputPercent();
    case 'func':
      if (value === 'factorial') return inputFactorial();
      if (value === 'sqrt') return inputSqrt();
      if (value === 'square') return inputSquare();
      if (value === 'reciprocal') return inputReciprocal();
      if (value === 'abs') return inputAbs();
      return inputFunction(value);
    case 'lp': return inputOpenParen();
    case 'rp': return inputCloseParen();
    case 'pi': return inputPi();
    case 'not': return inputNot();
    case 'angle': return cycleAngle();
    case 'memory': return memoryAction(value);
    case 'base': return setBase(Number(value));
    case 'word': return setWordSize(Number(value));
    default: return;
  }
}

function handleKey(event) {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.key === 'Escape' && settingsPanel && !settingsPanel.classList.contains('is-hidden')) return;
  if (event.key === 'Escape' && settingsPanel && !settingsPanel.classList.contains('is-hidden')) return;
  if (event.target.closest('input, select, textarea, .rail')) return;
  const keyName = event.key;

  if (/^[0-9]$/.test(keyName)) {
    inputDigit(keyName);
    event.preventDefault();
  } else if (keyName === '.') {
    inputDot();
    event.preventDefault();
  } else if (keyName === '+' || keyName === '-') {
    inputOperator(keyName);
    event.preventDefault();
  } else if (keyName === '*') {
    inputOperator('*');
    event.preventDefault();
  } else if (keyName === '/') {
    inputOperator('/');
    event.preventDefault();
  } else if (keyName === '^') {
    inputOperator('^');
    event.preventDefault();
  } else if (keyName === '%') {
    inputPercent();
    event.preventDefault();
  } else if (keyName === '(') {
    inputOpenParen();
    event.preventDefault();
  } else if (keyName === ')') {
    inputCloseParen();
    event.preventDefault();
  } else if (keyName === '!') {
    inputFactorial();
    event.preventDefault();
  } else if (keyName === 'Enter' || keyName === '=') {
    equals();
    event.preventDefault();
  } else if (keyName === 'Backspace') {
    backspace();
    event.preventDefault();
  } else if (keyName === 'Escape') {
    clearAll();
    event.preventDefault();
  }
}

function formatDuration(days) {
  const absolute = Math.abs(days);
  const weeks = Math.floor(absolute / 7);
  const rest = absolute % 7;
  const parts = [];
  if (weeks > 0) parts.push(weeks + 'w');
  if (rest > 0 || weeks === 0) parts.push(rest + 'd');
  return parts.join(' ');
}

function calculateDateDiff() {
  const days = MODULES.daysBetween(dateStart.value, dateEnd.value);
  if (days === null) {
    dateDiffResult.textContent = I18n.t('date.diff.empty');
    return;
  }
  if (days === 0) {
    dateDiffResult.textContent = I18n.t('date.diff.same');
    return;
  }
  dateDiffResult.textContent = I18n.t('date.diff.result', { days: Math.abs(days), duration: formatDuration(days) });
}

function calculateDateShift() {
  const days = Number(dateDays.value);
  if (!dateBase.value || !Number.isFinite(days) || !Number.isInteger(days)) {
    dateShiftResult.textContent = I18n.t('date.shift.empty');
    return;
  }
  const result = MODULES.addDays(dateBase.value, days);
  if (!result) {
    dateShiftResult.textContent = I18n.t('date.shift.empty');
    return;
  }
  const sign = days > 0 ? '+' : '';
  dateShiftResult.textContent = I18n.t('date.shift.result', { date: result, sign, days });
}

function renderResolutionFacts(info) {
  resolutionFacts.textContent = '';
  const rows = [
    [I18n.t('resolution.facts.aspect'), info.aspect],
    [I18n.t('resolution.facts.megapixels'), info.megapixels.toFixed(2) + ' MP'],
    [I18n.t('resolution.facts.diagonal'), Math.round(info.diagonalPixels) + ' px']
  ];
  rows.push([I18n.t('resolution.facts.ppi'), info.ppi === null ? I18n.t('resolution.facts.notProvided') : info.ppi.toFixed(1)]);

  rows.forEach(([label, value]) => {
    const item = document.createElement('li');
    const labelSpan = document.createElement('span');
    const valueSpan = document.createElement('span');
    labelSpan.textContent = label;
    valueSpan.textContent = value;
    item.append(labelSpan, valueSpan);
    resolutionFacts.appendChild(item);
  });
}

function calculateResolution() {
  const width = Number(resWidth.value);
  const height = Number(resHeight.value);
  const diagonal = resDiagonal.value === '' ? null : Number(resDiagonal.value);
  const info = MODULES.resolutionInfo(width, height, diagonal);
  if (!info) {
    resolutionResult.textContent = I18n.t('resolution.empty');
    resolutionFacts.textContent = '';
    return;
  }
  resolutionResult.textContent = info.width + ' × ' + info.height + ' px';
  renderResolutionFacts(info);
}

const planeState = { offsetX: 0, offsetY: 0, scale: 1, dragging: false, lastX: 0, lastY: 0 };

function drawPlane() {
  const rect = planeCanvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  const dpr = window.devicePixelRatio || 1;
  planeCanvas.width = Math.round(rect.width * dpr);
  planeCanvas.height = Math.round(rect.height * dpr);

  const ctx = planeCanvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, rect.width, rect.height);

  const unit = 40 * planeState.scale;
  const originX = rect.width / 2 + planeState.offsetX;
  const originY = rect.height / 2 + planeState.offsetY;

  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(127, 127, 127, 0.16)';
  ctx.beginPath();
  for (let value = Math.ceil(-originX / unit / 5) * 5; value * unit <= rect.width - originX; value += 5) {
    const px = Math.round(originX + value * unit) + 0.5;
    ctx.moveTo(px, 0);
    ctx.lineTo(px, rect.height);
  }
  for (let value = Math.ceil(-originY / unit / 5) * 5; value * unit <= rect.height - originY; value += 5) {
    const py = Math.round(originY + value * unit) + 0.5;
    ctx.moveTo(0, py);
    ctx.lineTo(rect.width, py);
  }
  ctx.stroke();

  ctx.strokeStyle = 'rgba(127, 127, 127, 0.5)';
  ctx.beginPath();
  ctx.moveTo(Math.round(originX) + 0.5, 0);
  ctx.lineTo(Math.round(originX) + 0.5, rect.height);
  ctx.moveTo(0, Math.round(originY) + 0.5);
  ctx.lineTo(rect.width, Math.round(originY) + 0.5);
  ctx.stroke();

  const styles = getComputedStyle(document.documentElement);
  const muted = styles.getPropertyValue('--muted').trim() || '#9aa0a8';
  ctx.fillStyle = muted;
  ctx.font = '10px system-ui, sans-serif';

  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let value = Math.ceil(-originX / unit / 5) * 5; value * unit <= rect.width - originX; value += 5) {
    const px = originX + value * unit;
    if (px < 24 || px > rect.width - 24) continue;
    ctx.fillText(String(value), px, originY + 6);
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (let value = Math.ceil(-originY / unit / 5) * 5; value * unit <= rect.height - originY; value += 5) {
    const py = originY + value * unit;
    if (py < 24 || py > rect.height - 24) continue;
    ctx.fillText(String(value), 6, py);
  }
}

function setRailOpen(open) {
  moduleRail.classList.toggle('is-open', open);
  railToggle.dataset.state = open ? 'open' : 'closed';
  railToggle.setAttribute('aria-expanded', String(open));
  railToggle.setAttribute('aria-label', open ? 'Close modules' : 'Open modules');
  railBackdrop.classList.toggle('is-hidden', !open);
}

function buildConverters() {
  if (!conversionGrid) return;
  conversionGrid.textContent = '';

  MEASUREMENTS.CONVERSIONS.forEach((category) => {
    const block = document.createElement('div');
    block.className = 'converter';
    block.dataset.converter = category.id;

    const title = document.createElement('h3');
    title.className = 'converter__title';
    title.textContent = I18n.t('conversion.category.' + category.id);
    block.appendChild(title);

    const valueLabel = document.createElement('label');
    valueLabel.className = 'field';
    const value = document.createElement('input');
    value.type = 'number';
    value.className = 'conv-value';
    value.value = '1';
    value.setAttribute('aria-label', I18n.t('conversion.value') + ' — ' + title.textContent);
    valueLabel.appendChild(document.createTextNode(I18n.t('conversion.value')));
    valueLabel.appendChild(value);
    block.appendChild(valueLabel);

    const row = document.createElement('div');
    row.className = 'conv-row';

    const from = document.createElement('select');
    const to = document.createElement('select');
    from.className = 'conv-from';
    to.className = 'conv-to';
    const ids = Object.keys(category.units);

    ids.forEach((id, index) => {
      from.add(new Option(category.units[id].label, id));
      to.add(new Option(category.units[id].label, id));
      if (index === 0) from.value = id;
      if (index === 1) to.value = id;
    });
    if (ids.length > 1) to.value = ids[1];
    else to.value = ids[0];

    const arrow = document.createElement('span');
    arrow.className = 'conv-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '→';

    row.append(from, arrow, to);
    block.appendChild(row);

    const result = document.createElement('p');
    result.className = 'conv-result';
    block.appendChild(result);

    conversionGrid.appendChild(block);
  });

  updateConverters();
}

function updateConverters() {
  if (!conversionGrid) return;
  MEASUREMENTS.CONVERSIONS.forEach((category) => {
    const block = conversionGrid.querySelector(`[data-converter="${category.id}"]`);
    if (!block) return;
    const value = block.querySelector('.conv-value');
    const from = block.querySelector('.conv-from');
    const to = block.querySelector('.conv-to');
    const result = block.querySelector('.conv-result');
    if (!value || !from || !to || !result) return;

    const numeric = Number(value.value);
    const converted = MEASUREMENTS.convertValue(numeric, from.value, to.value, category);
    result.textContent = Number.isFinite(converted)
      ? `${MEASUREMENTS.formatNumber(numeric)} ${from.options[from.selectedIndex].textContent} = ${MEASUREMENTS.formatNumber(converted)} ${to.options[to.selectedIndex].textContent}`
      : I18n.t('conversion.invalid');
  });
}

function refreshLocalized() {
  document.querySelectorAll('#conversionGrid .converter').forEach((block) => {
    const category = MEASUREMENTS.CONVERSIONS.find((item) => item.id === block.dataset.converter);
    if (!category) return;
    const title = block.querySelector('.converter__title');
    if (title) title.textContent = I18n.t('conversion.category.' + category.id);
  });
  updateConverters();
  renderHistory();

  if (state.mode === 'date') {
    if (dateStart.value && dateEnd.value) calculateDateDiff();
    else dateDiffResult.textContent = I18n.t('date.diff.empty');
    if (dateBase.value && dateDays.value !== '') calculateDateShift();
    else dateShiftResult.textContent = I18n.t('date.shift.empty');
  } else if (state.mode === 'resolution') {
    calculateResolution();
  }

  if (footerVersion) footerVersion.textContent = `${I18n.t('app.name')} ${APP_VERSION}`;
  if (settingsVersion) settingsVersion.textContent = APP_VERSION;

  render();
}

function setSettingsOpen(open) {
  if (!settingsPanel) return;
  settingsPanel.classList.toggle('is-hidden', !open);
  settingsToggle.setAttribute('aria-expanded', String(open));
  if (open) settingsLanguage.focus();
}


function bindEvents() {
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    handleAction(button.dataset.action, button.dataset.value);
  });

  document.querySelectorAll('[data-mode]').forEach((button) => {
    button.addEventListener('click', () => {
      setMode(button.dataset.mode);
      if (button.closest('.rail')) setRailOpen(false);
    });
  });

  railToggle.addEventListener('click', () => {
    setRailOpen(!moduleRail.classList.contains('is-open'));
  });

  railBackdrop.addEventListener('click', () => setRailOpen(false));

  historyToggle.addEventListener('click', () => {
    const isOpen = historyPanel.classList.toggle('is-open');
    historyToggle.setAttribute('aria-expanded', String(isOpen));
  });

  historyClose.addEventListener('click', () => {
    historyPanel.classList.remove('is-open');
    historyToggle.setAttribute('aria-expanded', 'false');
    historyToggle.focus();
  });

  clearHistoryButton.addEventListener('click', () => {
    state.history = [];
    saveHistory();
    renderHistory();
  });

  planeCanvas.addEventListener('pointerdown', (event) => {
    planeState.dragging = true;
    planeState.lastX = event.clientX;
    planeState.lastY = event.clientY;
    planeCanvas.setPointerCapture(event.pointerId);
    plane.classList.add('is-dragging');
  });

  planeCanvas.addEventListener('pointermove', (event) => {
    if (!planeState.dragging) return;
    planeState.offsetX += event.clientX - planeState.lastX;
    planeState.offsetY += event.clientY - planeState.lastY;
    planeState.lastX = event.clientX;
    planeState.lastY = event.clientY;
    drawPlane();
  });

  function endPlaneDrag(event) {
    if (!planeState.dragging) return;
    planeState.dragging = false;
    plane.classList.remove('is-dragging');
    if (planeCanvas.hasPointerCapture(event.pointerId)) planeCanvas.releasePointerCapture(event.pointerId);
  }

  planeCanvas.addEventListener('pointerup', endPlaneDrag);
  planeCanvas.addEventListener('pointercancel', endPlaneDrag);

  planeCanvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    const rect = planeCanvas.getBoundingClientRect();
    const mx = event.clientX - rect.left;
    const my = event.clientY - rect.top;
    const unit = 40 * planeState.scale;
    const dataX = (mx - rect.width / 2 - planeState.offsetX) / unit;
    const dataY = (my - rect.height / 2 - planeState.offsetY) / unit;
    const factor = Math.exp(-event.deltaY * 0.0015);
    planeState.scale = Math.min(4, Math.max(0.25, planeState.scale * factor));
    const nextUnit = 40 * planeState.scale;
    planeState.offsetX = mx - rect.width / 2 - dataX * nextUnit;
    planeState.offsetY = my - rect.height / 2 - dataY * nextUnit;
    drawPlane();
  }, { passive: false });

  conversionGrid.addEventListener('input', updateConverters);
  conversionGrid.addEventListener('change', updateConverters);

  planeReset.addEventListener('click', () => {
    planeState.offsetX = 0;
    planeState.offsetY = 0;
    planeState.scale = 1;
    drawPlane();
  });

  new ResizeObserver(() => drawPlane()).observe(planeCanvas);

  settingsToggle.addEventListener('click', () => setSettingsOpen(settingsPanel.classList.contains('is-hidden')));
  settingsClose.addEventListener('click', () => {
    setSettingsOpen(false);
    settingsToggle.focus();
  });
  settingsCloseButton.addEventListener('click', () => {
    setSettingsOpen(false);
    settingsToggle.focus();
  });
  settingsPanel.addEventListener('click', (event) => {
    if (event.target === settingsPanel) {
      setSettingsOpen(false);
      settingsToggle.focus();
    }
  });
  settingsLanguage.addEventListener('change', () => {
    I18n.setLanguage(settingsLanguage.value);
    settingsTheme.value = state.theme;
  });
  settingsTheme.addEventListener('change', () => {
    state.theme = settingsTheme.value;
    try {
      writeStored(STORAGE_KEYS.theme, state.theme);
    } catch (error) {
      // Theme still applies for this session.
    }
    applyTheme();
    render();
  });
  settingsPanel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      setSettingsOpen(false);
      settingsToggle.focus();
    }
  });

  themeToggle.addEventListener('click', toggleTheme);

  dateDiffButton.addEventListener('click', calculateDateDiff);
  dateShiftButton.addEventListener('click', calculateDateShift);
  resolutionButton.addEventListener('click', calculateResolution);

  document.querySelectorAll('.module-panel').forEach((panel) => {
    panel.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter') return;
      const block = event.target.closest('.module__block');
      const button = block ? block.querySelector('button') : null;
      if (!button) return;
      event.preventDefault();
      button.click();
    });
  });

  document.addEventListener('keydown', handleKey);
}

function init() {
  buildPads();
  buildConverters();

  I18n.onLanguageChange = refreshLocalized;

  try {
    const savedLanguage = readStored(STORAGE_KEYS.language, LEGACY_STORAGE_KEYS.language);
    const detected = (navigator.language || 'en').toLowerCase();
    let language = 'en';
    if (I18n.LANGUAGES[savedLanguage]) {
      language = savedLanguage;
    } else if (detected.startsWith('pt')) language = 'pt-BR';
    else if (detected.startsWith('es')) language = 'es';
    else if (detected.startsWith('fr')) language = 'fr';
    else if (detected.startsWith('it')) language = 'it';
    else if (detected.startsWith('de')) language = 'de';
    else if (detected.startsWith('el')) language = 'el';
    else if (detected.startsWith('uk')) language = 'uk';
    else if (detected.startsWith('hy')) language = 'hy';
    else if (detected.startsWith('az')) language = 'az';
    else if (detected.startsWith('ru')) language = 'ru';
    else if (detected.startsWith('zh')) language = 'zh-CN';
    else if (detected.startsWith('mn')) language = 'mn';
    else if (detected.startsWith('ja')) language = 'ja';
    else if (detected.startsWith('ar')) language = 'ar';
    else if (detected.startsWith('fa')) language = 'fa';
    else if (detected.startsWith('tk')) language = 'tk';
    I18n.setLanguage(language, false);
        writeStored(STORAGE_KEYS.language, I18n.current);
        settingsLanguage.value = I18n.current;
    settingsTheme.value = state.theme;
    if (footerVersion) footerVersion.textContent = `${I18n.t('app.name')} ${APP_VERSION}`;
    if (settingsVersion) settingsVersion.textContent = APP_VERSION;
  } catch (error) {
    I18n.setLanguage('en', false);
  }

  try {
    const saved = readStored(STORAGE_KEYS.theme, LEGACY_STORAGE_KEYS.theme);
        if (THEME_ORDER.includes(saved)) {
          state.theme = saved;
          if (localStorage.getItem(STORAGE_KEYS.theme) === null) {
            writeStored(STORAGE_KEYS.theme, saved);
          }
        } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      state.theme = 'light';
    }
  } catch (error) {
    state.theme = 'dark';
  }

  settingsTheme.value = state.theme;
  loadHistory();
  bindEvents();
  applyTheme();
  render();
  renderHistory();
}

init();