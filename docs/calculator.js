(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./engine.js'), require('./programmer.js'));
  } else {
    root.Calculator = factory(root.CalcEngine, root.ProgrammerEngine);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (ENGINE, PROGRAMMER) {
  'use strict';

  // The keypad state machine. It has no DOM access, so the tests press the same
  // keys a person does and read the same display.
  //
  // The expression is a list of tokens:
  //   { t: 'num', s, neg, locked }  digits in the current base; a locked number is
  //                                 a result, so typing a digit replaces it
  //   { t: 'const' }                pi
  //   { t: 'op', v, unary }         binary operator, or a leading minus after "("
  //   { t: 'open', fn } / { t: 'close' }
  //   { t: 'post', v }              '!', '^2' or '^-1'

  const MAX_DIGITS = 15;
  const MAX_HISTORY = 100;
  const STANDARD_OPERATORS = ['+', '-', '*', '/', '^'];
  const PROGRAMMER_OPERATORS = STANDARD_OPERATORS.concat(['and', 'or', 'xor', '<<', '>>']);
  const WORD_SIZES = [8, 16, 32, 64];
  const BASES = [2, 8, 10, 16];
  const PRETTY_FUNCTIONS = { sqrt: '√', not: 'NOT' };
  const PRETTY_POSTFIX = { '!': '!', '^2': '²', '^-1': '⁻¹' };

  function isPower(token) {
    return token.t === 'post' && token.v !== '!';
  }

  function parseInteger(text, base) {
    let value = 0n;
    for (const character of text) value = value * BigInt(base) + BigInt(parseInt(character, 16));
    return value;
  }

  function matchingOpen(tokens, closeIndex) {
    let depth = 0;
    for (let i = closeIndex; i >= 0; i--) {
      if (tokens[i].t === 'close') depth++;
      else if (tokens[i].t === 'open' && --depth === 0) return i;
    }
    return -1;
  }

  // Index where the operand at the end of the expression starts, or -1.
  function operandStart(tokens) {
    let i = tokens.length - 1;
    while (i >= 0 && tokens[i].t === 'post') i--;
    if (i < 0) return -1;
    if (tokens[i].t === 'num' || tokens[i].t === 'const') return i;
    return tokens[i].t === 'close' ? matchingOpen(tokens, i) : -1;
  }

  function openCount(tokens) {
    return tokens.reduce((depth, token) => depth + (token.t === 'open') - (token.t === 'close'), 0);
  }

  // Drops what still waits for an operand and closes the open parentheses.
  function complete(tokens) {
    const list = tokens.slice();
    while (list.length && (list[list.length - 1].t === 'op' || list[list.length - 1].t === 'open')) list.pop();
    for (let missing = openCount(list); missing > 0; missing--) list.push({ t: 'close' });
    return list;
  }

  function isHistoryEntry(entry) {
    if (!entry || typeof entry !== 'object') return false;
    if (!['expression', 'result', 'value'].every((name) => typeof entry[name] === 'string')) return false;
    if (entry.mode === 'programmer') return /^\d+$/.test(entry.value) && BASES.includes(entry.base);
    return (entry.mode === 'standard' || entry.mode === 'scientific')
      && entry.value.trim() !== '' && Number.isFinite(Number(entry.value));
  }

  function parseHistory(raw) {
    try {
      const list = JSON.parse(raw);
      return Array.isArray(list) ? list.filter(isHistoryEntry).slice(0, MAX_HISTORY) : [];
    } catch (error) {
      return [];
    }
  }

  function create() {
    const state = {
      mode: 'standard',
      tokens: [],
      justEvaluated: false,
      lastExpression: '',
      repeat: null,
      error: null,
      memory: 0,
      hasMemory: false,
      angleMode: 'DEG',
      base: 10,
      wordSize: 32,
      history: []
    };

    const last = () => state.tokens[state.tokens.length - 1];
    const programmer = () => state.mode === 'programmer';
    const active = () => programmer() || state.mode === 'standard' || state.mode === 'scientific';

    function serialize(tokens, forPeople) {
      return tokens.map((token, i) => {
        if (token.t === 'num') {
          let text = token.s;
          if (forPeople && token.locked && !programmer()) text = ENGINE.formatRaw(Number(token.s));
          if (!token.neg) return text;
          const next = tokens[i + 1];
          const alone = (i === 0 || tokens[i - 1].t === 'open')
            && !(next && (next.t === 'post' || next.v === '^'));
          return forPeople && alone ? '-' + text : '(-' + text + ')';
        }
        if (token.t === 'const') return forPeople ? 'π' : 'pi';
        if (token.t === 'open') return (forPeople && PRETTY_FUNCTIONS[token.fn] || token.fn) + '(';
        if (token.t === 'close') return ')';
        if (token.t === 'post') return forPeople ? PRETTY_POSTFIX[token.v] : token.v;
        if (/[a-z]/.test(token.v)) return ' ' + (forPeople ? token.v.toUpperCase() : token.v) + ' ';
        if (!forPeople) return token.v;
        return token.v.replace('*', '×').replace('/', '÷');
      }).join('');
    }

    function evaluate(tokens) {
      const text = serialize(tokens, false);
      return programmer()
        ? PROGRAMMER.evaluate(text, state.base, state.wordSize)
        : ENGINE.evaluate(text, state.angleMode);
    }

    function format(value) {
      return programmer() ? PROGRAMMER.formatValue(value, state.base) : ENGINE.formatResult(value);
    }

    function numberToken(value) {
      if (programmer()) return { t: 'num', s: PROGRAMMER.formatValue(value, state.base), neg: false, locked: true };
      return { t: 'num', s: String(Math.abs(value)), neg: value < 0, locked: true };
    }

    function reset() {
      state.tokens = [];
      state.justEvaluated = false;
      state.lastExpression = '';
      state.repeat = null;
      state.error = null;
    }

    // Continue from the result on the display.
    function resume() {
      state.justEvaluated = false;
      state.lastExpression = '';
      state.repeat = null;
    }

    function startFresh() {
      if (state.error || state.justEvaluated) reset();
    }

    // "2(", ")3" and "2π" mean multiplication.
    function multiplyIfNeeded() {
      if (operandStart(state.tokens) >= 0) state.tokens.push({ t: 'op', v: '*' });
    }

    function wrap(start, fn) {
      state.tokens.splice(start, 0, { t: 'open', fn });
      state.tokens.push({ t: 'close' });
    }

    function digit(value) {
      const character = String(value).toUpperCase();
      if (!/^[0-9A-F]$/.test(character)) return;
      if (parseInt(character, 16) >= (programmer() ? state.base : 10)) return;
      startFresh();

      let token = last();
      if (!token || token.t !== 'num') {
        multiplyIfNeeded();
        state.tokens.push({ t: 'num', s: character, neg: false, locked: false });
        return;
      }
      if (token.locked) {
        state.tokens[state.tokens.length - 1] = { t: 'num', s: character, neg: false, locked: false };
        return;
      }

      const next = token.s === '0' ? character : token.s + character;
      if (programmer()) {
        const value = parseInteger(next, state.base);
        if (PROGRAMMER.mask(value, state.wordSize) !== value) return;
      } else if (next.replace('.', '').replace(/^0+/, '').length > MAX_DIGITS || next.length > 30) {
        return;
      }
      token.s = next;
    }

    function dot() {
      if (programmer()) return;
      startFresh();
      const token = last();
      if (token && token.t === 'num' && !token.locked) {
        if (!token.s.includes('.')) token.s += '.';
        return;
      }
      if (token && token.t === 'num') state.tokens.pop();
      multiplyIfNeeded();
      state.tokens.push({ t: 'num', s: '0.', neg: false, locked: false });
    }

    function operator(value) {
      if (state.error || !(programmer() ? PROGRAMMER_OPERATORS : STANDARD_OPERATORS).includes(value)) return;
      resume();
      const token = last();
      if (!token) state.tokens.push({ t: 'num', s: '0', neg: false, locked: false });
      else if (token.t === 'open') {
        if (value === '-') state.tokens.push({ t: 'op', v: '-', unary: true });
        return;
      } else if (token.t === 'op') {
        if (token.unary) return;
        state.tokens.pop();
      } else if (token.t === 'num') {
        token.s = token.s.replace(/\.$/, '');
      }
      if (value === '^' && isPower(last())) wrap(operandStart(state.tokens), '');
      state.tokens.push({ t: 'op', v: value });
    }

    function openParen(fn) {
      startFreshAfterError();
      resume();
      multiplyIfNeeded();
      state.tokens.push({ t: 'open', fn: fn || '' });
    }

    function startFreshAfterError() {
      if (state.error) reset();
    }

    function closeParen() {
      if (state.error || openCount(state.tokens) <= 0 || operandStart(state.tokens) < 0) return;
      state.tokens.push({ t: 'close' });
    }

    function constant() {
      if (programmer()) return;
      startFreshAfterError();
      resume();
      multiplyIfNeeded();
      state.tokens.push({ t: 'const' });
    }

    // √, |x| and NOT act on the last operand. With none, they open like sin(.
    function wrapFunction(fn) {
      startFreshAfterError();
      resume();
      const start = operandStart(state.tokens);
      if (start >= 0) wrap(start, fn);
      else state.tokens.push({ t: 'open', fn });
    }

    function postfix(value) {
      if (state.error) return;
      const start = operandStart(state.tokens);
      if (start < 0) return;
      resume();
      if (isPower(last())) wrap(start, '');
      state.tokens.push({ t: 'post', v: value });
    }

    function func(name) {
      if (programmer()) return;
      if (name === 'sqrt' || name === 'abs') wrapFunction(name);
      else if (name === 'square') postfix('^2');
      else if (name === 'reciprocal') postfix('^-1');
      else if (name === 'factorial') postfix('!');
      else openParen(name);
    }

    function not() {
      if (!programmer()) return;
      startFreshAfterError();
      if (state.tokens.length === 0) state.tokens.push({ t: 'num', s: '0', neg: false, locked: false });
      wrapFunction('not');
    }

    function sign() {
      if (state.error) return;
      const start = operandStart(state.tokens);
      if (start < 0) return;
      resume();
      const first = state.tokens[start];
      if (start === state.tokens.length - 1 && first.t === 'num') {
        first.neg = !first.neg;
      } else if (first.t === 'open' && first.fn === 'negate' && last().t === 'close') {
        state.tokens.splice(start, 1);
        state.tokens.pop();
      } else {
        wrap(start, 'negate');
      }
    }

    // Windows rule: after + or -, a percentage is taken of what comes before it.
    function percent() {
      if (state.error || programmer()) return;
      const start = operandStart(state.tokens);
      if (start < 0) return;
      const operand = evaluate(state.tokens.slice(start));
      if (!operand.ok) return;

      let value = operand.value / 100;
      const before = state.tokens[start - 1];
      if (before && before.t === 'op' && !before.unary && (before.v === '+' || before.v === '-')) {
        let from = start - 1;
        for (let depth = 0; from > 0; from--) {
          const token = state.tokens[from - 1];
          if (token.t === 'close') depth++;
          else if (token.t === 'open' && depth-- === 0) break;
        }
        const left = evaluate(state.tokens.slice(from, start - 1));
        if (!left.ok) return;
        value = left.value * operand.value / 100;
      }
      resume();
      state.tokens.length = start;
      state.tokens.push(numberToken(value));
    }

    function backspace() {
      if (state.error) return reset();
      const token = last();
      resume();
      if (!token) return;
      if (token.t !== 'num') {
        state.tokens.pop();
        return;
      }
      if (token.locked && !programmer()) token.s = ENGINE.formatRaw(Number(token.s));
      token.locked = false;
      token.s = token.s.includes('e') ? '' : token.s.slice(0, -1);
      if (token.s === '') state.tokens.pop();
    }

    function clearEntry() {
      if (state.error || state.justEvaluated) return reset();
      const start = operandStart(state.tokens);
      if (start >= 0) state.tokens.length = start;
    }

    // The last operation outside parentheses, which a second "=" applies again.
    function lastOperation(tokens) {
      let depth = 0;
      for (let i = tokens.length - 1; i > 0; i--) {
        if (tokens[i].t === 'close') depth++;
        else if (tokens[i].t === 'open') depth--;
        else if (depth === 0 && tokens[i].t === 'op') return tokens.slice(i);
      }
      return null;
    }

    function equals() {
      if (state.error) return;
      if (state.justEvaluated) {
        if (!state.repeat) return;
        state.tokens = state.tokens.concat(state.repeat);
      }
      const tokens = complete(state.tokens).map((token) => Object.assign({}, token));
      if (tokens.length === 0) return;

      const expression = serialize(tokens, true);
      const result = evaluate(tokens);
      if (!result.ok) {
        state.tokens = tokens;
        state.justEvaluated = false;
        state.error = result.error;
        return;
      }

      state.history.unshift({
        expression,
        result: format(result.value),
        value: String(result.value),
        mode: state.mode,
        base: state.base,
        wordSize: state.wordSize
      });
      if (state.history.length > MAX_HISTORY) state.history.length = MAX_HISTORY;

      state.repeat = lastOperation(tokens);
      state.tokens = [numberToken(result.value)];
      state.lastExpression = expression;
      state.justEvaluated = true;
    }

    function memory(action) {
      if (programmer()) return;
      if (action === 'MC') {
        state.memory = 0;
        state.hasMemory = false;
        return;
      }
      if (action === 'MR') {
        startFresh();
        const token = last();
        if (token && token.t === 'num') state.tokens.pop();
        else multiplyIfNeeded();
        state.tokens.push(numberToken(state.memory));
        return;
      }
      if (state.error) return;
      const tokens = complete(state.tokens);
      const result = tokens.length ? evaluate(tokens) : { ok: true, value: 0 };
      if (!result.ok) return;
      const next = action === 'MS' ? result.value
        : action === 'M+' ? state.memory + result.value
          : state.memory - result.value;
      if (!Number.isFinite(next)) return;
      state.memory = next;
      state.hasMemory = true;
      if (last() && last().t === 'num') last().locked = true;
    }

    function convertNumbers(convert) {
      if (state.error) reset();
      state.lastExpression = '';
      state.repeat = null;
      state.tokens.forEach((token) => {
        if (token.t === 'num') token.s = convert(parseInteger(token.s, state.base));
      });
    }

    function setBase(base) {
      if (!programmer() || !BASES.includes(base) || base === state.base) return;
      convertNumbers((value) => PROGRAMMER.formatValue(value, base));
      state.base = base;
    }

    function setWordSize(size) {
      if (!programmer() || !WORD_SIZES.includes(size) || size === state.wordSize) return;
      convertNumbers((value) => PROGRAMMER.formatValue(PROGRAMMER.mask(value, size), state.base));
      state.wordSize = size;
    }

    function setMode(mode) {
      if (mode === state.mode) return;
      reset();
      state.mode = mode;
    }

    function cycleAngle() {
      const modes = ['DEG', 'RAD', 'GRAD'];
      state.angleMode = modes[(modes.indexOf(state.angleMode) + 1) % modes.length];
    }

    function loadEntry(entry) {
      if (!isHistoryEntry(entry)) return;
      reset();
      state.mode = entry.mode;
      if (entry.mode === 'programmer') {
        state.base = entry.base;
        const value = BigInt(entry.value);
        // Older entries have no word size: use the smallest one that holds the value.
        state.wordSize = WORD_SIZES.includes(entry.wordSize) ? entry.wordSize
          : WORD_SIZES.find((size) => size >= state.wordSize && PROGRAMMER.mask(value, size) === value) || 64;
        state.tokens = [numberToken(PROGRAMMER.mask(value, state.wordSize))];
      } else {
        state.tokens = [numberToken(Number(entry.value))];
      }
      state.lastExpression = entry.expression;
      state.justEvaluated = true;
    }

    // What the display shows. An error is returned as the engine's message.
    function display() {
      if (state.error) return { error: state.error };
      const typed = state.tokens.length === 1 && state.tokens[0];
      if (typed && typed.t === 'num' && !typed.locked && !programmer()) {
        const parts = typed.s.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return { text: (typed.neg ? '-' : '') + parts.join('.') };
      }
      const tokens = complete(state.tokens);
      if (tokens.length === 0) return { text: programmer() ? '0' : ENGINE.formatResult(0) };
      const result = evaluate(tokens);
      if (result.ok) return { text: format(result.value) };
      const start = operandStart(state.tokens);
      const operand = start >= 0 ? evaluate(state.tokens.slice(start)) : result;
      return { text: operand.ok ? format(operand.value) : '0' };
    }

    function expression() {
      if (state.justEvaluated) return state.lastExpression ? state.lastExpression + ' =' : '';
      return serialize(state.tokens, true);
    }

    function press(action, value) {
      if (!active()) return;
      switch (action) {
        case 'digit': return digit(value);
        case 'dot': return dot();
        case 'op': return operator(value);
        case 'equals': return equals();
        case 'clear': return reset();
        case 'ce': return clearEntry();
        case 'backspace': return backspace();
        case 'sign': return sign();
        case 'percent': return percent();
        case 'func': return func(value);
        case 'lp': return openParen();
        case 'rp': return closeParen();
        case 'pi': return constant();
        case 'not': return not();
        case 'angle': return cycleAngle();
        case 'memory': return memory(value);
        case 'base': return setBase(Number(value));
        case 'word': return setWordSize(Number(value));
        default:
      }
    }

    return { state, press, display, expression, setMode, loadEntry };
  }

  return { create, parseHistory, MAX_DIGITS, MAX_HISTORY };
});
