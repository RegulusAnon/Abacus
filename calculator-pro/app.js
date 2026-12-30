'use strict';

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
const APP_VERSION = '0.2.1';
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
const calculator = window.Calculator.create();
const state = calculator.state;
let theme = 'dark';
let separators = { decimal: '.', group: ',' };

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

// Engine messages and their translation keys. Anything else is an invalid expression.
const ERROR_KEYS = {
  'Cannot divide by zero': 'error.divide',
  'Domain error': 'error.domain',
  'Result out of range': 'error.range',
  'Number too large': 'error.range'
};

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
  [key('C', 'clear'), key('CE', 'ce'), key('⌫', 'backspace', null, { ariaKey: 'aria.backspace' }), key('÷', 'op', '/')],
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
  [key('(', 'lp'), key(')', 'rp'), key('±', 'sign'), key('%', 'percent'), key('⌫', 'backspace', null, { ariaKey: 'aria.backspace' })]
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
  [key('AND', 'op', 'and'), key('OR', 'op', 'or'), key('XOR', 'op', 'xor'), key('NOT', 'not'), key('^', 'op', '^')],
  [key('<<', 'op', '<<'), key('>>', 'op', '>>'), key('(', 'lp'), key(')', 'rp'), key('±', 'sign')],
  [key('C', 'clear', null, { span: 2 }), key('CE', 'ce'), key('⌫', 'backspace', null, { ariaKey: 'aria.backspace', span: 2 })]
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
      if (item.ariaKey) button.dataset.i18nAria = item.ariaKey;
      else button.setAttribute('aria-label', item.aria);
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

// The engines always write 1,234.5. People read it with their language's separators.
function updateSeparators() {
  separators = { decimal: '.', group: ',' };
  try {
    const parts = new Intl.NumberFormat(I18n.current + '-u-nu-latn', { useGrouping: 'always' }).formatToParts(1234567.5);
    const decimal = parts.find((part) => part.type === 'decimal').value;
    const group = parts.find((part) => part.type === 'group').value;
    if (decimal === ',') separators = { decimal, group };
  } catch (error) {
    // Keep the default separators.
  }
}

function localizeNumber(text) {
  return text.replace(/[.,]/g, (character) => (character === '.' ? separators.decimal : separators.group));
}

function displayText() {
  const shown = calculator.display();
  if (shown.error) return I18n.t(ERROR_KEYS[shown.error] || 'error.invalid');
  if (state.mode === 'programmer' && state.base === 2) return shown.text.replace(/\B(?=(\d{4})+$)/g, ' ');
  return localizeNumber(shown.text);
}

function baseName(base) {
  return { 2: 'BIN', 8: 'OCT', 10: 'DEC', 16: 'HEX' }[base] || 'DEC';
}

