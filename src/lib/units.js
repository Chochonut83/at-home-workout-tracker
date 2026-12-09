// Weights are always stored in pounds. These helpers show and accept them in
// the unit chosen in Settings ('lb' or 'kg'). 0 means bodyweight.

const KG_PER_LB = 0.45359237;

export const QUICK = {
  lb: [3, 5, 8, 10, 12, 15, 20, 25, 30, 35],
  kg: [1, 2, 3, 4, 5, 6, 8, 10, 12, 16],
};

const round = (n, step) => Math.round(n / step) * step;

// stored pounds → number in the display unit
export function toUnit(lb, unit) {
  if (lb === null || lb === undefined || lb === '') return null;
  const n = Number(lb);
  if (unit !== 'kg') return round(n, 0.5);
  return round(n * KG_PER_LB, 0.5);
}

// number typed in the display unit → pounds to store
export function fromUnit(value, unit) {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  if (Number.isNaN(n)) return null;
  if (unit !== 'kg') return n;
  return Math.round((n / KG_PER_LB) * 100) / 100;
}

export function fmtNum(n) {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

export function fmtWeight(lb, unit) {
  if (lb === null || lb === undefined || lb === '') return '–';
  if (Number(lb) === 0) return 'Bodyweight';
  return `${fmtNum(toUnit(lb, unit))} ${unit === 'kg' ? 'kg' : 'lb'}`;
}

// "10–15 lb kettlebell" → "4.5–7 kg kettlebell" when showing kilograms
export function convertSuggest(text, unit) {
  if (!text || unit !== 'kg') return text;
  return text.replace(/(\d+(?:\.\d+)?)(?:\s*[–-]\s*(\d+(?:\.\d+)?))?\s*lb/g, (_, a, b) => {
    const k = (v) => fmtNum(round(Number(v) * KG_PER_LB, 0.5));
    return b ? `${k(a)}–${k(b)} kg` : `${k(a)} kg`;
  });
}

export const unitOf = (settings) => (settings?.unit === 'kg' ? 'kg' : 'lb');
