// Shows the rep target big: "10–12" with "reps each leg" under it.
export function splitReps(reps = '') {
  const m = reps.match(/^([\d–-]+)\s*(.*)$/);
  if (!m) return { num: reps, unit: '' };
  const rest = m[2].trim();
  if (/^(sec|min)/.test(rest)) return { num: m[1], unit: rest };
  return { num: m[1], unit: rest ? `reps ${rest}` : 'reps' };
}

export default function RepTarget({ reps }) {
  const { num, unit } = splitReps(reps);
  const size = num.length <= 2 ? 'xl' : num.length <= 5 ? 'lg' : 'md';
  return (
    <div className="rep-target" aria-label={`Target: ${reps}`}>
      <span className={`rep-num rep-num--${size}`}>{num}</span>
      {unit && <span className="rep-unit">{unit}</span>}
    </div>
  );
}
