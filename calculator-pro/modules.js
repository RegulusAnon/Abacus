(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CalculatorModules = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function parseDate(value) {
    if (typeof value !== 'string') return null;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!match) return null;

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(Date.UTC(year, month - 1, day));

    if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
      return null;
    }
    return date;
  }

  function toISO(date) {
    return date.toISOString().slice(0, 10);
  }

  function daysBetween(start, end) {
    const first = parseDate(start);
    const last = parseDate(end);
    if (!first || !last) return null;
    return Math.round((last - first) / 86400000);
  }

  function addDays(date, days) {
    const base = parseDate(date);
    const amount = Number(days);
    if (!base || !Number.isFinite(amount) || !Number.isInteger(amount)) return null;
    return toISO(new Date(base.getTime() + amount * 86400000));
  }

  function gcd(a, b) {
    let left = Math.abs(a);
    let right = Math.abs(b);
    while (right !== 0) {
      const remainder = left % right;
      left = right;
      right = remainder;
    }
    return left || 1;
  }

  function aspectRatio(width, height) {
    const divisor = gcd(width, height);
    return width / divisor + ':' + height / divisor;
  }

  function resolutionInfo(width, height, diagonalInches) {
    const w = Math.floor(Number(width));
    const h = Math.floor(Number(height));
    if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return null;

    const diagonal = Number(diagonalInches);
    const hasDiagonal = diagonalInches !== null && diagonalInches !== undefined &&
      Number.isFinite(diagonal) && diagonal > 0;
    const diagonalPixels = Math.sqrt(w * w + h * h);

    return {
      width: w,
      height: h,
      aspect: aspectRatio(w, h),
      megapixels: (w * h) / 1e6,
      diagonalPixels: diagonalPixels,
      ppi: hasDiagonal ? diagonalPixels / diagonal : null
    };
  }

  return {
    parseDate: parseDate,
    daysBetween: daysBetween,
    addDays: addDays,
    aspectRatio: aspectRatio,
    resolutionInfo: resolutionInfo
  };
});