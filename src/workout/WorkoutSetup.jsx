import { useState } from 'react';
import { MUSCLE_GROUPS, WORKOUTS, getWorkout, getGroup } from '../data/workouts';
import { getExercise } from '../data/exercises';
import { planInfo } from '../data/plan';
import Stepper from '../components/Stepper';

const MINUTE_CHOICES = [10, 15, 20, 25, 30, 45];
export const LETTERS = 'ABCDEF';

// Steps: muscle group → one or more workouts → rounds or AMRAP → how many → go.
export default function WorkoutSetup({ initial, settings, onCancel, onStart }) {
  const plan = planInfo(settings.planStart);
  const preset = initial?.workoutId ? getWorkout(initial.workoutId) : null;

  const [group, setGroup] = useState(preset?.group || initial?.group || null);
  const [filter, setFilter] = useState(preset?.group || initial?.group || 'all');
  const [picked, setPicked] = useState(preset ? [preset.id] : []);
  const [confirmed, setConfirmed] = useState(false);
  const [mode, setMode] = useState(initial?.mode || null);
  const [rounds, setRounds] = useState(initial?.rounds || plan?.rounds || 2);
  const [minutes, setMinutes] = useState(initial?.minutes || 20);

  const steps = ['group', 'workout', 'mode', 'amount'];
  const step = !group ? 'group' : !confirmed ? 'workout' : !mode ? 'mode' : 'amount';
  const workouts = picked.map(getWorkout);
  const multi = workouts.length > 1;
  const perRound = workouts.reduce((n, w) => n + w.exercises.length, 0);

  function back() {
    if (step === 'group') onCancel();
    else if (step === 'workout') { setGroup(null); setPicked([]); }
    else if (step === 'mode') setConfirmed(false);
    else setMode(null);
  }

  function chooseGroup(id) {
    setGroup(id);
    setFilter(id);
  }

  function toggle(id) {
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < LETTERS.length ? [...p, id] : p));
  }

  function go() {
    onStart({
      blocks: workouts.map((w) => ({ workoutId: w.id, name: w.name, group: w.group, exercises: w.exercises })),
      workoutId: workouts[0].id,
      workoutName: workouts.map((w) => w.name).join(' + '),
      group: workouts[0].group,
      mode,
      rounds: mode === 'rounds' ? rounds : null,
      minutes: mode === 'amrap' ? minutes : null,
    });
  }

  const list = filter === 'all' ? WORKOUTS : WORKOUTS.filter((w) => w.group === filter);
  const summary = workouts.length > 0 && (
    <div className="pick-summary" aria-live="polite">
      {workouts.map((w, i) => (
        <span key={w.id} className="pick-flow">
          {i > 0 && <span className="muted">then</span>}
          <span className={`letter c-${getGroup(w.group).color}`}>{LETTERS[i]}</span>
        </span>
      ))}
      <span className="pick-count">{perRound} exercises</span>
    </div>
  );

  return (
    <div className="flow">
      <header className="flow-head">
        <button className="btn btn--icon" onClick={back} aria-label={step === 'group' ? 'Close' : 'Back'}>
          {step === 'group' ? '✕' : '←'}
        </button>
        <ol className="flow-progress" aria-label="Setup progress">
          {steps.map((s, i) => <li key={s} className={steps.indexOf(step) >= i ? 'is-on' : ''} />)}
        </ol>
      </header>

      {step === 'group' && (
        <section className="flow-body">
          <h1 className="display">What are we training today?</h1>
          <div className="group-grid">
            {MUSCLE_GROUPS.map((m) => (
              <button key={m.id} className={`group-tile c-${m.color}`} onClick={() => chooseGroup(m.id)}>
                <strong>{m.name}</strong>
                <span>{m.blurb}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {step === 'workout' && (
        <section className="flow-body flow-body--pick">
          <div className="stack-sm">
            <h1 className="display">Pick your workouts</h1>
            <p className="muted">Tap one or more. They run in the order you tap them.</p>
          </div>
          <div className="chips chips--scroll" role="group" aria-label="Filter by muscle group">
            <button className={`chip ${filter === 'all' ? 'is-on' : ''}`} onClick={() => setFilter('all')}>All</button>
            {MUSCLE_GROUPS.map((m) => (
              <button key={m.id} className={`chip c-${m.color} ${filter === m.id ? 'is-on' : ''}`} onClick={() => setFilter(m.id)}>
                {m.name}
              </button>
            ))}
          </div>
          <div className="stack-sm">
            {list.map((w) => {
              const order = picked.indexOf(w.id);
              const g = getGroup(w.group);
              return (
                <button
                  key={w.id}
                  className={`workout-card pick-card c-${g.color} ${order >= 0 ? 'is-picked' : ''}`}
                  onClick={() => toggle(w.id)}
                  aria-pressed={order >= 0}
                >
                  <span className="pick-badge" aria-hidden="true">{order >= 0 ? LETTERS[order] : ''}</span>
                  <span className="pick-body">
                    <span className="pick-group">{g.name}{w.fromPlan ? ', from your plan' : ''}</span>
                    <strong className="h3">{w.name}</strong>
                    <span className="muted tiny">{w.exercises.map((id) => getExercise(id).name).join(', ')}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="pick-bar">
            {summary || <span className="muted tiny">Pick at least one workout.</span>}
            <button className="btn btn--primary btn--block" disabled={!picked.length} onClick={() => setConfirmed(true)}>
              Next
            </button>
          </div>
        </section>
      )}

      {step === 'mode' && (
        <section className="flow-body">
          {summary}
          <h1 className="display">How do you want to work?</h1>
          <div className="mode-grid">
            <button className="mode-card mode-card--rounds" onClick={() => setMode('rounds')}>
              <strong>Set rounds</strong>
              <span>
                {multi
                  ? `Do every round of ${workouts[0].name}, then every round of ${workouts[1].name}${workouts.length > 2 ? ', and so on' : ''}.`
                  : 'Go through every exercise a set number of times.'}
              </span>
            </button>
            <button className="mode-card mode-card--amrap" onClick={() => setMode('amrap')}>
              <strong>AMRAP</strong>
              <span>
                As many rounds as possible before the clock runs out.
                {multi && ' Each round runs through all your picked workouts.'}
              </span>
            </button>
          </div>
        </section>
      )}

      {step === 'amount' && (
        <section className="flow-body">
          {summary}
          {mode === 'rounds' ? (
            <>
              <h1 className="display">{multi ? 'How many rounds of each?' : 'How many rounds?'}</h1>
              <Stepper value={rounds} min={1} max={10} onChange={setRounds} unit={rounds === 1 ? 'round' : 'rounds'} big />
              {multi && <p className="center">{rounds} of {workouts[0].name}, then {rounds} of {workouts[1].name}{workouts.length > 2 ? ', and so on' : ''}.</p>}
              {plan && <p className="muted center">Week {plan.week} of the plan suggests {plan.rounds} rounds.</p>}
            </>
          ) : (
            <>
              <h1 className="display">How many minutes?</h1>
              <Stepper value={minutes} min={5} max={90} step={1} onChange={setMinutes} unit="minutes" big />
              <div className="chips center-row">
                {MINUTE_CHOICES.map((m) => (
                  <button key={m} className={`chip ${minutes === m ? 'is-on' : ''}`} onClick={() => setMinutes(m)}>
                    {m} min
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="flow-foot">
            <button className="btn btn--primary btn--block" onClick={go}>Let's go</button>
          </div>
        </section>
      )}
    </div>
  );
}
