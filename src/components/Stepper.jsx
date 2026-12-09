export default function Stepper({ value, min = 0, max = 999, step = 1, onChange, unit, big }) {
  const set = (v) => onChange(Math.min(max, Math.max(min, v)));
  return (
    <div className={`stepper ${big ? 'stepper--big' : ''}`}>
      <button className="stepper-btn" onClick={() => set(value - step)} disabled={value <= min} aria-label="Decrease">−</button>
      <div className="stepper-val" aria-live="polite">
        <strong>{value}</strong>
        {unit && <span>{unit}</span>}
      </div>
      <button className="stepper-btn" onClick={() => set(value + step)} disabled={value >= max} aria-label="Increase">+</button>
    </div>
  );
}
