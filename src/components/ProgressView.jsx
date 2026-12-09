import { useMemo, useState } from 'react';
import { EXERCISES, getExercise } from '../data/exercises';
import { daysBetween, prettyDate } from '../lib/dates';
import { fmtNum, fmtWeight, fromUnit, toUnit, unitOf } from '../lib/units';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// Fits a tile: "45 min", or "3.8 h" from 10 hours up.
const shortTime = (sec) => {
  const min = Math.round((sec || 0) / 60);
  return min < 600 ? `${min} min` : `${(min / 60).toFixed(1)} h`;
};
const monthKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
const monthName = (key, long) => {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString(undefined, long ? { month: 'long', year: 'numeric' } : { month: 'short' });
};

export default function ProgressView({ data, onSaveWeight, onRemoveWeight }) {
  const unit = unitOf(data.settings);

  // ---------- monthly totals (last 6 months) ----------
  const months = useMemo(() => {
    const now = new Date();
    const keys = Array.from({ length: 6 }, (_, i) => monthKey(new Date(now.getFullYear(), now.getMonth() - 5 + i, 1)));
    return keys.map((key) => {
      const list = data.sessions.filter((s) => s.date?.startsWith(key));
      return {
        key,
        label: MONTHS[Number(key.slice(5)) - 1],
        count: list.length,
        seconds: list.reduce((n, s) => n + (s.durationSec || 0), 0),
        rounds: list.reduce((n, s) => n + (s.roundsCompleted || 0), 0),
      };
    });
  }, [data.sessions]);
  const [sel, setSel] = useState(months.length - 1);
  const m = months[sel] || months.at(-1);
  const allTime = data.sessions.length;

  // ---------- exercises with logged weights ----------
  const [open, setOpen] = useState(null);
  const [adding, setAdding] = useState(false);
  const rows = useMemo(
    () => Object.entries(data.weights)
      .map(([id, w]) => ({ ...getExercise(id), w }))
      .sort((a, b) => ((b.w.updated || '') > (a.w.updated || '') ? 1 : (b.w.updated || '') < (a.w.updated || '') ? -1 : a.name.localeCompare(b.name))),
    [data.weights],
  );

  return (
    <div className="progress">
      <header className="stack-sm">
        <h1 className="display">Your progress</h1>
        <p className="muted">{allTime} {allTime === 1 ? 'workout' : 'workouts'} logged so far.</p>
      </header>

      <section className="prog-card" aria-labelledby="month-title">
        <h2 id="month-title" className="h3">{monthName(m.key, true)}</h2>
        <div className="tiles">
          <div className="tile"><strong>{m.count}</strong><span>{m.count === 1 ? 'workout' : 'workouts'}</span></div>
          <div className="tile"><strong>{shortTime(m.seconds)}</strong><span>total time</span></div>
          <div className="tile"><strong>{m.rounds}</strong><span>rounds</span></div>
        </div>
        <MonthBars months={months} selected={sel} onSelect={setSel} />
        <p className="tiny muted">Tap a month to see its totals.</p>
      </section>

      <section className="stack-sm" aria-labelledby="ex-title">
        <h2 id="ex-title" className="h3">Exercise progress</h2>
        <p className="muted tiny">Weights fill in as you work out. Tap an exercise for its chart and history.</p>

        {rows.length === 0 && !adding && (
          <button className="empty" onClick={() => setAdding(true)}>
            No weights yet. They'll show up here after your first workout, or tap to add one now.
          </button>
        )}

        <ul className="weight-list">
          {rows.map((r) => {
            const hist = r.w.history || [];
            const first = hist[0];
            const change = first && hist.length > 1 ? toUnit(r.w.last, unit) - toUnit(first.weight, unit) : null;
            return (
              <li key={r.id} className={open === r.id ? 'is-open' : ''}>
                <button className="weight-item" onClick={() => setOpen(open === r.id ? null : r.id)} aria-expanded={open === r.id}>
                  <span className="weight-name">
                    {r.name}
                    <span className="tiny muted">
                      {change === null ? 'Logged once' : change === 0 ? `Same as ${prettyDate(first.date, { month: 'short', day: 'numeric' })}` : `${change > 0 ? '+' : '−'}${fmtNum(Math.abs(change))} ${unit} since ${prettyDate(first.date, { month: 'short', day: 'numeric' })}`}
                    </span>
                  </span>
                  <strong className="weight-val">{fmtWeight(r.w.last, unit)}</strong>
                </button>
                {open === r.id && (
                  <ExerciseDetail
                    row={r}
                    unit={unit}
                    onSave={(v) => onSaveWeight(r.id, v)}
                    onRemove={() => { onRemoveWeight(r.id); setOpen(null); }}
                  />
                )}
              </li>
            );
          })}
        </ul>

        {adding ? (
          <AddWeight existing={data.weights} unit={unit} onCancel={() => setAdding(false)} onSave={(id, v) => { onSaveWeight(id, v); setAdding(false); }} />
        ) : (
          rows.length > 0 && <button className="btn btn--soft btn--block" onClick={() => setAdding(true)}>Add a weight</button>
        )}
      </section>
    </div>
  );
}

