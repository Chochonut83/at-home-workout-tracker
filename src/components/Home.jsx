import { addDays, dateKey, startOfWeek, WEEKDAYS, prettyDate, isSameWeek } from '../lib/dates';
import { planInfo, WEEKLY_GOAL } from '../data/plan';
import { getGroup, scheduledName } from '../data/workouts';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function Home({ user, data, weekCount, onStart, onStartScheduled, onSchedule, onStartPlan, onOpenCalendar }) {
  const today = dateKey();
  const first = (user.displayName || '').split(' ')[0];
  const plan = planInfo(data.settings.planStart);
  const monday = startOfWeek();
  const doneDays = new Set(data.sessions.filter((s) => isSameWeek(s.date)).map((s) => s.date));
  const plannedDays = new Set(data.scheduled.filter((s) => !s.doneSessionId).map((s) => s.date));

  const todays = data.scheduled.filter((s) => s.date === today && !s.doneSessionId);
  const upcoming = data.scheduled
    .filter((s) => s.date > today && !s.doneSessionId)
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .slice(0, 3);

  const goal = WEEKLY_GOAL;
  const pct = Math.min(1, weekCount / goal);

  return (
    <div className="home">
      <header className="home-head">
        <p className="muted">{greeting()}{first ? `, ${first}` : ''}</p>
        <h1 className="display">Ready to sweat?</h1>
      </header>

      <section className="week-card" aria-label="This week">
        <div className="week-ring">
          <Ring pct={pct} />
          <div className="week-ring-num">
            <strong>{weekCount}</strong>
            <span>of {goal}</span>
          </div>
        </div>
        <div className="week-body">
          <h2 className="h3">
            {weekCount === 0 && 'No workouts yet this week'}
            {weekCount > 0 && weekCount < goal && `${goal - weekCount} more to hit your goal`}
            {weekCount >= goal && 'Weekly goal smashed!'}
          </h2>
          <ol className="week-strip">
            {WEEKDAYS.map((d, i) => {
              const key = dateKey(addDays(monday, i));
              const cls = doneDays.has(key) ? 'is-done' : plannedDays.has(key) ? 'is-planned' : '';
              return (
                <li key={d} className={`${cls} ${key === today ? 'is-today' : ''}`}>
                  <span className="dot" aria-hidden="true" />
                  <span className="lbl">{d[0]}</span>
                  <span className="sr-only">{d}{doneDays.has(key) ? ': worked out' : ''}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <button className="btn btn--hero" onClick={onStart}>
        <span>Start a workout</span>
        <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
      </button>

      {todays.length > 0 && (
        <section className="stack-sm">
          <h2 className="h3">On today's schedule</h2>
          {todays.map((s) => <ScheduledRow key={s.id} item={s} customWorkouts={data.customWorkouts} onStart={() => onStartScheduled(s)} highlight />)}
        </section>
      )}

      <section className={`plan-card ${plan ? '' : 'plan-card--empty'}`}>
        {plan ? (
          <>
            <p className="plan-week">Week {plan.week} of 4{plan.beyond ? ' (and beyond)' : ''}</p>
            <h2 className="h3">{plan.focus}</h2>
            <p className="muted">{plan.tip}</p>
            <p className="tiny muted">Suggested: {plan.rounds} rounds per workout</p>
          </>
        ) : (
          <>
            <h2 className="h3">Follow the 4-week plan</h2>
            <p className="muted">Start week 1 today and the app will suggest rounds and tips for each week.</p>
            <button className="btn btn--soft" onClick={onStartPlan}>Start week 1 today</button>
          </>
        )}
      </section>

      <section className="stack-sm">
        <div className="row-between">
          <h2 className="h3">Coming up</h2>
          <button className="link" onClick={onSchedule}>Schedule a workout</button>
        </div>
        {upcoming.length === 0 ? (
          <button className="empty" onClick={onSchedule}>
            Nothing scheduled yet. Plan your next workout so it's waiting for you.
          </button>
        ) : (
          upcoming.map((s) => <ScheduledRow key={s.id} item={s} customWorkouts={data.customWorkouts} onStart={() => onStartScheduled(s)} />)
        )}
        {upcoming.length > 0 && <button className="link" onClick={onOpenCalendar}>See the calendar</button>}
      </section>
    </div>
  );
}

export function ScheduledRow({ item, onStart, highlight, onRemove, missed, customWorkouts = [] }) {
  const g = getGroup(item.group);
  return (
    <div className={`sched-row ${highlight ? 'is-highlight' : ''} ${missed ? 'is-missed' : ''}`}>
      <span className={`chip-dot c-${g.color}`} aria-hidden="true" />
      <div className="sched-body">
        <strong>{scheduledName(item, customWorkouts)}</strong>
        <span className="tiny muted">
          {prettyDate(item.date, { weekday: 'short', month: 'short', day: 'numeric' })}
          {item.mode === 'amrap' ? `, AMRAP ${item.minutes} min` : item.rounds ? `, ${item.rounds} rounds` : ''}
          {missed ? ', missed' : ''}
        </span>
        {item.note && <span className="tiny">{item.note}</span>}
      </div>
      <div className="sched-actions">
        {onRemove && <button className="btn btn--icon" onClick={onRemove} aria-label="Remove from schedule">✕</button>}
        {onStart && <button className="btn btn--small" onClick={onStart}>Start</button>}
      </div>
    </div>
  );
}

function Ring({ pct }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 80 80" className="ring-svg" aria-hidden="true">
      <defs>
        <linearGradient id="weekGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--coral)" />
          <stop offset="1" stopColor="var(--aqua)" />
        </linearGradient>
      </defs>
      <circle cx="40" cy="40" r={r} className="ring-track" />
      <circle
        cx="40" cy="40" r={r} className="ring-fill" stroke="url(#weekGrad)"
        strokeDasharray={c} strokeDashoffset={c * (1 - pct)}
        transform="rotate(-90 40 40)"
      />
    </svg>
  );
}