function render() {
  document.body.dataset.mode = state.mode;
  const isModule = state.mode === 'date' || state.mode === 'resolution' || state.mode === 'conversion';
  document.getElementById('standardPanel').classList.toggle('is-hidden', state.mode !== 'standard');
  document.getElementById('scientificPanel').classList.toggle('is-hidden', state.mode !== 'scientific');
  document.getElementById('programmerPanel').classList.toggle('is-hidden', state.mode !== 'programmer');
  datePanel.classList.toggle('is-hidden', state.mode !== 'date');
  resolutionPanel.classList.toggle('is-hidden', state.mode !== 'resolution');
  conversionPanel.classList.toggle('is-hidden', state.mode !== 'conversion');
  calculatorDisplay.classList.toggle('is-hidden', isModule);

  document.querySelectorAll('[data-mode]').forEach((button) => {
    const active = button.dataset.mode === state.mode;
    button.classList.toggle('is-active', active);
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });

  memoryBar.classList.toggle('is-hidden', isModule || state.mode === 'programmer');
  memoryIndicator.hidden = !(state.hasMemory && state.mode !== 'programmer');
  angleIndicator.hidden = state.mode !== 'scientific';
  baseIndicator.hidden = state.mode !== 'programmer';

  if (state.mode === 'scientific') angleIndicator.textContent = state.angleMode;
  if (state.mode === 'programmer') baseIndicator.textContent = baseName(state.base);

  [['base', state.base], ['word', state.wordSize]].forEach(([pad, current]) => {
    document.querySelectorAll(`[data-pad="${pad}"] button`).forEach((button) => {
      const active = Number(button.dataset.value) === current;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  });

  document.querySelectorAll('[data-pad="programmer"] [data-digit]').forEach((button) => {
    button.disabled = parseInt(button.dataset.digit, 16) >= state.base;
  });

  const text = displayText();
  valueEl.textContent = text;
  valueEl.classList.toggle('is-long', text.length > 12);
  valueEl.classList.toggle('is-very-long', text.length > 18);
  valueEl.classList.toggle('is-wrapped', text.length > 24);

  expressionEl.textContent = localizeNumber(calculator.expression());
  expressionEl.scrollLeft = expressionEl.scrollWidth;
  document.querySelectorAll('[data-action="dot"]').forEach((button) => {
    button.textContent = separators.decimal;
    button.setAttribute('aria-label', separators.decimal);
  });

  if (state.mode === 'resolution') requestAnimationFrame(drawPlane);
}

function setMode(mode) {
  calculator.setMode(mode);
  if (mode === 'resolution') calculateResolution();
  render();
}

function loadEntry(entry) {
  calculator.loadEntry(entry);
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
  if (raw === null) return;
  state.history = window.Calculator.parseHistory(raw);
  saveHistory();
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
    expression.textContent = localizeNumber(entry.expression) + ' =';

    const result = document.createElement('span');
    result.className = 'history__result';
    result.textContent = localizeNumber(entry.result);

    button.append(expression, result);
    button.addEventListener('click', () => loadEntry(entry));
    item.appendChild(button);
    historyList.appendChild(item);
  });
}

function syncThemeToggle() {
  const name = theme === 'light' || theme === 'dark' ? I18n.t('theme.' + theme) : THEME_NAMES[theme];
  themeToggle.textContent = I18n.t('settings.theme') + ': ' + name;
}

function setTheme(next) {
  theme = next;
  document.documentElement.dataset.theme = theme;
  settingsTheme.value = theme;
  syncThemeToggle();
  if (state.mode === 'resolution') drawPlane();
}

function chooseTheme(next) {
  setTheme(next);
  writeStored(STORAGE_KEYS.theme, theme);
}

function toggleTheme() {
  chooseTheme(THEME_ORDER[(THEME_ORDER.indexOf(theme) + 1) % THEME_ORDER.length]);
}

function handleAction(action, value) {
  const newest = state.history[0];
  calculator.press(action, value);
  if (state.history[0] !== newest) {
    saveHistory();
    renderHistory();
  }
  render();
}

// Each key maps to the same action as its button.
const KEYBOARD = {
  '.': ['dot'],
  ',': ['dot'],
  '+': ['op', '+'],
  '-': ['op', '-'],
  '*': ['op', '*'],
  '/': ['op', '/'],
  '^': ['op', '^'],
  '%': ['percent'],
  '(': ['lp'],
  ')': ['rp'],
  '!': ['func', 'factorial'],
  '=': ['equals'],
  Enter: ['equals'],
  Backspace: ['backspace'],
  Delete: ['ce'],
  Escape: ['clear']
};

function handleKey(event) {
  if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
  if (settingsOpen()) return;
  if (event.key === 'Escape' && closePanels()) return;
  if (event.target.closest('input, select, textarea, .rail')) return;
  // Enter activates the focused button, as on any page.
  if (event.key === 'Enter' && event.target.closest('button, a')) return;
  if (state.mode === 'date' || state.mode === 'resolution' || state.mode === 'conversion') return;

  const action = /^[0-9a-f]$/i.test(event.key) ? ['digit', event.key] : KEYBOARD[event.key];
  if (!action) return;
  event.preventDefault();
  handleAction(action[0], action[1]);
}

function formatUnit(value, unit) {
  return new Intl.NumberFormat(I18n.current + '-u-nu-latn', { style: 'unit', unit, unitDisplay: 'short' }).format(value);
}

function formatDuration(days) {
  const absolute = Math.abs(days);
  const weeks = Math.floor(absolute / 7);
  const rest = absolute % 7;
  const parts = [];
  if (weeks > 0) parts.push(formatUnit(weeks, 'week'));
  if (rest > 0 || weeks === 0) parts.push(formatUnit(rest, 'day'));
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
  dateDiffResult.textContent = I18n.t(Math.abs(days) === 1 ? 'date.diff.one' : 'date.diff.result', { days: Math.abs(days), duration: formatDuration(days) });
}

