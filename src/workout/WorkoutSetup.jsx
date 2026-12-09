import { useState } from 'react';
import { MUSCLE_GROUPS, workoutsFor, getWorkout, getGroup } from '../data/workouts';
import { getExercise } from '../data/exercises';
import { planInfo } from '../data/plan';
import Stepper from '../components/Stepper';

const MINUTE_CHOICES = [10, 15, 20, 25, 30, 45];

// Steps: muscle group → workout → rounds or AMRAP → how many → go.
export default function WorkoutSetup({ initial, settings, onCancel, onStart }) {
  const plan = planInfo(settings.planStart);
  const preset = initial?.workoutId ? getWorkout(initial.workoutId) : null;

  const [group, setGroup] = useState(preset?.group || initial?.group || null);
  const [workout, setWorkout] = useState(preset || null);
  const [mode, setMode] = useState(initial?.mode || null);
  const [rounds, setRounds] = useState(initial?.rounds || plan?.rounds || 2);
  const [minutes, setMinutes] = useState(initial?.minutes || 20);

  const step = !group ? 'group' : !workout ? 'workout' : !mode ? 'mode' : 'amount';

  function back() {
    if (step === 'group') onCancel();
    else if (step === 'workout') setGroup(null);
    else if (step === 'mode') setWorkout(null);
    else setMode(null);
  }

  function go() {
    onStart({
      workoutId: workout.id,
      workoutName: workout.name,
      group: workout.group,
      exercises: workout.exercises,
      mode,
      rounds: mode === 'rounds' ? rounds : null,
      minutes: mode === 'amrap' ? minutes : null,
    });
  }

  const g = group ? getGroup(group) : null;

  return (
    <div className="flow">
      <header className="flow-head">
        <button className="btn btn--icon" onClick={back} aria-label={step === 'group' ? 'Close' : 'Back'}>
          {step === 'group' ? '✕' : '←'}
        </button>
        <ol className="flow-progress" aria-label="Setup progress">
          {['group', 'workout', 'mode', 'amount'].map((s, i) => (
            <li key={s} className={['group', 'workout', 'mode', 'amount'].indexOf(step) >= i ? 'is-on' : ''} />
          ))}
        </ol>
      </header>

      {step === 'group' && (
        <section className="flow-body">
          <h1 className="display">What are we training today?</h1>
          <div className="group-grid">
            {MUSCLE_GROUPS.map((m) => (
              <button key={m.id} className={`group-tile c-${m.color}`} onClick={() => setGroup(m.id)}>
                <strong>{m.name}</strong>
                <span>{m.blurb}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {step === 'workout' && (
        <section className="flow-body">
          <p className={`kicker c-${g.color}`}>{g.name}</p>
          <h1 className="display">Pick a workout</h1>
          <div className="stack-sm">
            {workoutsFor(group).map((w) => (
              <button key={w.id} className="workout-card" onClick={() => setWorkout(w)}>
                <div className="row-between">
                  <strong className="h3">{w.name}</strong>
                  {w.fromPlan && <span className="badge">From your plan</span>}
                </div>
                <span className="muted tiny">
                  {w.exercises.map((id) => getExercise(id).name).join(', ')}
                </span>
                <span className="tiny count">{w.exercises.length} exercises per round</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {step === 'mode' && (
        <section className="flow-body">
          <p className={`kicker c-${getGroup(workout.group).color}`}>{workout.name}</p>
          <h1 className="display">How do you want to work?</h1>
          <div className="mode-grid">
            <button className="mode-card mode-card--rounds" onClick={() => setMode('rounds')}>
              <strong>Set rounds</strong>
              <span>Go through every exercise a set number of times.</span>
            </button>
            <button className="mode-card mode-card--amrap" onClick={() => setMode('amrap')}>
              <strong>AMRAP</strong>
              <span>As many rounds as possible before the clock runs out.</span>
            </button>
          </div>
        </section>
      )}

      {step === 'amount' && (
        <section className="flow-body">
          <p className={`kicker c-${getGroup(workout.group).color}`}>{workout.name}</p>
          {mode === 'rounds' ? (
            <>
              <h1 className="display">How many rounds?</h1>
              <Stepper value={rounds} min={1} max={10} onChange={setRounds} unit={rounds === 1 ? 'round' : 'rounds'} big />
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
