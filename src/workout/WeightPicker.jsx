import { QUICK, convertSuggest, fmtNum, fmtWeight } from '../lib/units';

// Shows last time's weight and lets her log today's.
// `value` is in the display unit; `last`/`earlier` are stored pounds.
export default function WeightPicker({ value, onChange, last, earlier = [], suggest, optional, unit = 'lb' }) {
  const num = value === '' ? null : Number(value);
  const bump = (d) => onChange(fmtNum(Math.max(0, (num || 0) + d)));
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
            <strong className="weight-last-val">{fmtWeight(last.last, unit)}</strong>
            {before.length > 0 && (
              <span className="weight-last-more">before that {before.map((h) => fmtWeight(h.weight, unit)).join(', ')}</span>
            )}
          </>
        ) : (
          <>
            <span className="weight-last-label">First time</span>
            <span className="weight-last-more">Try {convertSuggest(suggest, unit) || 'a light weight'}</span>
          </>
        )}
      </div>
      {today.length > 0 && (
        <p className="weight-today tiny">
          Today: {today.map((x) => `round ${x.round}: ${fmtWeight(x.w, unit)}`).join(', ')}
        </p>
      )}

      <div className="weight-row">
        <button className="stepper-btn" onClick={() => bump(-1)} aria-label={`One ${unit} less`}>−</button>
        <label className="weight-input">
          <span className="sr-only">Weight today in {unit === 'kg' ? 'kilograms' : 'pounds'}</span>
          <input
            inputMode="decimal"
            type="number"
            min="0"
            step="0.5"
            placeholder="—"
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
          <span aria-hidden="true">{num === 0 ? 'BW' : unit}</span>
        </label>
        <button className="stepper-btn" onClick={() => bump(1)} aria-label={`One ${unit} more`}>+</button>
      </div>
      <div className="chips chips--scroll" role="group" aria-label="Quick weights">
        {optional && (
          <button className={`chip ${num === 0 ? 'is-on' : ''}`} onClick={() => onChange('0')}>Bodyweight</button>
        )}
        {QUICK[unit].map((w) => (
          <button key={w} className={`chip ${num === w ? 'is-on' : ''}`} onClick={() => onChange(String(w))}>{w}</button>
        ))}
      </div>
    </div>
  );
}