// Workouts per month: one series, so one colour and no legend.
function MonthBars({ months, selected, onSelect }) {
  const W = 320, H = 132, padB = 22, padT = 18, gap = 14;
  const max = Math.max(1, ...months.map((x) => x.count));
  const bw = (W - gap * (months.length + 1)) / months.length;
  const plotH = H - padB - padT;
  return (
    <svg className="bars" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Workouts per month: ${months.map((x) => `${x.label} ${x.count}`).join(', ')}`}>
      <line x1="0" x2={W} y1={H - padB} y2={H - padB} stroke="rgba(255,255,255,.18)" strokeWidth="1" />
      {months.map((x, i) => {
        const h = (x.count / max) * plotH;
        const xPos = gap + i * (bw + gap);
        const y = H - padB - h;
        const on = i === selected;
        return (
          <g key={x.key} className="bar-g" onClick={() => onSelect(i)}>
            <rect x={xPos - gap / 2} y="0" width={bw + gap} height={H} fill="transparent" />
            {x.count > 0 && (
              <path
                d={`M${xPos} ${H - padB}V${y + 4}q0 -4 4 -4h${bw - 8}q4 0 4 4V${H - padB}z`}
                fill={on ? 'var(--coral)' : 'rgba(255,107,85,.38)'}
              />
            )}
            {on && <text x={xPos + bw / 2} y={y - 6} textAnchor="middle" className="bar-val">{x.count}</text>}
            <text x={xPos + bw / 2} y={H - 6} textAnchor="middle" className={`bar-lbl ${on ? 'is-on' : ''}`}>{x.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

function WeightLine({ history, unit }) {
  const [sel, setSel] = useState(history.length - 1);
  const W = 320, H = 168, L = 40, R = 14, T = 26, B = 26;
  const pts = history.map((h) => ({ ...h, v: toUnit(h.weight, unit) }));
  const vs = pts.map((p) => p.v);
  let lo = Math.min(...vs), hi = Math.max(...vs);
  if (lo === hi) { lo -= 2; hi += 2; }
  const padV = (hi - lo) * 0.15;
  lo = Math.max(0, lo - padV); hi += padV;
  const span = Math.max(1, daysBetween(pts[0].date, pts.at(-1).date));
  const X = (d) => L + (daysBetween(pts[0].date, d) / span) * (W - L - R);
  const Y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const ticks = [lo, (lo + hi) / 2, hi].map((t) => Math.round(t));
  const p = pts[sel] || pts.at(-1);
  const short = (d) => prettyDate(d, { month: 'short', day: 'numeric' });
  return (
    <svg className="line-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Weight over time, from ${fmtNum(pts[0].v)} to ${fmtNum(pts.at(-1).v)} ${unit}`}>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={L} x2={W - R} y1={Y(t)} y2={Y(t)} stroke="rgba(255,255,255,.08)" />
          <text x={L - 8} y={Y(t) + 4} textAnchor="end" className="axis-lbl">{t}</text>
        </g>
      ))}
      <text x={L} y={H - 6} className="axis-lbl">{short(pts[0].date)}</text>
      <text x={W - R} y={H - 6} textAnchor="end" className="axis-lbl">{short(pts.at(-1).date)}</text>
      <polyline points={pts.map((q) => `${X(q.date)},${Y(q.v)}`).join(' ')} fill="none" stroke="var(--aqua)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      {pts.map((q, i) => (
        <g key={q.date} onClick={() => setSel(i)} className="pt-g">
          <circle cx={X(q.date)} cy={Y(q.v)} r="14" fill="transparent" />
          <circle cx={X(q.date)} cy={Y(q.v)} r={i === sel ? 6 : 4.5} fill="var(--aqua)" stroke="#1d1b4f" strokeWidth="2" />
        </g>
      ))}
      <text
        x={Math.min(Math.max(X(p.date), L + 40), W - R - 40)}
        y={Math.max(Y(p.v) - 14, 14)}
        textAnchor="middle"
        className="pt-lbl"
      >
        {p.v === 0 ? 'Bodyweight' : `${fmtNum(p.v)} ${unit}`}, {short(p.date)}
      </text>
    </svg>
  );
}

