const COMMON = [3, 5, 8, 10, 12, 15, 20, 25, 30, 35];

function fmt(w) {
  return Number(w) === 0 ? 'Bodyweight' : `${w} lb`;
}

// Shows last time's weight and lets her log today's.
export default function WeightPicker({ value, onChange, last, earlier = [], suggest, optional }) {
  const num = value === '' ? null : Number(value);
  const bump = (d) => onChange(String(Math.max(0, (num || 0) + d)));
  const before = last?.history?.slice(-3, -1).reverse() || [];
  const today = earlier
    .map((w, i) => ({ w, round: i + 1 }))
    .filter((x) => x.w !== null && x.w !== undefined && x.w !== '');

  return (
    <div className="weight">
      <div className="weight-last">
        {last ? (
          <>
            <span className="weight-last-label">Last time</span>
            <strong className="weight-last-val">{fmt(last.last)}</strong>
            {before.length > 0 && (
              <span className="weight-last-more">before that {before.map((h) => fmt(h.weight)).join(', ')}</span>
            )}
          </>
        ) : (
          <>
            <span className="weight-last-label">First time</span>
            <span className="weight-last-more">Try {suggest || 'a light weight'}</span>
          </>
        )}
      </div>
      {today.length > 0 && (
        <p className="weight-today tiny">
          Today: {today.map((x) => `round ${x.round}: ${fmt(x.w)}`).join(', ')}
        </p>
      )}

      <div className="weight-row">
        <button className="stepper-btn" onClick={() => bump(-1)} aria-label="One pound less">−</button>
        <label className="weight-input">
          <span className="sr-only">Weight today in pounds</span>
          <input
            inputMode="decimal"
            type="number"
            min="0"
            step="0.5"
            placeholder="—"
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
          <span aria-hidden="true">{num === 0 ? 'BW' : 'lb'}</span>
        </label>
        <button className="stepper-btn" onClick={() => bump(1)} aria-label="One pound more">+</button>
      </div>
      <div className="chips chips--scroll" role="group" aria-label="Quick weights">
        {optional && (
          <button className={`chip ${num === 0 ? 'is-on' : ''}`} onClick={() => onChange('0')}>Bodyweight</button>
        )}
        {COMMON.map((w) => (
          <button key={w} className={`chip ${num === w ? 'is-on' : ''}`} onClick={() => onChange(String(w))}>{w}</button>
        ))}
      </div>
    </div>
  );
}
