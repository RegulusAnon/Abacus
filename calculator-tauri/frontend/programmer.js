(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ProgrammerEngine = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  class BigError extends Error {
    constructor(message) {
      super(message);
      this.name = 'BigError';
    }
  }

  // Results are masked to 64 bits at most, so larger intermediate values only cost time.
  const MAX_BITS = 1n << 20n;

  function parseDigits(raw, base) {
    let value = 0n;
    for (const character of raw) {
      value = value * BigInt(base) + BigInt(parseInt(character, 16));
    }
    return value;
  }

  function tokenize(source, base) {
    const tokens = [];
    const text = String(source);
    let i = 0;

    while (i < text.length) {
      const ch = text[i];

      if (/\s/.test(ch)) {
        i++;
        continue;
      }

      if (/[0-9]/.test(ch)) {
        const start = i;
        while (i < text.length && /[0-9A-Fa-f]/.test(text[i])) i++;
        const raw = text.slice(start, i);
        if (raw.split('').some((c) => parseInt(c, 16) >= base)) {
          throw new BigError('Invalid digit for this base');
        }
        tokens.push({ type: 'num', value: parseDigits(raw, base) });
        continue;
      }

      if (/[A-Za-z]/.test(ch)) {
        const start = i;
        while (i < text.length && /[A-Za-z0-9]/.test(text[i])) i++;
        const word = text.slice(start, i);
        const lower = word.toLowerCase();

        if (lower === 'and' || lower === 'or' || lower === 'xor' || lower === 'not'
          || lower === 'negate') {
          tokens.push({ type: 'id', name: lower });
          continue;
        }

        if (/^[0-9A-Fa-f]+$/.test(word)
          && word.split('').every((c) => parseInt(c, 16) < base)) {
          tokens.push({ type: 'num', value: parseDigits(word, base) });
          continue;
        }

        throw new BigError('Invalid token: ' + word);
      }

      if (text.startsWith('<<', i)) {
        tokens.push({ type: 'op', value: '<<' });
        i += 2;
        continue;
      }

      if (text.startsWith('>>', i)) {
        tokens.push({ type: 'op', value: '>>' });
        i += 2;
        continue;
      }

      if ('+-*/^&|~()'.includes(ch)) {
        tokens.push({ type: 'op', value: ch });
        i++;
        continue;
      }

      throw new BigError('Unexpected character: ' + ch);
    }

    tokens.push({ type: 'eof' });
    return tokens;
  }

  function bigintPow(base, exponent) {
    if (exponent < 0n) throw new BigError('Domain error');
    const bits = BigInt((base < 0n ? -base : base).toString(2).length);
    if (bits > 1n && bits * exponent > MAX_BITS) throw new BigError('Result out of range');
    let result = 1n;
    let b = base;
    let e = exponent;
    while (e > 0n) {
      if (e & 1n) result *= b;
      b *= b;
      e >>= 1n;
    }
    return result;
  }

  class Parser {
    constructor(tokens) {
      this.tokens = tokens;
      this.pos = 0;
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
        throw new BigError('Expected "' + value + '"');
      }
      return token;
    }

    parse() {
      const value = this.expression();
      if (this.peek().type !== 'eof') throw new BigError('Unexpected token');
      return value;
    }

    expression() {
      return this.or();
    }

    or() {
      let value = this.xor();
      while (this.peek().type === 'id' && this.peek().name === 'or') {
        this.next();
        value = value | this.xor();
      }
      return value;
    }

    xor() {
      let value = this.and();
      while (this.peek().type === 'id' && this.peek().name === 'xor') {
        this.next();
        value = value ^ this.and();
      }
      return value;
    }

    and() {
      let value = this.shift();
      while (this.peek().type === 'id' && this.peek().name === 'and') {
        this.next();
        value = value & this.shift();
      }
      return value;
    }

    shift() {
      let value = this.additive();
      while (this.peek().type === 'op' && (this.peek().value === '<<' || this.peek().value === '>>')) {
        const op = this.next().value;
        const right = this.additive();
        if (right < 0n) throw new BigError('Domain error');
        if (op === '<<') value = right >= 64n ? 0n : value << right;
        else value = value >> right;
      }
      return value;
    }

    additive() {
      let value = this.multiplicative();
      while (this.peek().type === 'op' && (this.peek().value === '+' || this.peek().value === '-')) {
        const op = this.next().value;
        const right = this.multiplicative();
        value = op === '+' ? value + right : value - right;
      }
      return value;
    }

    multiplicative() {
      let value = this.power();
      while (this.peek().type === 'op' && (this.peek().value === '*' || this.peek().value === '/')) {
        const op = this.next().value;
        const right = this.power();
        if (op === '/' && right === 0n) throw new BigError('Cannot divide by zero');
        value = op === '*' ? value * right : value / right;
      }
      return value;
    }

    power() {
      const base = this.unary();
      if (this.peek().type === 'op' && this.peek().value === '^') {
        this.next();
        const exponent = this.power();
        return bigintPow(base, exponent);
      }
      return base;
    }

    unary() {
      if (this.peek().type === 'id' && this.peek().name === 'not') {
        this.next();
        return ~this.unary();
      }
      if (this.peek().type === 'id' && this.peek().name === 'negate') {
        this.next();
        return -this.unary();
      }
      if (this.peek().type === 'op' && (this.peek().value === '-' || this.peek().value === '+')) {
        const op = this.next().value;
        const value = this.unary();
        return op === '-' ? -value : value;
      }
      return this.primary();
    }

    primary() {
      const token = this.next();

      if (token.type === 'num') return token.value;

      if (token.type === 'op' && token.value === '(') {
        const value = this.expression();
        this.expect(')');
        return value;
      }

      throw new BigError('Unexpected token');
    }
  }

  function mask(value, wordSize) {
    if (!wordSize || wordSize <= 0) return value;
    return value & ((1n << BigInt(wordSize)) - 1n);
  }

  function evaluate(source, base, wordSize) {
    try {
      const tokens = tokenize(source, base);
      const raw = new Parser(tokens).parse();
      const value = mask(raw, wordSize);
      return { ok: true, value };
    } catch (error) {
      return { ok: false, error: error instanceof BigError ? error.message : 'Invalid expression' };
    }
  }

  function formatValue(value, base) {
    if (base === 2) return value.toString(2);
    if (base === 8) return value.toString(8);
    if (base === 16) return value.toString(16).toUpperCase();
    return value.toString(10);
  }

  function formatRaw(value) {
    return value.toString(10);
  }

  return {
    evaluate,
    formatValue,
    formatRaw,
    mask
  };
});