function ExerciseDetail({ row, unit, onSave, onRemove }) {
  const [val, setVal] = useState(fmtNum(toUnit(row.w.last, unit)));
  const hist = row.w.history || [];
  return (
    <div className="weight-editor">
      {hist.length > 1 ? (
        <WeightLine history={hist} unit={unit} />
      ) : (
        <p className="tiny muted">Log it a couple more times to see a trend line.</p>
      )}
      <div className="weight-edit-row">
        <label className="field field--inline">
          <span>New weight ({unit})</span>
          <input type="number" inputMode="decimal" min="0" step="0.5" value={val} onChange={(e) => setVal(e.target.value)} />
        </label>
        <button className="btn btn--small" onClick={() => val !== '' && onSave(fromUnit(val, unit))}>Save</button>
      </div>
      {hist.length > 0 && (
        <table className="hist">
          <caption className="sr-only">Weight history</caption>
          <thead><tr><th scope="col">Date</th><th scope="col">Weight</th></tr></thead>
          <tbody>
            {[...hist].reverse().map((h) => (
              <tr key={h.date}><td>{prettyDate(h.date, { month: 'short', day: 'numeric', year: 'numeric' })}</td><td>{fmtWeight(h.weight, unit)}</td></tr>
            ))}
          </tbody>
        </table>
      )}
      <button className="link link--danger tiny" onClick={onRemove}>Remove this exercise</button>
    </div>
  );
}

function AddWeight({ existing, unit, onSave, onCancel }) {
  const options = Object.entries(EXERCISES)
    .filter(([id, e]) => e.weighted && !existing[id])
    .sort((a, b) => a[1].name.localeCompare(b[1].name));
  const [id, setId] = useState(options[0]?.[0] || '');
  const [val, setVal] = useState('');
  return (
    <div className="add-weight">
      <h3 className="h3">Add a weight</h3>
      <label className="field">
        <span>Exercise</span>
        <select value={id} onChange={(e) => setId(e.target.value)}>
          {options.map(([oid, e]) => <option key={oid} value={oid}>{e.name}</option>)}
        </select>
      </label>
      <label className="field">
        <span>Weight ({unit})</span>
        <input type="number" inputMode="decimal" min="0" step="0.5" value={val} onChange={(e) => setVal(e.target.value)} />
      </label>
      <div className="row-end">
        <button className="btn btn--ghost" onClick={onCancel}>Cancel</button>
        <button className="btn btn--primary" disabled={!id || val === ''} onClick={() => onSave(id, fromUnit(val, unit))}>Save weight</button>
      </div>
    </div>
  );
}
