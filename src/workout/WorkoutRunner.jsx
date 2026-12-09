import { useEffect, useMemo, useRef, useState } from 'react';
import { getExercise } from '../data/exercises';
import { getGroup } from '../data/workouts';
import { WARMUPS } from '../data/routines';
import { dateKey, formatClock } from '../lib/dates';
import { cue, keepAwake, unlockAudio } from '../lib/feedback';
import useNow from '../lib/useNow';
import TimerRing from '../components/TimerRing';
import GuidedRoutine from './GuidedRoutine';
import WeightPicker from './WeightPicker';

const ACTIVE_KEY = 'hwt-active-workout';

export function loadActiveWorkout() {
  try {
    const v = JSON.parse(localStorage.getItem(ACTIVE_KEY));
    // Ignore anything older than 6 hours.
    if (v && Date.now() - v.savedAt < 6 * 3600 * 1000 && v.state.phase !== 'ready') return v;
  } catch { /* ignore */ }
  return null;
}
export function clearActiveWorkout() {
  try { localStorage.removeItem(ACTIVE_KEY); } catch { /* ignore */ }
}

const INITIAL = {
  phase: 'ready',        // ready | warmup | countdown | exercise | rest | timeup
  countdownEndsAt: null,
  startedAt: null,
  pausedAt: null,
  round: 1,
  index: 0,
  completedRounds: 0,
  restStartedAt: null,
  exTimerEndsAt: null,
  log: {},               // { exerciseId: [weight per round] }
};

