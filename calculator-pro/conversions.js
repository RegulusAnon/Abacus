(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MeasureConversions = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const PI = Math.PI;

  const CONVERSIONS = [
    {
      id: 'volume',
      label: 'Volume',
      units: {
        ml: { label: 'ml', factor: 0.001 },
        l: { label: 'L', factor: 1 },
        m3: { label: 'm³', factor: 1000 },
        'gal-us': { label: 'gal (US)', factor: 3.785411784 },
        'qt-us': { label: 'qt (US)', factor: 0.946352946 },
        'pt-us': { label: 'pt (US)', factor: 0.473176473 },
        cup: { label: 'cup (US)', factor: 0.2365882365 },
        'floz-us': { label: 'fl oz (US)', factor: 0.02957352956 }
      }
    },
    {
      id: 'weight',
      label: 'Peso e Massa',
      units: {
        mg: { label: 'mg', factor: 0.001 },
        g: { label: 'g', factor: 1 },
        kg: { label: 'kg', factor: 1000 },
        oz: { label: 'oz', factor: 28.349523125 },
        lb: { label: 'lb', factor: 453.59237 },
        st: { label: 'st', factor: 6350.29318 },
        t: { label: 't', factor: 1000000 },
        'ton-us': { label: 'ton (US)', factor: 907184.74 }
      }
    },
    {
      id: 'length',
      label: 'Comprimento',
      units: {
        mm: { label: 'mm', factor: 0.001 },
        cm: { label: 'cm', factor: 0.01 },
        m: { label: 'm', factor: 1 },
        km: { label: 'km', factor: 1000 },
        in: { label: 'in', factor: 0.0254 },
        ft: { label: 'ft', factor: 0.3048 },
        yd: { label: 'yd', factor: 0.9144 },
        mi: { label: 'mi', factor: 1609.344 },
        nmi: { label: 'nmi', factor: 1852 }
      }
    },
    {
      id: 'temperature',
      label: 'Temperatura',
      temperature: true,
      units: {
        c: { label: '°C' },
        f: { label: '°F' },
        k: { label: 'K' }
      }
    },
    {
      id: 'energy',
      label: 'Energia',
      units: {
        j: { label: 'J', factor: 1 },
        kj: { label: 'kJ', factor: 1000 },
        cal: { label: 'cal', factor: 4.184 },
        kcal: { label: 'kcal', factor: 4184 },
        wh: { label: 'Wh', factor: 3600 },
        kwh: { label: 'kWh', factor: 3.6e6 },
        ev: { label: 'eV', factor: 1.602176634e-19 }
      }
    },
    {
      id: 'area',
      label: 'Área',
      units: {
        mm2: { label: 'mm²', factor: 1e-6 },
        cm2: { label: 'cm²', factor: 1e-4 },
        m2: { label: 'm²', factor: 1 },
        km2: { label: 'km²', factor: 1e6 },
        ha: { label: 'ha', factor: 10000 },
        acre: { label: 'ac', factor: 4046.8564224 },
        ft2: { label: 'ft²', factor: 0.09290304 },
        yd2: { label: 'yd²', factor: 0.83612736 },
        in2: { label: 'in²', factor: 0.00064516 },
        mi2: { label: 'mi²', factor: 2589988.110336 }
      }
    },
    {
      id: 'speed',
      label: 'Velocidade',
      units: {
        mps: { label: 'm/s', factor: 1 },
        kmh: { label: 'km/h', factor: 0.2777777777777778 },
        mph: { label: 'mph', factor: 0.44704 },
        fps: { label: 'ft/s', factor: 0.3048 },
        knot: { label: 'kn', factor: 0.5144444444444445 }
      }
    },
    {
      id: 'time',
      label: 'Tempo',
      units: {
        ms: { label: 'ms', factor: 0.001 },
        s: { label: 's', factor: 1 },
        min: { label: 'min', factor: 60 },
        h: { label: 'h', factor: 3600 },
        d: { label: 'd', factor: 86400 },
        w: { label: 'w', factor: 604800 },
        month: { label: 'month', factor: 2629746 },
        year: { label: 'year', factor: 31556952 }
      }
    },
    {
      id: 'power',
      label: 'Potência',
      units: {
        w: { label: 'W', factor: 1 },
        kw: { label: 'kW', factor: 1000 },
        mw: { label: 'MW', factor: 1e6 },
        hp: { label: 'hp', factor: 745.699872 },
        cv: { label: 'cv', factor: 735.49875 },
        'btu-h': { label: 'BTU/h', factor: 0.29307107 }
      }
    },
    {
      id: 'data',
      label: 'Dados',
      units: {
        bit: { label: 'bit', factor: 0.125 },
        b: { label: 'B', factor: 1 },
        kb: { label: 'kB', factor: 1000 },
        mb: { label: 'MB', factor: 1e6 },
        gb: { label: 'GB', factor: 1e9 },
        tb: { label: 'TB', factor: 1e12 },
        pb: { label: 'PB', factor: 1e15 }
      }
    },
    {
      id: 'pressure',
      label: 'Pressão',
      units: {
        pa: { label: 'Pa', factor: 1 },
        kpa: { label: 'kPa', factor: 1000 },
        bar: { label: 'bar', factor: 100000 },
        atm: { label: 'atm', factor: 101325 },
        mmhg: { label: 'mmHg', factor: 133.322387415 },
        psi: { label: 'psi', factor: 6894.757293168 },
        torr: { label: 'torr', factor: 133.322368 }
      }
    },
    {
      id: 'angle',
      label: 'Ângulo',
      units: {
        deg: { label: 'deg', factor: PI / 180 },
        rad: { label: 'rad', factor: 1 },
        grad: { label: 'grad', factor: PI / 200 },
        arcmin: { label: '′', factor: PI / 10800 },
        arcsec: { label: '″', factor: PI / 648000 },
        turn: { label: 'turn', factor: 2 * PI }
      }
    }
  ];

  function toCelsius(value, unit) {
    if (unit === 'c') return value;
    if (unit === 'f') return (value - 32) * 5 / 9;
    if (unit === 'k') return value - 273.15;
    return null;
  }

  function fromCelsius(celsius, unit) {
    if (unit === 'c') return celsius;
    if (unit === 'f') return celsius * 9 / 5 + 32;
    if (unit === 'k') return celsius + 273.15;
    return null;
  }

  function convertTemperature(value, fromId, toId) {
    const celsius = toCelsius(value, fromId);
    if (celsius === null || celsius < -273.15 - 1e-9) return null;
    return fromCelsius(celsius, toId);
  }

  function convertValue(value, fromId, toId, category) {
    const numeric = value === '' ? NaN : Number(value);
    if (!Number.isFinite(numeric)) return null;
    if (category.temperature) return convertTemperature(numeric, fromId, toId);

    const from = category.units[fromId];
    const to = category.units[toId];
    if (!from || !to) return null;
    return numeric * from.factor / to.factor;
  }

  function formatNumber(value) {
    if (!Number.isFinite(value)) return '—';
    if (value === 0) return '0';
    const absolute = Math.abs(value);
    if (absolute >= 1e12 || absolute < 1e-6) {
      return value.toExponential(6).replace(/(\.\d*?)0+e/, '$1e').replace(/\.e/, 'e');
    }
    return String(Number(value.toPrecision(12)));
  }

  return {
    CONVERSIONS: CONVERSIONS,
    convertValue: convertValue,
    convertTemperature: convertTemperature,
    formatNumber: formatNumber
  };
});