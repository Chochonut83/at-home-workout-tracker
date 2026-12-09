// Date helpers. Dates are stored as local 'YYYY-MM-DD' keys so a workout
// done at 11pm stays on the right calendar day.

export function dateKey(d = new Date()) {
  const dt = typeof d === 'string' ? parseKey(d) : d;
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function daysBetween(a, b) {
  const da = typeof a === 'string' ? parseKey(a) : new Date(a.getFullYear(), a.getMonth(), a.getDate());
  const db = typeof b === 'string' ? parseKey(b) : new Date(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((db - da) / 86400000);
}

export function addDays(d, n) {
  const dt = typeof d === 'string' ? parseKey(d) : new Date(d);
  dt.setDate(dt.getDate() + n);
  return dt;
}

// Week starts on Monday.
export function startOfWeek(d = new Date()) {
  const dt = typeof d === 'string' ? parseKey(d) : new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const dow = (dt.getDay() + 6) % 7; // Mon=0 … Sun=6
  dt.setDate(dt.getDate() - dow);
  return dt;
}

export function isSameWeek(key, ref = new Date()) {
  const s = startOfWeek(ref);
  const diff = daysBetween(s, key);
  return diff >= 0 && diff < 7;
}

export function formatClock(totalSec) {
  const s = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

export function formatDuration(totalSec) {
  const m = Math.round(totalSec / 60);
  if (m < 1) return `${Math.round(totalSec)} sec`;
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)} h ${m % 60} min`;
}

export function prettyDate(key, opts = { weekday: 'long', month: 'long', day: 'numeric' }) {
  return parseKey(key).toLocaleDateString(undefined, opts);
}

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
