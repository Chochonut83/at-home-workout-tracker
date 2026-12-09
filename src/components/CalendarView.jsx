import { useMemo, useState } from 'react';
import { dateKey, prettyDate, WEEKDAYS, formatDuration } from '../lib/dates';
import { getGroup } from '../data/workouts';
import { ScheduledRow } from './Home';
import { fmtNum, toUnit, unitOf } from '../lib/units';

export default function CalendarView({ data, customWorkouts = [], onSchedule, onStartScheduled, onDeleteScheduled, onDeleteSession }) {
  const today = dateKey();
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [selected, setSelected] = useState(today);

  const byDay = useMemo(() => {
    const map = {};
    data.sessions.forEach((s) => { (map[s.date] ||= { done: [], planned: [] }).done.push(s); });
    data.scheduled.forEach((s) => {
      if (!s.doneSessionId) (map[s.date] ||= { done: [], planned: [] }).planned.push(s);
    });
    return map;
  }, [data.sessions, data.scheduled]);

  const cells = useMemo(() => {
    const first = new Date(month);
    const lead = (first.getDay() + 6) % 7; // Monday first
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const out = [];
    for (let i = 0; i < lead; i++) out.push(null);
    for (let d = 1; d <= days; d++) out.push(dateKey(new Date(month.getFullYear(), month.getMonth(), d)));
    return out;
  }, [month]);

  const monthCount = data.sessions.filter((s) => s.date.startsWith(dateKey(month).slice(0, 7))).length;
  const shift = (n) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1));
  const day = byDay[selected] || { done: [], planned: [] };

  return (
    <div className="calendar">
      <header className="cal-head">
        <button className="btn btn--icon" onClick={() => shift(-1)} aria-label="Previous month">‹</button>
        <div className="center">
          <h1 className="display">{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h1>
          <p className="tiny muted">{monthCount} {monthCount === 1 ? 'workout' : 'workouts'} this month</p>
        </div>
        <button className="btn btn--icon" onClick={() => shift(1)} aria-label="Next month">›</button>
      </header>

      <div className="cal-grid" role="grid">
        {WEEKDAYS.map((d) => <div key={d} className="cal-dow" role="columnheader">{d[0]}</div>)}
        {cells.map((key, i) => {
          if (!key) return <div key={`e${i}`} />;
          const info = byDay[key];
          const done = info?.done.length || 0;
          const planned = info?.planned.length || 0;
          const missed = planned && key < today;
          return (
            <button
              key={key}
              role="gridcell"
              className={[
                'cal-day',
                key === today && 'is-today',
                key === selected && 'is-selected',
                done && 'has-done',
                planned && !missed && 'has-planned',
                missed && 'has-missed',
              ].filter(Boolean).join(' ')}
              onClick={() => setSelected(key)}
              aria-label={`${prettyDate(key)}${done ? `, ${done} workout${done > 1 ? 's' : ''} done` : ''}${planned ? ', workout scheduled' : ''}`}
            >
              <span>{Number(key.slice(8))}</span>
              <i aria-hidden="true" />
            </button>
          );
        })}
      </div>

      <div className="cal-legend tiny muted">
        <span><i className="lg-done" /> Done</span>
        <span><i className="lg-planned" /> Scheduled</span>
        <span><i className="lg-missed" /> Missed</span>
      </div>

      <section className="day-panel">
        <div className="row-between">
          <h2 className="h3">{selected === today ? 'Today' : prettyDate(selected)}</h2>
          <button className="btn btn--small" onClick={() => onSchedule(selected >= today ? selected : today)}>
            Schedule
          </button>
        </div>

        {day.done.length === 0 && day.planned.length === 0 && (
          <p className="muted">{selected < today ? 'Rest day.' : 'Nothing planned. Tap Schedule to add a workout.'}</p>
        )}

        {day.done.map((s) => <SessionCard key={s.id} s={s} unit={unitOf(data.settings)} onDelete={() => onDeleteSession(s.id)} />)}

        {day.planned.map((s) => (
          <ScheduledRow
            key={s.id}
            item={s}
            customWorkouts={customWorkouts}
            missed={s.date < today}
            onStart={s.date <= today ? () => onStartScheduled(s) : undefined}
            onRemove={() => onDeleteScheduled(s.id)}
          />
        ))}
      </section>
    </div>
  );
}

function SessionCard({ s, onDelete, unit }) {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const g = getGroup(s.group);
  const result = s.mode === 'amrap'
    ? `AMRAP ${s.minutes} min: ${s.roundsCompleted} ${s.roundsCompleted === 1 ? 'round' : 'rounds'}${s.extraExercises ? ` + ${s.extraExercises}` : ''}`
    : `${s.roundsCompleted} of ${s.roundsPlanned} rounds`;
  const weighted = (s.exercises || []).filter((e) => e.weights?.some((w) => w !== null));

  return (
    <div className={`session-card c-${g.color}`}>
      <button className="session-main" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="check" aria-hidden="true">✓</span>
        <div>
          <strong>{s.workoutName}</strong>
          <span className="tiny muted">{result}, {formatDuration(s.durationSec)}</span>
        </div>
        <span className="chev" aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      {open && (
        <div className="session-detail">
          {weighted.length ? (
            <ul>
              {weighted.map((e) => (
                <li key={e.id}>
                  <span>{e.name}</span>
                  <span className="muted">{e.weights.map((w) => (w === null ? '–' : w === 0 ? 'BW' : fmtNum(toUnit(w, unit)))).join(' / ')} {unit}</span>
                </li>
              ))}
            </ul>
          ) : <p className="tiny muted">No weights logged.</p>}
          {confirm ? (
            <div className="row-between">
              <span className="tiny">Delete this workout?</span>
              <span>
                <button className="link" onClick={() => setConfirm(false)}>Keep</button>{' '}
                <button className="link link--danger" onClick={onDelete}>Delete</button>
              </span>
            </div>
          ) : (
            <button className="link link--danger tiny" onClick={() => setConfirm(true)}>Delete workout</button>
          )}
        </div>
      )}
    </div>
  );
}