function calculateDateShift() {
  const days = Number(dateDays.value);
  if (!dateBase.value || dateDays.value === '' || !Number.isFinite(days) || !Number.isInteger(days)) {
    dateShiftResult.textContent = I18n.t('date.shift.empty');
    return;
  }
  const result = MODULES.addDays(dateBase.value, days);
  if (!result) {
    dateShiftResult.textContent = I18n.t('date.shift.empty');
    return;
  }
  const sign = days > 0 ? '+' : '';
  dateShiftResult.textContent = I18n.t(Math.abs(days) === 1 ? 'date.shift.one' : 'date.shift.result', { date: result, sign, days });
}

function renderResolutionFacts(info) {
  resolutionFacts.textContent = '';
  const rows = [
    [I18n.t('resolution.facts.aspect'), info.aspect],
    [I18n.t('resolution.facts.megapixels'), localizeNumber(info.megapixels.toFixed(2)) + ' MP'],
    [I18n.t('resolution.facts.diagonal'), Math.round(info.diagonalPixels) + ' px']
  ];
  rows.push([I18n.t('resolution.facts.ppi'), info.ppi === null ? I18n.t('resolution.facts.notProvided') : localizeNumber(info.ppi.toFixed(1))]);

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

function syncRailLabel() {
  const open = moduleRail.classList.contains('is-open');
  railToggle.setAttribute('aria-label', I18n.t(open ? 'aria.closeModules' : 'aria.openModules'));
}

function setRailOpen(open) {
  moduleRail.classList.toggle('is-open', open);
  railToggle.dataset.state = open ? 'open' : 'closed';
  railToggle.setAttribute('aria-expanded', String(open));
  syncRailLabel();
  railBackdrop.classList.toggle('is-hidden', !open);
}

function setHistoryOpen(open) {
  historyPanel.classList.toggle('is-open', open);
  historyToggle.setAttribute('aria-expanded', String(open));
}

// Closes the topmost open panel and gives the focus back to its button.
function closePanels() {
  if (moduleRail.classList.contains('is-open')) {
    setRailOpen(false);
    railToggle.focus();
    return true;
  }
  if (historyPanel.classList.contains('is-open')) {
    setHistoryOpen(false);
    historyToggle.focus();
    return true;
  }
  return false;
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
    block.appendChild(title);

    const valueLabel = document.createElement('label');
    valueLabel.className = 'field';
    const valueText = document.createElement('span');
    valueText.className = 'conv-label';
    const value = document.createElement('input');
    value.type = 'number';
    value.step = 'any';
    value.className = 'conv-value';
    value.value = '1';
    valueLabel.append(valueText, value);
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

  localizeConverters();
}

// "month" and "year" are words; the other unit labels are international symbols.
function unitLabel(category, id) {
  if (id === 'month' || id === 'year') {
    try {
      return new Intl.DisplayNames(I18n.current, { type: 'dateTimeField' }).of(id);
    } catch (error) {
      // Fall through to the English label.
    }
  }
  return category.units[id].label;
}

function localizeConverters() {
  MEASUREMENTS.CONVERSIONS.forEach((category) => {
    const block = conversionGrid.querySelector(`[data-converter="${category.id}"]`);
    const name = I18n.t('conversion.category.' + category.id);
    block.querySelector('.converter__title').textContent = name;
    block.querySelector('.conv-label').textContent = I18n.t('conversion.value');
    block.querySelectorAll('.conv-value, select').forEach((field) => field.setAttribute('aria-label', name));
    block.querySelectorAll('option').forEach((option) => {
      option.textContent = unitLabel(category, option.value);
    });
  });
  updateConverters();
}

function updateConverters() {
  MEASUREMENTS.CONVERSIONS.forEach((category) => {
    const block = conversionGrid.querySelector(`[data-converter="${category.id}"]`);
    if (!block) return;
    const value = block.querySelector('.conv-value');
    const from = block.querySelector('.conv-from');
    const to = block.querySelector('.conv-to');
    const result = block.querySelector('.conv-result');
    if (!value || !from || !to || !result) return;

    const numeric = value.value === '' ? NaN : Number(value.value);
    const converted = MEASUREMENTS.convertValue(numeric, from.value, to.value, category);
    const valid = converted !== null && Number.isFinite(converted);
    const show = (number) => localizeNumber(MEASUREMENTS.formatNumber(number));
    result.textContent = valid
      ? `${show(numeric)} ${from.options[from.selectedIndex].textContent} = ${show(converted)} ${to.options[to.selectedIndex].textContent}`
      : I18n.t('conversion.invalid');
  });
}

function refreshLocalized() {
  updateSeparators();
  syncRailLabel();
  syncThemeToggle();
  localizeConverters();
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

function settingsOpen() {
  return !settingsPanel.classList.contains('is-hidden');
}

function setSettingsOpen(open) {
  settingsPanel.classList.toggle('is-hidden', !open);
  settingsToggle.setAttribute('aria-expanded', String(open));
  if (open) settingsLanguage.focus();
  else settingsToggle.focus();
}

function handleSettingsKey(event) {
  if (event.key === 'Escape') {
    event.preventDefault();
    setSettingsOpen(false);
    return;
  }
  if (event.key !== 'Tab') return;
  const fields = [...settingsPanel.querySelectorAll('button, select')];
  const edge = event.shiftKey ? fields[0] : fields[fields.length - 1];
  if (document.activeElement !== edge) return;
  event.preventDefault();
  fields[event.shiftKey ? fields.length - 1 : 0].focus();
}

function bindEvents() {
  // A mouse click leaves the focus where it was, so Enter still means "=" after it.
  document.querySelectorAll('.topbar, .calculator, .rail, .rail-toggle, .history').forEach((area) => {
    area.addEventListener('mousedown', (event) => {
      if (!event.target.closest('button')) return;
      event.preventDefault();
      if (document.activeElement && document.activeElement.closest('button')) document.activeElement.blur();
    });
  });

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
    setHistoryOpen(!historyPanel.classList.contains('is-open'));
  });

  historyClose.addEventListener('click', () => {
    setHistoryOpen(false);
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

  settingsToggle.addEventListener('click', () => setSettingsOpen(true));
  settingsClose.addEventListener('click', () => setSettingsOpen(false));
  settingsCloseButton.addEventListener('click', () => setSettingsOpen(false));
  settingsPanel.addEventListener('click', (event) => {
    if (event.target === settingsPanel) setSettingsOpen(false);
  });
  settingsPanel.addEventListener('keydown', handleSettingsKey);
  settingsLanguage.addEventListener('change', () => I18n.setLanguage(settingsLanguage.value));
  settingsTheme.addEventListener('change', () => chooseTheme(settingsTheme.value));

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

// The saved language, or the closest match for the browser's own.
function initialLanguage() {
  const saved = readStored(STORAGE_KEYS.language, LEGACY_STORAGE_KEYS.language);
  if (saved && I18n.LANGUAGES[saved]) return saved;
  const detected = (navigator.language || 'en').toLowerCase();
  if (/^zh\b.*\b(tw|hk|mo|hant)\b/.test(detected)) return 'zh-TW';
  if (detected.startsWith('zh')) return 'zh-CN';
  if (detected.startsWith('pt')) return 'pt-BR';
  const code = detected.split('-')[0];
  return I18n.LANGUAGES[code] ? code : I18n.FALLBACK;
}

function initialTheme() {
  const saved = readStored(STORAGE_KEYS.theme, LEGACY_STORAGE_KEYS.theme);
  if (THEME_ORDER.includes(saved)) return saved;
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function init() {
  buildPads();
  buildConverters();
  loadHistory();
  setTheme(initialTheme());

  I18n.onLanguageChange = refreshLocalized;
  I18n.setLanguage(initialLanguage());
  settingsLanguage.value = I18n.current;

  // Copy settings saved under the old name once.
  const legacyTheme = readStored(STORAGE_KEYS.theme, LEGACY_STORAGE_KEYS.theme);
  if (THEME_ORDER.includes(legacyTheme)) writeStored(STORAGE_KEYS.theme, legacyTheme);

  bindEvents();
}

init();