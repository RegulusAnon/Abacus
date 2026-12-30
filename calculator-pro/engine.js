(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CalcEngine = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // Doubles hold 15 decimal digits exactly, the same limit as the keypad.
  const PRECISION = 15;

  class CalcError extends Error {
    constructor(message) {
      super(message);
      this.name = 'CalcError';
    }
  }

  function tokenize(source) {
    const tokens = [];
    const text = String(source);
    let i = 0;

    while (i < text.length) {
      const ch = text[i];

      if (/\s/.test(ch)) {
        i++;
        continue;
      }

      if (/[0-9.]/.test(ch)) {
        const start = i;
        let dots = 0;
        while (i < text.length && /[0-9.]/.test(text[i])) {
          if (text[i] === '.') dots++;
          i++;
        }
        if (dots > 1) throw new CalcError('Invalid number');
        let number = text.slice(start, i);
        if (text[i] === 'e' || text[i] === 'E') {
          let j = i + 1;
          if (text[j] === '+' || text[j] === '-') j++;
          if (/[0-9]/.test(text[j] || '')) {
            while (j < text.length && /[0-9]/.test(text[j])) j++;
            number = text.slice(start, j);
            i = j;
          }
        }
        const value = Number(number);
        if (!Number.isFinite(value)) throw new CalcError('Number too large');
        tokens.push({ type: 'num', value });
        continue;
      }

      if (/[a-zA-Z]/.test(ch)) {
        const start = i;
        while (i < text.length && /[a-zA-Z0-9]/.test(text[i])) i++;
        tokens.push({ type: 'id', name: text.slice(start, i).toLowerCase() });
        continue;
      }

      if ('+-*/^%()!'.includes(ch)) {
        tokens.push({ type: 'op', value: ch });
        i++;
        continue;
      }

      throw new CalcError('Unexpected character: ' + ch);
    }

    tokens.push({ type: 'eof' });
    return tokens;
  }

  function factorial(n) {
    if (!Number.isFinite(n)) throw new CalcError('Result out of range');
    if (n < 0 || !Number.isInteger(n)) throw new CalcError('Domain error');
    if (n > 170) throw new CalcError('Result out of range');
    let result = 1;
    for (let i = 2; i <= n; i++) result *= i;
    return result;
  }

  function toRadians(value, mode) {
    if (mode === 'RAD') return value;
    if (mode === 'GRAD') return value * Math.PI / 200;
    return value * Math.PI / 180;
  }

  function fromRadians(value, mode) {
    if (mode === 'RAD') return value;
    if (mode === 'GRAD') return value * 200 / Math.PI;
    return value * 180 / Math.PI;
  }

  function applyFunction(name, value, mode) {
    switch (name) {
      case 'sin':
      case 'cos':
      case 'tan': {
        const angle = toRadians(value, mode);
        if (name === 'tan' && Math.abs(Math.cos(angle)) < 1e-12) {
          throw new CalcError('Cannot divide by zero');
        }
        let result = name === 'sin' ? Math.sin(angle)
          : name === 'cos' ? Math.cos(angle)
            : Math.tan(angle);
        // sin(π) is about 1e-16 only because π is rounded.
        if (Math.abs(angle) > 0.1 && Math.abs(result) < 5e-16 * Math.max(1, Math.abs(angle))) result = 0;
        return result;
      }
      case 'asin':
      case 'acos':
      case 'atan': {
        if ((name === 'asin' || name === 'acos') && (value < -1 || value > 1)) {
          throw new CalcError('Domain error');
        }
        const result = name === 'asin' ? Math.asin(value)
          : name === 'acos' ? Math.acos(value)
            : Math.atan(value);
        return fromRadians(result, mode);
      }
      case 'log':
        if (value <= 0) throw new CalcError('Domain error');
        return Math.log10(value);
      case 'ln':
        if (value <= 0) throw new CalcError('Domain error');
        return Math.log(value);
      case 'sqrt':
        if (value < 0) throw new CalcError('Domain error');
        return Math.sqrt(value);
      case 'abs':
        return Math.abs(value);
      case 'negate':
        return -value;
      case 'exp': {
        const result = Math.exp(value);
        if (!Number.isFinite(result)) throw new CalcError('Result out of range');
        return result;
      }
      default:
        throw new CalcError('Unknown function: ' + name);
    }
  }

  // 0.1 + 0.2 - 0.3 leaves a residue far below the 15 digits a person can type.
  function add(a, b) {
    const sum = a + b;
    return Math.abs(sum) <= 2 * Number.EPSILON * Math.max(Math.abs(a), Math.abs(b)) ? 0 : sum;
  }

  class Parser {
    constructor(tokens, angleMode) {
      this.tokens = tokens;
      this.pos = 0;
      this.angleMode = angleMode || 'DEG';
    }

    peek() {
      return this.tokens[this.pos];
    }

    next() {
      return this.tokens[this.pos++];
    }

    expect(value) {
      const token = this.next();
      if (token.type !== 'op' || token.value !== value) {
        throw new CalcError('Expected "' + value + '"');
      }
      return token;
    }

    parse() {
      const value = this.expression();
      if (this.peek().type !== 'eof') throw new CalcError('Unexpected token');
      return value;
    }

    expression() {
      let value = this.term();
      while (this.peek().type === 'op' && (this.peek().value === '+' || this.peek().value === '-')) {
        const op = this.next().value;
        const right = this.term();
        value = add(value, op === '+' ? right : -right);
      }
      return value;
    }

    term() {
      let value = this.unary();
      while (this.peek().type === 'op' && (this.peek().value === '*' || this.peek().value === '/')) {
        const op = this.next().value;
        const right = this.unary();
        if (op === '/' && right === 0) throw new CalcError('Cannot divide by zero');
        value = op === '*' ? value * right : value / right;
      }
      return value;
    }

    unary() {
      if (this.peek().type === 'op' && (this.peek().value === '-' || this.peek().value === '+')) {
        const op = this.next().value;
        const value = this.unary();
        return op === '-' ? -value : value;
      }
      return this.power();
    }

    power() {
      const base = this.primary();
      if (this.peek().type === 'op' && this.peek().value === '^') {
        this.next();
        const exponent = this.unary();
        if (base === 0 && exponent < 0) throw new CalcError('Cannot divide by zero');
        return Math.pow(base, exponent);
      }
      return base;
    }

    primary() {
      const token = this.next();

      if (token.type === 'num') {
        return this.postfix(token.value);
      }

      if (token.type === 'op' && token.value === '(') {
        const value = this.expression();
        this.expect(')');
        return this.postfix(value);
      }

      if (token.type === 'id') {
        if (token.name === 'pi') return this.postfix(Math.PI);
        if (token.name === 'e') return this.postfix(Math.E);
        if (this.peek().type === 'op' && this.peek().value === '(') {
          this.next();
          const argument = this.expression();
          this.expect(')');
          return this.postfix(applyFunction(token.name, argument, this.angleMode));
        }
        throw new CalcError('Unknown name: ' + token.name);
      }

      throw new CalcError('Unexpected token');
    }

    postfix(value) {
      while (this.peek().type === 'op' && (this.peek().value === '!' || this.peek().value === '%')) {
        const op = this.next().value;
        value = op === '!' ? factorial(value) : value / 100;
      }
      return value;
    }
  }

  function evaluate(source, angleMode) {
    try {
      const tokens = tokenize(source);
      const value = new Parser(tokens, angleMode).parse();
      if (Number.isNaN(value)) throw new CalcError('Domain error');
      if (!Number.isFinite(value)) throw new CalcError('Result out of range');
      return { ok: true, value };
    } catch (error) {
      return { ok: false, error: error instanceof CalcError ? error.message : 'Invalid expression' };
    }
  }

  function formatRaw(value) {
    if (!Number.isFinite(value)) return '0';
    return String(Number(value.toPrecision(PRECISION)));
  }

  function formatResult(value) {
    if (!Number.isFinite(value)) return 'Error';
    const rounded = Number(value.toPrecision(PRECISION));
    if (Object.is(rounded, -0)) return '0';

    const abs = Math.abs(rounded);
    if (abs !== 0 && (abs >= 1e15 || abs < 1e-9)) {
      return rounded.toExponential(11).replace(/(\.\d*?)0+e/, '$1e').replace(/\.e/, 'e');
    }

    const text = String(rounded);
    const negative = text.startsWith('-');
    const parts = negative ? text.slice(1).split('.') : text.split('.');
    const grouped = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (negative ? '-' : '') + grouped + (parts[1] !== undefined ? '.' + parts[1] : '');
  }

  function findLastOperator(expression) {
    let depth = 0;
    let last = null;

    for (let i = 0; i < expression.length; i++) {
      const ch = expression[i];
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      else if (depth === 0 && '+-*/^'.includes(ch)) {
        const prev = expression[i - 1];
        const unary = ch === '-' || ch === '+'
          ? (prev === undefined || '+-*/(^'.includes(prev))
          : false;
        if (!unary) last = { index: i, value: ch };
      }
    }

    return last;
  }

  function percentExpression(expression, angleMode) {
    const match = expression.match(/(\d+\.?\d*(?:[eE][+-]?\d+)?)$/);
    if (!match) return null;

    const numberText = match[1];
    const number = Number(numberText);
    const before = expression.slice(0, match.index);
    const op = findLastOperator(before);

    if (!op) {
      return before + formatRaw(number / 100) + expression.slice(match.index + numberText.length);
    }

    const left = evaluate(before.slice(0, op.index), angleMode);
    if (!left.ok) return null;

    const operand = op.value === '+' || op.value === '-'
      ? (left.value * number) / 100
      : number / 100;

    return before.slice(0, op.index) + op.value + formatRaw(operand)
      + expression.slice(match.index + numberText.length);
  }

  return {
    evaluate,
    formatResult,
    formatRaw,
    percentExpression,
    tokenize,
    factorial,
    MAX_FACTORIAL: 170
  };
});