export default function WorkoutRunner({ config, weights, settings, onFinish, onQuit }) {
  const { resumeState, ...cfg } = config;
  const exercises = useMemo(() => cfg.exercises.map(getExercise), [cfg.exercises]);
  const group = getGroup(cfg.group);
  const isAmrap = cfg.mode === 'amrap';
  const totalRounds = cfg.rounds || 0;
  const amrapSec = (cfg.minutes || 0) * 60;
  const restTarget = settings.restTarget || 60;

  const [s, setS] = useState(resumeState || INITIAL);
  const [draft, setDraft] = useState('');
  const [confirmEnd, setConfirmEnd] = useState(false);
  const beeped = useRef({});

  const ticking = ['countdown', 'exercise', 'rest'].includes(s.phase) && !s.pausedAt;
  const now = useNow(ticking);
  const clockNow = s.pausedAt || now;
  const elapsed = s.startedAt ? (clockNow - s.startedAt) / 1000 : 0;
  const amrapLeft = Math.max(0, amrapSec - elapsed);

  const ex = exercises[s.index];
  const lastInRound = s.index === exercises.length - 1;
  const lastRound = !isAmrap && s.round >= totalRounds;

  // Persist so a reload or a locked phone doesn't lose the workout.
  useEffect(() => {
    try {
      localStorage.setItem(ACTIVE_KEY, JSON.stringify({ config: cfg, state: s, savedAt: Date.now() }));
    } catch { /* ignore */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s]);

  useEffect(() => { keepAwake(true); return () => { keepAwake(false); }; }, []);

  // Fill the weight box with what she used earlier this workout, or last time.
  useEffect(() => {
    if (!ex) return;
    const thisSession = (s.log[ex.id] || []).filter((w) => w !== null && w !== undefined && w !== '');
    if (thisSession.length) setDraft(String(thisSession[thisSession.length - 1]));
    else if (weights[ex.id]?.last !== undefined) setDraft(String(weights[ex.id].last));
    else setDraft('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.index, s.round, ex?.id]);

  // Clock-driven events: countdown beeps, AMRAP end, rest target, exercise timers.
  useEffect(() => {
    if (!ticking) return;
    const once = (key, fn) => { if (!beeped.current[key]) { beeped.current[key] = true; fn(); } };

    if (s.phase === 'countdown') {
      const left = Math.ceil((s.countdownEndsAt - now) / 1000);
      if (left > 0) once(`cd${left}`, cue.tick);
      else {
        cue.go();
        setS((p) => ({ ...p, phase: 'exercise', startedAt: p.startedAt || Date.now(), countdownEndsAt: null }));
      }
      return;
    }
    if (isAmrap) {
      const left = Math.ceil(amrapLeft);
      if (left <= 3 && left > 0) once(`am${left}`, cue.tick);
      if (amrapLeft <= 0) {
        cue.timeUp();
        setS((p) => ({ ...p, phase: 'timeup', pausedAt: null, finalElapsed: amrapSec }));
        return;
      }
    }
    if (s.phase === 'rest' && s.restStartedAt && (now - s.restStartedAt) / 1000 >= restTarget) {
      once(`rest${s.round}`, cue.done);
    }
    if (s.phase === 'exercise' && s.exTimerEndsAt) {
      const left = Math.ceil((s.exTimerEndsAt - now) / 1000);
      if (left <= 3 && left > 0) once(`ex${s.round}-${s.index}-${left}`, cue.tick);
      if (left <= 0) once(`ex${s.round}-${s.index}-done`, cue.done);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now]);

  // ---------------------------------------------------------------- actions
  function begin() {
    unlockAudio();
    beeped.current = {};
    setS((p) => ({ ...p, phase: 'countdown', countdownEndsAt: Date.now() + 5000 }));
  }

  function recordWeight(state) {
    if (!ex?.weighted) return state.log;
    const val = draft === '' ? null : Number(draft);
    const arr = [...(state.log[ex.id] || [])];
    arr[state.round - 1] = Number.isNaN(val) ? null : val;
    return { ...state.log, [ex.id]: arr };
  }

  function next() {
    setS((p) => {
      const log = recordWeight(p);
      if (!lastInRound) return { ...p, log, index: p.index + 1, exTimerEndsAt: null };
      if (lastRound) return { ...p, log, completedRounds: p.round, phase: 'finishing' };
      return { ...p, log, completedRounds: p.round, phase: 'rest', restStartedAt: Date.now(), exTimerEndsAt: null };
    });
  }

  function prev() {
    setS((p) => ({ ...p, log: recordWeight(p), index: Math.max(0, p.index - 1), exTimerEndsAt: null }));
  }

  function nextRound() {
    unlockAudio();
    setS((p) => ({ ...p, phase: 'exercise', round: p.round + 1, index: 0, restStartedAt: null }));
  }

  function togglePause() {
    setS((p) => {
      if (!p.pausedAt) return { ...p, pausedAt: Date.now() };
      const d = Date.now() - p.pausedAt;
      return {
        ...p,
        pausedAt: null,
        startedAt: p.startedAt ? p.startedAt + d : p.startedAt,
        restStartedAt: p.restStartedAt ? p.restStartedAt + d : p.restStartedAt,
        exTimerEndsAt: p.exTimerEndsAt ? p.exTimerEndsAt + d : p.exTimerEndsAt,
      };
    });
  }

  function startExTimer() {
    unlockAudio();
    setS((p) => ({ ...p, exTimerEndsAt: Date.now() + (ex.seconds || 30) * 1000 }));
  }

  function buildResult(state, durationSec) {
    const partial = state.phase === 'exercise' || state.phase === 'timeup' ? state.index : 0;
    return {
      date: dateKey(),
      finishedAt: new Date().toISOString(),
      workoutId: cfg.workoutId,
      workoutName: cfg.workoutName,
      group: cfg.group,
      mode: cfg.mode,
      roundsPlanned: cfg.rounds || null,
      minutes: cfg.minutes || null,
      roundsCompleted: state.completedRounds,
      extraExercises: state.phase === 'finishing' ? 0 : partial,
      durationSec: Math.round(durationSec),
      exercises: exercises.map((e) => ({
        id: e.id,
        name: e.name,
        weights: (state.log[e.id] || []).map((w) => (w === undefined ? null : w)),
      })),
      scheduledId: cfg.scheduledId || null,
    };
  }

  // Finish as soon as the last exercise of the last round is done.
  useEffect(() => {
    if (s.phase === 'finishing') onFinish(buildResult(s, elapsed));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.phase]);

  function finishNow() {
    const log = s.phase === 'exercise' ? recordWeight(s) : s.log;
    const dur = isAmrap ? Math.min(elapsed, amrapSec) : elapsed;
    onFinish(buildResult({ ...s, log }, s.phase === 'timeup' ? amrapSec : dur));
  }

  // ---------------------------------------------------------------- views
  if (s.phase === 'ready') {
    return (
      <div className="run run--ready">
        <header className="run-top">
          <button className="btn btn--icon" onClick={onQuit} aria-label="Close">✕</button>
          <span className="run-top-title">{group.name}</span>
          <span />
        </header>
        <div className="ready-body">
          <h1 className="display huge">{cfg.workoutName}</h1>
          <p className="ready-meta">
            {isAmrap ? `AMRAP, ${cfg.minutes} minutes on the clock` : `${totalRounds} ${totalRounds === 1 ? 'round' : 'rounds'}`}
          </p>
          <ol className="ready-list">
            {exercises.map((e) => (
              <li key={e.id}>
                <span>{e.name}</span>
                <span className="muted">
                  {e.reps}
                  {weights[e.id]?.last !== undefined && `, last ${weights[e.id].last ? `${weights[e.id].last} lb` : 'bodyweight'}`}
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div className="run-foot run-foot--two">
          <button className="btn btn--soft btn--xl" onClick={() => { unlockAudio(); setS((p) => ({ ...p, phase: 'warmup' })); }}>
            Warm up
          </button>
          <button className="btn btn--primary btn--xl" onClick={begin}>Begin workout</button>
        </div>
      </div>
    );
  }

  if (s.phase === 'warmup') {
    return (
      <GuidedRoutine
        title="Warm-up"
        steps={WARMUPS[cfg.group] || WARMUPS.full}
        doneLabel="Begin workout"
        exitLabel="Skip warm-up"
        onDone={begin}
        onExit={() => setS((p) => ({ ...p, phase: 'ready' }))}
      />
    );
  }

  if (s.phase === 'countdown') {
    const left = Math.max(0, Math.ceil((s.countdownEndsAt - now) / 1000));
    return (
      <div className="run run--countdown">
        <div className="run-center">
          <p className="kicker c-sun">Get ready</p>
          <div className="countdown-num" key={left} aria-live="assertive">{left || 'Go!'}</div>
          <p className="muted">First up: {exercises[0].name}</p>
        </div>
      </div>
    );
  }

  const topBar = (
    <header className="run-top">
      <button className="btn btn--icon" onClick={() => setConfirmEnd(true)} aria-label="End workout">✕</button>
      <div className="run-clock" aria-label="Total workout time">
        <span className="tiny">Total</span>
        <strong>{formatClock(Math.min(elapsed, isAmrap ? amrapSec : Infinity))}</strong>
      </div>
      {s.phase !== 'timeup' ? (
        <button className="btn btn--icon" onClick={togglePause} aria-label={s.pausedAt ? 'Resume' : 'Pause'}>
          {s.pausedAt ? '▶' : '❚❚'}
        </button>
      ) : <span />}
    </header>
  );

  const amrapRing = (size) => (
    <TimerRing
      pct={amrapLeft / amrapSec}
      size={size}
      stroke={size > 150 ? 14 : 10}
      tone={amrapLeft <= 60 ? 'coral' : 'grad'}
      label={`${formatClock(amrapLeft)} left`}
    >
      <span className={size > 150 ? 'ring-big' : 'ring-mid'}>{formatClock(amrapLeft)}</span>
      <span className="ring-small">left</span>
    </TimerRing>
  );

  const endDialog = confirmEnd && (
    <div className="sheet-backdrop">
      <div className="sheet sheet--center" role="dialog" aria-labelledby="end-title">
        <h2 id="end-title" className="sheet-title">End this workout?</h2>
        <p className="muted">Save it to count what you've done so far, or discard it.</p>
        <div className="stack">
          <button className="btn btn--primary" onClick={() => { setConfirmEnd(false); finishNow(); }}>Save and finish</button>
          <button className="btn btn--soft" onClick={() => setConfirmEnd(false)}>Keep going</button>
          <button className="btn btn--danger" onClick={onQuit}>Discard workout</button>
        </div>
      </div>
    </div>
  );

  const pausedOverlay = s.pausedAt && (
    <button className="paused-overlay" onClick={togglePause}>
      <span className="display huge">Paused</span>
      <span className="muted">Tap to resume</span>
    </button>
  );

  if (s.phase === 'timeup') {
    return (
      <div className="run run--timeup">
        {topBar}
        <div className="run-center">
          <p className="kicker c-coral">Time!</p>
          <h1 className="display huge">That's a wrap</h1>
          <p className="big-stat">
            {s.completedRounds} {s.completedRounds === 1 ? 'round' : 'rounds'}
            {s.index > 0 && ` + ${s.index} ${s.index === 1 ? 'exercise' : 'exercises'}`}
          </p>
          <p className="muted">in {cfg.minutes} minutes</p>
        </div>
        <div className="run-foot">
          <button className="btn btn--primary btn--block btn--xl" onClick={finishNow}>Finish workout</button>
        </div>
      </div>
    );
  }

  if (s.phase === 'rest') {
    const rest = (clockNow - s.restStartedAt) / 1000;
    const over = rest >= restTarget;
    return (
      <div className={`run run--rest ${over ? 'is-over' : ''}`}>
        {topBar}
        <div className="run-center">
          <p className="kicker c-aqua">
            Round {s.round}{isAmrap ? '' : ` of ${totalRounds}`} done
          </p>
          <h1 className="display huge">Rest</h1>
          <TimerRing pct={rest / restTarget} size={230} tone={over ? 'coral' : 'aqua'} label={`Resting ${formatClock(rest)}`}>
            <span className="ring-big">{formatClock(rest)}</span>
            <span className="ring-small">{over ? 'Ready when you are' : `aim for ${restTarget}s`}</span>
          </TimerRing>
          {isAmrap && <p className="amrap-inline">{formatClock(amrapLeft)} left on the clock</p>}
          <p className="muted">Round {s.round + 1} starts with {exercises[0].name}</p>
        </div>
        <div className="run-foot">
          <button className="btn btn--primary btn--block btn--xl" onClick={nextRound}>Next round</button>
        </div>
        {pausedOverlay}
        {endDialog}
      </div>
    );
  }

  // exercise phase
  const timerLeft = s.exTimerEndsAt ? Math.max(0, Math.ceil((s.exTimerEndsAt - clockNow) / 1000)) : null;
  const last = weights[ex.id];
  const nextEx = exercises[s.index + 1];
  const primaryLabel = !lastInRound ? 'Next exercise' : lastRound ? 'Finish workout' : 'Rest';

  return (
    <div className={`run run--go c-${group.color}-bg`}>
      {topBar}

      <div className="run-status">
        {isAmrap ? (
          <div className="amrap-head">
            {amrapRing(118)}
            <div>
              <p className="round-label">Round {s.round}</p>
              <p className="tiny muted">{s.completedRounds} done so far</p>
            </div>
          </div>
        ) : (
          <p className="round-label">Round {s.round} <span className="muted">of {totalRounds}</span></p>
        )}
        <ol className="seg-progress" aria-label={`Exercise ${s.index + 1} of ${exercises.length}`}>
          {exercises.map((e, i) => <li key={e.id} className={i < s.index ? 'is-done' : i === s.index ? 'is-now' : ''} />)}
        </ol>
      </div>

      <div className="ex-card" key={`${s.round}-${s.index}`}>
        <p className="muted tiny">Exercise {s.index + 1} of {exercises.length}</p>
        <h1 className="ex-name">{ex.name}</h1>
        <p className="ex-reps">{/^\d[\d–-]*$/.test(ex.reps) ? `${ex.reps} reps` : ex.reps}</p>
        <p className="ex-tip">{ex.tip}</p>

        {ex.seconds && (
          <div className="ex-timer">
            {timerLeft === null ? (
              <button className="btn btn--soft" onClick={startExTimer}>Start {formatClock(ex.seconds)} timer</button>
            ) : (
              <div className="ex-timer-run">
                <TimerRing pct={1 - timerLeft / ex.seconds} size={96} stroke={9} tone="sun">
                  <span className="ring-mid">{timerLeft > 0 ? timerLeft : '✓'}</span>
                </TimerRing>
                <button className="link" onClick={startExTimer}>Restart timer</button>
              </div>
            )}
          </div>
        )}

        {ex.weighted && (
          <WeightPicker
            value={draft}
            onChange={setDraft}
            last={last}
            earlier={(s.log[ex.id] || []).slice(0, s.round - 1)}
            suggest={ex.suggest}
            optional={ex.optional}
          />
        )}
      </div>

      <div className="run-foot run-foot--next">
        <button className="btn btn--ghost" onClick={prev} disabled={s.index === 0} aria-label="Previous exercise">←</button>
        <button className={`btn btn--xl ${lastInRound ? (lastRound ? 'btn--finish' : 'btn--rest') : 'btn--primary'}`} onClick={next}>
          {primaryLabel}
        </button>
      </div>
      {nextEx && <p className="up-next">Up next: {nextEx.name}</p>}
      {pausedOverlay}
      {endDialog}
    </div>
  );
}
