import { useState } from 'react';
import { MUSCLE_GROUPS, workoutsFor } from '../data/workouts';
import { planInfo } from '../data/plan';
import { addDays, dateKey } from '../lib/dates';
import Stepper from './Stepper';

export default function ScheduleSheet({ date, settings, onClose, onSave }) {
  const plan = planInfo(settings.planStart);
  const [day, setDay] = useState(date);
  const [group, setGroup] = useState('lower');
  const [workoutId, setWorkoutId] = useState(workoutsFor('lower')[0].id);
  const [mode, setMode] = useState('later');
  const [rounds, setRounds] = useState(plan?.rounds || 2);
  const [minutes, setMinutes] = useState(20);
  const [repeat, setRepeat] = useState(1);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  function pickGroup(id) {
    setGroup(id);
    setWorkoutId(workoutsFor(id)[0].id);
  }

  async function save() {
    setBusy(true);
    const items = Array.from({ length: repeat }, (_, i) => ({
      date: dateKey(addDays(day, i * 7)),
      group,
      workoutId,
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
          <legend>Muscle group</legend>
          <div className="chips">
            {MUSCLE_GROUPS.map((g) => (
              <button key={g.id} type="button" className={`chip c-${g.color} ${group === g.id ? 'is-on' : ''}`} onClick={() => pickGroup(g.id)}>
                {g.name}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="field">
          <legend>Workout</legend>
          <div className="radio-list">
            {workoutsFor(group).map((w) => (
              <label key={w.id} className={`radio ${workoutId === w.id ? 'is-on' : ''}`}>
                <input type="radio" name="workout" checked={workoutId === w.id} onChange={() => setWorkoutId(w.id)} />
                <span>{w.name}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="field">
          <legend>Type</legend>
          <div className="seg">
            {[['later', 'Decide later'], ['rounds', 'Set rounds'], ['amrap', 'AMRAP']].map(([id, label]) => (
              <button key={id} type="button" className={mode === id ? 'is-on' : ''} onClick={() => setMode(id)}>{label}</button>
            ))}
          </div>
          {mode === 'rounds' && <Stepper value={rounds} min={1} max={10} onChange={setRounds} unit="rounds" />}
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

        <button className="btn btn--primary btn--block" disabled={busy} onClick={save}>
          {repeat > 1 ? `Schedule ${repeat} workouts` : 'Schedule workout'}
        </button>
      </div>
    </div>
  );
}
