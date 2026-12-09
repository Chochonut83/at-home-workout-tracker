import { useMemo, useState } from 'react';
import { EXERCISES, getExercise } from '../data/exercises';
import { prettyDate } from '../lib/dates';

const fmt = (w) => (Number(w) === 0 ? 'Bodyweight' : `${w} lb`);

export default function WeightsView({ weights, onSave, onRemove }) {
  const [open, setOpen] = useState(null);
  const [adding, setAdding] = useState(false);
  const [query, setQuery] = useState('');

  const rows = useMemo(
    () => Object.entries(weights)
      .map(([id, w]) => ({ ...getExercise(id), w }))
      .filter((r) => r.name.toLowerCase().includes(query.toLowerCase()))
      .sort((a, b) => a.name.localeCompare(b.name)),
    [weights, query],
  );

  return (
    <div className="weights">
      <header className="stack-sm">
        <h1 className="display">Your weights</h1>
        <p className="muted">The app fills these in as you work out. Tap one to see its history or change it.</p>
      </header>

      {Object.keys(weights).length > 4 && (
        <input className="search" placeholder="Search exercises" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search exercises" />
      )}

      {Object.keys(weights).length === 0 && !adding && (
        <button className="empty" onClick={() => setAdding(true)}>
          No weights yet. They'll show up here after your first workout, or tap to add one now.
        </button>
      )}

      <ul className="weight-list">
        {rows.map((r) => (
          <li key={r.id} className={open === r.id ? 'is-open' : ''}>
            <button className="weight-item" onClick={() => setOpen(open === r.id ? null : r.id)} aria-expanded={open === r.id}>
              <span className="weight-name">{r.name}</span>
              <Spark history={r.w.history || []} />
              <strong className="weight-val">{fmt(r.w.last)}</strong>
            </button>
            {open === r.id && (
              <WeightEditor
                row={r}
                onSave={(v) => onSave(r.id, v)}
                onRemove={() => { onRemove(r.id); setOpen(null); }}
              />
            )}
          </li>
        ))}
      </ul>

      {adding ? (
        <AddWeight existing={weights} onCancel={() => setAdding(false)} onSave={(id, v) => { onSave(id, v); setAdding(false); }} />
      ) : (
        Object.keys(weights).length > 0 && <button className="btn btn--soft btn--block" onClick={() => setAdding(true)}>Add a weight</button>
      )}
    </div>
  );
}

function WeightEditor({ row, onSave, onRemove }) {
  const [val, setVal] = useState(String(row.w.last));
  const hist = [...(row.w.history || [])].reverse();
  return (
    <div className="weight-editor">
      <div className="weight-edit-row">
        <label className="field field--inline">
          <span>New weight (lb)</span>
          <input type="number" inputMode="decimal" min="0" step="0.5" value={val} onChange={(e) => setVal(e.target.value)} />
        </label>
        <button className="btn btn--small" onClick={() => val !== '' && onSave(Number(val))}>Save</button>
      </div>
      {hist.length > 0 && (
        <ul className="hist">
          {hist.map((h) => (
            <li key={h.date}><span className="muted">{prettyDate(h.date, { month: 'short', day: 'numeric', year: 'numeric' })}</span><span>{fmt(h.weight)}</span></li>
          ))}
        </ul>
      )}
      <button className="link link--danger tiny" onClick={onRemove}>Remove this exercise</button>
    </div>
  );
}

function AddWeight({ existing, onSave, onCancel }) {
  const options = Object.entries(EXERCISES)
    .filter(([id, e]) => e.weighted && !existing[id])
    .sort((a, b) => a[1].name.localeCompare(b[1].name));
  const [id, setId] = useState(options[0]?.[0] || '');
  const [val, setVal] = useState('');
  return (
    <div className="add-weight">
      <h2 className="h3">Add a weight</h2>
      <label className="field">
        <span>Exercise</span>
        <select value={id} onChange={(e) => setId(e.target.value)}>
          {options.map(([oid, e]) => <option key={oid} value={oid}>{e.name}</option>)}
        </select>
      </label>
      <label className="field">
        <span>Weight (lb)</span>
        <input type="number" inputMode="decimal" min="0" step="0.5" value={val} onChange={(e) => setVal(e.target.value)} />
      </label>
      <div className="row-end">
        <button className="btn btn--ghost" onClick={onCancel}>Cancel</button>
        <button className="btn btn--primary" disabled={!id || val === ''} onClick={() => onSave(id, Number(val))}>Save weight</button>
      </div>
    </div>
  );
}

function Spark({ history }) {
  if (history.length < 2) return <span className="spark" />;
  const vals = history.map((h) => h.weight);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = max - min || 1;
  const pts = vals.map((v, i) => `${(i / (vals.length - 1)) * 60},${18 - ((v - min) / span) * 16}`).join(' ');
  return (
    <svg className="spark" viewBox="0 0 60 20" aria-hidden="true">
      <polyline points={pts} fill="none" stroke="var(--aqua)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
