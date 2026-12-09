import { useState } from 'react';
import { MUSCLE_GROUPS, allWorkouts, findWorkout, getGroup } from '../data/workouts';
import { planInfo } from '../data/plan';
import { addDays, dateKey } from '../lib/dates';
import { LETTERS } from '../workout/WorkoutSetup';
import Stepper from './Stepper';

// Schedule one workout or a combo (A, then B…) for a day, optionally repeating weekly.
export default function ScheduleSheet({ date, settings, customWorkouts = [], onClose, onSave }) {
  const plan = planInfo(settings.planStart);
  const [day, setDay] = useState(date);
  const [filter, setFilter] = useState('lower');
  const [picked, setPicked] = useState([]);
  const [mode, setMode] = useState('later');
  const [rounds, setRounds] = useState(plan?.rounds || 2);
  const [minutes, setMinutes] = useState(20);
  const [repeat, setRepeat] = useState(1);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const every = allWorkouts(customWorkouts);
  const list = filter === 'all' ? every : every.filter((w) => w.group === filter);
  const chosen = picked.map((id) => findWorkout(id, customWorkouts)).filter(Boolean);
  const multi = chosen.length > 1;

  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < LETTERS.length ? [...p, id] : p));

  async function save() {
    if (!chosen.length) return;
    setBusy(true);
    const items = Array.from({ length: repeat }, (_, i) => ({
      date: dateKey(addDays(day, i * 7)),
      group: chosen[0].group,
      workoutId: chosen[0].id,
      workoutIds: chosen.map((w) => w.id),
      workoutNames: chosen.map((w) => w.name),
      mode: mode === 'later' ? null : mode,
      rounds: mode === 'rounds' ? rounds : null,
      minutes: mode === 'amrap' ? minutes : null,
      note: note.trim() || null,
    }));
    try { await onSave(items); } finally { setBusy(false); }
  }

  return (
    <div className="sheet-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-labelledby="sched-title">
        <div className="row-between">
          <h2 id="sched-title" className="sheet-title">Schedule a workout</h2>
          <button className="btn btn--icon" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <label className="field">
          <span>Day</span>
          <input type="date" value={day} min={dateKey()} onChange={(e) => e.target.value && setDay(e.target.value)} />
        </label>

        <fieldset className="field">
          <legend>Workouts: tap one, or several to do them in order</legend>
          <div className="chips chips--scroll" role="group" aria-label="Filter by muscle group">
            <button type="button" className={`chip ${filter === 'all' ? 'is-on' : ''}`} onClick={() => setFilter('all')}>All</button>
            {MUSCLE_GROUPS.map((g) => (
              <button key={g.id} type="button" className={`chip c-${g.color} ${filter === g.id ? 'is-on' : ''}`} onClick={() => setFilter(g.id)}>
                {g.name}
              </button>
            ))}
          </div>
          <div className="radio-list">
            {list.map((w) => {
              const order = picked.indexOf(w.id);
              const g = getGroup(w.group);
              return (
                <button
                  key={w.id}
                  type="button"
                  className={`sched-pick c-${g.color} ${order >= 0 ? 'is-on' : ''}`}
                  onClick={() => toggle(w.id)}
                  aria-pressed={order >= 0}
                >
                  <span className="pick-badge pick-badge--sm" aria-hidden="true">{order >= 0 ? LETTERS[order] : ''}</span>
                  <span>{w.name}{w.custom ? <span className="muted tiny"> (yours)</span> : null}</span>
                </button>
              );
            })}
          </div>
          {chosen.length > 0 && (
            <p className="tiny sched-chosen">
              {chosen.map((w, i) => `${LETTERS[i]}: ${w.name}`).join(', then ')}
            </p>
          )}
        </fieldset>

        <fieldset className="field">
          <legend>Type</legend>
          <div className="seg">
            {[['later', 'Decide later'], ['rounds', 'Set rounds'], ['amrap', 'AMRAP']].map(([id, label]) => (
              <button key={id} type="button" className={mode === id ? 'is-on' : ''} onClick={() => setMode(id)}>{label}</button>
            ))}
          </div>
          {mode === 'rounds' && <Stepper value={rounds} min={1} max={10} onChange={setRounds} unit={multi ? 'rounds of each' : 'rounds'} />}
          {mode === 'amrap' && <Stepper value={minutes} min={5} max={90} onChange={setMinutes} unit="minutes" />}
        </fieldset>

        <fieldset className="field">
          <legend>Repeat</legend>
          <div className="chips">
            {[1, 2, 3, 4].map((n) => (
              <button key={n} type="button" className={`chip ${repeat === n ? 'is-on' : ''}`} onClick={() => setRepeat(n)}>
                {n === 1 ? 'Just once' : `${n} weeks`}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="field">
          <span>Note (optional)</span>
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. after work" maxLength={80} />
        </label>

        <button className="btn btn--primary btn--block" disabled={busy || !chosen.length} onClick={save}>
          {!chosen.length ? 'Pick a workout' : repeat > 1 ? `Schedule ${repeat} workouts` : 'Schedule workout'}
        </button>
      </div>
    </div>
  );
}
