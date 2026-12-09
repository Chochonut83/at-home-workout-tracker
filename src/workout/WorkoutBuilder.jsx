import { useMemo, useState } from 'react';
import { EXERCISES, EXERCISE_GROUP, getExercise } from '../data/exercises';
import { MUSCLE_GROUPS, getGroup } from '../data/workouts';
import ExerciseFigure from '../components/ExerciseFigure';

// Build or edit a custom workout: a name, a muscle group and an ordered list of exercises.
export default function WorkoutBuilder({ initial, defaultGroup, onSave, onDelete, onCancel }) {
  const [name, setName] = useState(initial?.name || '');
  const [group, setGroup] = useState(initial?.group || defaultGroup || 'full');
  const [list, setList] = useState(initial?.exercises || []);
  const [filter, setFilter] = useState(initial?.group || defaultGroup || 'all');
  const [query, setQuery] = useState('');
  const [preview, setPreview] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  const options = useMemo(() => {
    const q = query.trim().toLowerCase();
    return Object.keys(EXERCISES)
      .filter((id) => (filter === 'all' || EXERCISE_GROUP[id] === filter))
      .filter((id) => !q || EXERCISES[id].name.toLowerCase().includes(q))
      .sort((a, b) => EXERCISES[a].name.localeCompare(EXERCISES[b].name));
  }, [filter, query]);

  const toggle = (id) => setList((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));
  const move = (i, d) => setList((l) => {
    const j = i + d;
    if (j < 0 || j >= l.length) return l;
    const next = [...l];
    [next[i], next[j]] = [next[j], next[i]];
    return next;
  });

  const canSave = name.trim() && list.length > 0 && !busy;

  async function save() {
    setBusy(true);
    try { await onSave({ name: name.trim(), group, exercises: list }); } finally { setBusy(false); }
  }

  return (
    <div className="builder">
      <header className="flow-head">
        <button className="btn btn--icon" onClick={onCancel} aria-label="Cancel">✕</button>
        <h1 className="h3 builder-title">{initial ? 'Edit workout' : 'Build a workout'}</h1>
      </header>

      <label className="field">
        <span>Workout name</span>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Saturday burner" maxLength={40} />
      </label>

      <fieldset className="field">
        <legend>Muscle group</legend>
        <div className="chips">
          {MUSCLE_GROUPS.map((g) => (
            <button key={g.id} type="button" className={`chip c-${g.color} ${group === g.id ? 'is-on' : ''}`} onClick={() => setGroup(g.id)}>
              {g.name}
            </button>
          ))}
        </div>
      </fieldset>

      <section className="stack-sm">
        <h2 className="h3">Your exercises ({list.length})</h2>
        {list.length === 0 ? (
          <p className="empty">Add exercises from the list below. They run in this order.</p>
        ) : (
          <ol className="builder-list">
            {list.map((id, i) => {
              const e = getExercise(id);
              return (
                <li key={id}>
                  <span className="builder-num">{i + 1}</span>
                  <span className="builder-name">
                    <strong>{e.name}</strong>
                    <span className="tiny muted">{e.reps}</span>
                  </span>
                  <span className="builder-actions">
                    <button className="btn btn--icon btn--mini" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${e.name} up`}>↑</button>
                    <button className="btn btn--icon btn--mini" onClick={() => move(i, 1)} disabled={i === list.length - 1} aria-label={`Move ${e.name} down`}>↓</button>
                    <button className="btn btn--icon btn--mini" onClick={() => toggle(id)} aria-label={`Remove ${e.name}`}>✕</button>
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <section className="stack-sm">
        <h2 className="h3">Add exercises</h2>
        <input className="search" placeholder="Search exercises" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search exercises" />
        <div className="chips chips--scroll" role="group" aria-label="Filter by muscle group">
          <button className={`chip ${filter === 'all' ? 'is-on' : ''}`} onClick={() => setFilter('all')}>All</button>
          {MUSCLE_GROUPS.map((g) => (
            <button key={g.id} className={`chip c-${g.color} ${filter === g.id ? 'is-on' : ''}`} onClick={() => setFilter(g.id)}>{g.name}</button>
          ))}
        </div>
        <ul className="option-list">
          {options.map((id) => {
            const e = EXERCISES[id];
            const added = list.includes(id);
            const g = getGroup(EXERCISE_GROUP[id]);
            return (
              <li key={id} className={added ? 'is-added' : ''}>
                <button className="option-main" onClick={() => setPreview(preview === id ? null : id)} aria-expanded={preview === id}>
                  <span className={`chip-dot c-${g.color}`} aria-hidden="true" />
                  <span className="option-text">
                    <strong>{e.name}</strong>
                    <span className="tiny muted">{e.reps}{e.weighted ? (e.optional ? ', weight optional' : ', uses a weight') : ''}</span>
                  </span>
                </button>
                <button className={`btn btn--small ${added ? 'btn--added' : ''}`} onClick={() => toggle(id)} aria-pressed={added}>
                  {added ? 'Added' : 'Add'}
                </button>
                {preview === id && (
                  <div className="option-preview">
                    <ExerciseFigure id={id} size={110} label={`How to do ${e.name}`} />
                    <p className="tiny">{e.tip}</p>
                  </div>
                )}
              </li>
            );
          })}
          {options.length === 0 && <li className="muted tiny">No exercises match that search.</li>}
        </ul>
      </section>

      {initial && onDelete && (
        <div className="builder-delete">
          {confirmDelete ? (
            <div className="row-between">
              <span className="tiny">Delete this workout? Past workouts stay in your calendar.</span>
              <span className="row-end">
                <button className="link" onClick={() => setConfirmDelete(false)}>Keep</button>
                <button className="link link--danger" onClick={onDelete}>Delete</button>
              </span>
            </div>
          ) : (
            <button className="link link--danger" onClick={() => setConfirmDelete(true)}>Delete this workout</button>
          )}
        </div>
      )}

      <div className="pick-bar">
        <span className="tiny muted">
          {!name.trim() ? 'Give it a name.' : list.length === 0 ? 'Add at least one exercise.' : `${list.length} exercises per round`}
        </span>
        <button className="btn btn--primary btn--block" disabled={!canSave} onClick={save}>
          {initial ? 'Save changes' : 'Save workout'}
        </button>
      </div>
    </div>
  );
}
