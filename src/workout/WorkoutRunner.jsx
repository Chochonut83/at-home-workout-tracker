import { useEffect, useMemo, useRef, useState } from 'react';
import { getExercise } from '../data/exercises';
import { getGroup } from '../data/workouts';
import { WARMUPS } from '../data/routines';
import { dateKey, formatClock } from '../lib/dates';
import { cue, keepAwake, unlockAudio } from '../lib/feedback';
import useNow from '../lib/useNow';
import TimerRing from '../components/TimerRing';
import ExerciseFigure from '../components/ExerciseFigure';
import GuidedRoutine from './GuidedRoutine';
import WeightPicker from './WeightPicker';
import HowToSheet from './HowToSheet';
import RepTarget from './RepTarget';
import { LETTERS } from './WorkoutSetup';
import { fmtNum, fmtWeight, fromUnit, toUnit, unitOf } from '../lib/units';

const ACTIVE_KEY = 'hwt-active-workout-v2';

export function loadActiveWorkout() {
  try {
    const v = JSON.parse(localStorage.getItem(ACTIVE_KEY));
    // Ignore anything older than 6 hours.
    if (v && v.config?.blocks && Date.now() - v.savedAt < 6 * 3600 * 1000 && v.state.phase !== 'ready') return v;
  } catch { /* ignore */ }
  return null;
}
export function clearActiveWorkout() {
  try { localStorage.removeItem(ACTIVE_KEY); } catch { /* ignore */ }
}

const INITIAL = {
  phase: 'ready',        // ready | warmup | countdown | exercise | rest | timeup | finishing
  countdownEndsAt: null,
  startedAt: null,
  pausedAt: null,
  seg: 0,                // which workout (rounds mode); always 0 in AMRAP
  round: 1,
  index: 0,
  done: [],              // full rounds finished, per segment
  switching: false,      // resting before the next workout starts
  restStartedAt: null,
  exTimerEndsAt: null,
  log: {},               // { "<block>:<exerciseId>": [weight per round] }
};

export default function WorkoutRunner({ config, weights, settings, onFinish, onQuit }) {
  const { resumeState, ...cfg } = config;
  const isAmrap = cfg.mode === 'amrap';
  const multi = cfg.blocks.length > 1;
  const totalRounds = cfg.rounds || 0;
  const amrapSec = (cfg.minutes || 0) * 60;
  const restTarget = settings.restTarget || 60;
  const unit = unitOf(settings);

  // Rounds mode: one segment per workout, each done `rounds` times.
  // AMRAP: a single segment that runs every picked workout back to back.
  const segments = useMemo(() => {
    const items = (b, bi) => b.exercises.map((id) => ({ ex: getExercise(id), block: bi }));
    if (isAmrap) return [{ items: cfg.blocks.flatMap(items) }];
    return cfg.blocks.map((b, bi) => ({ items: items(b, bi) }));
  }, [cfg.blocks, isAmrap]);

  const [s, setS] = useState(resumeState || INITIAL);
  const [draft, setDraft] = useState('');
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [howTo, setHowTo] = useState(null);
  const beeped = useRef({});

  const ticking = ['countdown', 'exercise', 'rest'].includes(s.phase) && !s.pausedAt;
  const now = useNow(ticking);
  const clockNow = s.pausedAt || now;
  const elapsed = s.startedAt ? (clockNow - s.startedAt) / 1000 : 0;
  const amrapLeft = Math.max(0, amrapSec - elapsed);

  const seg = segments[s.seg];
  const item = seg.items[s.index];
  const ex = item?.ex;
  const block = cfg.blocks[item?.block ?? 0];
  const logKey = item ? `${item.block}:${ex.id}` : '';
  const lastInRound = s.index === seg.items.length - 1;
  const lastRound = !isAmrap && s.round >= totalRounds;
  const lastSeg = s.seg === segments.length - 1;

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
    const thisSession = (s.log[logKey] || []).filter((w) => w !== null && w !== undefined && w !== '');
    if (thisSession.length) setDraft(fmtNum(toUnit(thisSession[thisSession.length - 1], unit)));
    else if (weights[ex.id]?.last !== undefined) setDraft(fmtNum(toUnit(weights[ex.id].last, unit)));
    else setDraft('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.index, s.round, s.seg, logKey]);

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
        setS((p) => ({ ...p, phase: 'timeup', pausedAt: null }));
        return;
      }
    }
    if (s.phase === 'rest' && s.restStartedAt && (now - s.restStartedAt) / 1000 >= restTarget) {
      once(`rest${s.seg}-${s.round}`, cue.done);
    }
    if (s.phase === 'exercise' && s.exTimerEndsAt) {
      const left = Math.ceil((s.exTimerEndsAt - now) / 1000);
      if (left <= 3 && left > 0) once(`ex${s.seg}-${s.round}-${s.index}-${left}`, cue.tick);
      if (left <= 0) once(`ex${s.seg}-${s.round}-${s.index}-done`, cue.done);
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
    const val = fromUnit(draft, unit);
    const arr = [...(state.log[logKey] || [])];
    arr[state.round - 1] = val;
    return { ...state.log, [logKey]: arr };
  }

  function markDone(p) {
    const done = [...p.done];
    done[p.seg] = p.round;
    return done;
  }

  function next() {
    setS((p) => {
      const log = recordWeight(p);
      if (!lastInRound) return { ...p, log, index: p.index + 1, exTimerEndsAt: null };
      const done = markDone(p);
      if (lastRound && lastSeg) return { ...p, log, done, phase: 'finishing' };
      return {
        ...p, log, done, phase: 'rest', restStartedAt: Date.now(), exTimerEndsAt: null,
        switching: lastRound && !lastSeg,
      };
    });
  }

  function prev() {
    setS((p) => ({ ...p, log: recordWeight(p), index: Math.max(0, p.index - 1), exTimerEndsAt: null }));
  }

  function nextRound() {
    unlockAudio();
    setS((p) => (p.switching
      ? { ...p, phase: 'exercise', seg: p.seg + 1, round: 1, index: 0, restStartedAt: null, switching: false }
      : { ...p, phase: 'exercise', round: p.round + 1, index: 0, restStartedAt: null }));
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
    const inProgress = state.phase === 'exercise' || state.phase === 'timeup';
    const roundsCompleted = state.done.reduce((n, r) => n + (r || 0), 0);
    return {
      date: dateKey(),
      finishedAt: new Date().toISOString(),
      workoutId: cfg.blocks[0].workoutId,
      workoutIds: cfg.blocks.map((b) => b.workoutId),
      workoutName: cfg.workoutName,
      group: cfg.group,
      mode: cfg.mode,
      roundsPlanned: isAmrap ? null : totalRounds * cfg.blocks.length,
      roundsEach: isAmrap ? null : totalRounds,
      minutes: cfg.minutes || null,
      roundsCompleted,
      extraExercises: inProgress ? state.index : 0,
      durationSec: Math.round(durationSec),
      exercises: cfg.blocks.flatMap((b, bi) => b.exercises.map((id) => {
        const e = getExercise(id);
        return {
          id,
          name: e.name,
          workout: b.name,
          weights: (state.log[`${bi}:${id}`] || []).map((w) => (w === undefined ? null : w)),
        };
      })),
      scheduledId: cfg.scheduledId || null,
    };
  }

  useEffect(() => {
    if (s.phase === 'finishing') onFinish(buildResult(s, elapsed));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.phase]);

  function finishNow() {
    const log = s.phase === 'exercise' ? recordWeight(s) : s.log;
    const dur = isAmrap ? Math.min(elapsed, amrapSec) : elapsed;
    onFinish(buildResult({ ...s, log }, s.phase === 'timeup' ? amrapSec : dur));
  }

  const letterChip = (bi) => {
    const b = cfg.blocks[bi];
    const g = getGroup(b.group);
    return (
      <span className="block-chip">
        <span className={`letter c-${g.color}`}>{LETTERS[bi]}</span>
        <span className={`c-${g.color}`}>{b.name}</span>
      </span>
    );
  };

  // ---------------------------------------------------------------- views
  if (s.phase === 'ready') {
    return (
      <div className="run run--ready">
        <header className="run-top">
          <button className="btn btn--icon" onClick={onQuit} aria-label="Close">✕</button>
          <span className="run-top-title">{multi ? `${cfg.blocks.length} workouts` : getGroup(cfg.group).name}</span>
          <span />
        </header>
        <div className="ready-body">
          <h1 className="display huge">{multi ? "Today's combo" : cfg.workoutName}</h1>
          <p className="ready-meta">
            {isAmrap
              ? `AMRAP, ${cfg.minutes} minutes on the clock`
              : `${totalRounds} ${totalRounds === 1 ? 'round' : 'rounds'}${multi ? ' of each workout' : ''}`}
          </p>
          {cfg.blocks.map((b, bi) => (
            <div key={b.workoutId + bi} className="ready-block">
              {multi && letterChip(bi)}
              <ol className="ready-list">
                {b.exercises.map((id) => {
                  const e = getExercise(id);
                  const w = weights[id]?.last;
                  return (
                    <li key={id}>
                      <span>{e.name}</span>
                      <span className="muted">
                        {e.reps}{w !== undefined && `, last ${w ? fmtWeight(w, unit) : 'bodyweight'}`}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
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
          <p className="muted">First up: {segments[0].items[0].ex.name}</p>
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
    const rounds = s.done[0] || 0;
    return (
      <div className="run run--timeup">
        {topBar}
        <div className="run-center">
          <p className="kicker c-coral">Time!</p>
          <h1 className="display huge">That's a wrap</h1>
          <p className="big-stat">
            {rounds} {rounds === 1 ? 'round' : 'rounds'}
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
    const nextSeg = s.switching ? segments[s.seg + 1] : seg;
    const firstNext = nextSeg.items[0];
    const nextBlock = cfg.blocks[firstNext.block];
    return (
      <div className={`run run--rest ${over ? 'is-over' : ''}`}>
        {topBar}
        <div className="run-center">
          <p className="kicker c-aqua">
            {s.switching
              ? `${cfg.blocks[s.seg].name} done!`
              : `Round ${s.round}${isAmrap ? '' : ` of ${totalRounds}`} done`}
          </p>
          <h1 className="display huge">Rest</h1>
          <TimerRing pct={rest / restTarget} size={210} tone={over ? 'coral' : 'aqua'} label={`Resting ${formatClock(rest)}`}>
            <span className="ring-big">{formatClock(rest)}</span>
            <span className="ring-small">{over ? 'Ready when you are' : `aim for ${restTarget}s`}</span>
          </TimerRing>
          {isAmrap && <p className="amrap-inline">{formatClock(amrapLeft)} left on the clock</p>}
          {s.switching ? (
            <div className="up-next-card">
              <p className="tiny muted">Up next</p>
              {letterChip(s.seg + 1)}
              <p><strong>{firstNext.ex.name}</strong> <span className="muted">{firstNext.ex.reps}</span></p>
            </div>
          ) : (
            <p className="muted">Round {s.round + 1} starts with {firstNext.ex.name}</p>
          )}
        </div>
        <div className="run-foot">
          <button className={`btn btn--block btn--xl ${s.switching ? 'btn--rest' : 'btn--primary'}`} onClick={nextRound}>
            {s.switching ? `Start ${nextBlock.name}` : 'Next round'}
          </button>
        </div>
        {pausedOverlay}
        {endDialog}
      </div>
    );
  }

  // exercise phase
  const timerLeft = s.exTimerEndsAt ? Math.max(0, Math.ceil((s.exTimerEndsAt - clockNow) / 1000)) : null;
  const last = weights[ex.id];
  const nextItem = seg.items[s.index + 1];
  const primaryLabel = !lastInRound
    ? 'Next exercise'
    : lastRound && lastSeg
      ? 'Finish workout'
      : lastRound
        ? `Finish ${block.name}`
        : 'Rest';
  const groupColor = getGroup(block.group).color;

  return (
    <div className={`run run--go c-${groupColor}-bg`}>
      {topBar}

      <div className="run-status">
        <div className="status-row">
          {isAmrap && (
            <TimerRing pct={amrapLeft / amrapSec} size={92} stroke={9} tone={amrapLeft <= 60 ? 'coral' : 'grad'} label={`${formatClock(amrapLeft)} left`}>
              <span className="ring-mid ring-mid--sm">{formatClock(amrapLeft)}</span>
              <span className="ring-small">left</span>
            </TimerRing>
          )}
          <div className="status-text">
            <p className="round-label">
              Round {s.round}{!isAmrap && <span className="muted"> of {totalRounds}</span>}
            </p>
            <p className="tiny muted">
              Exercise {s.index + 1} of {seg.items.length}
              {isAmrap && `, ${s.done[0] || 0} rounds done`}
            </p>
          </div>
        </div>
        <ol className="seg-progress" aria-label={`Exercise ${s.index + 1} of ${seg.items.length}`}>
          {seg.items.map((it, i) => (
            <li
              key={`${it.block}-${it.ex.id}-${i}`}
              className={`${i < s.index ? 'is-done' : i === s.index ? 'is-now' : ''} ${i > 0 && seg.items[i - 1].block !== it.block ? 'is-split' : ''}`}
            />
          ))}
        </ol>
        {multi && letterChip(item.block)}
      </div>

      <div className="ex-card" key={`${s.seg}-${s.round}-${s.index}`}>
        <h1 className="ex-name">{ex.name}</h1>
        <div className="ex-hero">
          <RepTarget reps={ex.reps} />
          <div className="ex-visual">
            <ExerciseFigure id={ex.id} size={124} label={`How to do ${ex.name}`} />
            <button className="btn btn--small" onClick={() => setHowTo(ex)}>How to do it</button>
          </div>
        </div>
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
            earlier={(s.log[logKey] || []).slice(0, s.round - 1)}
            suggest={ex.suggest}
            optional={ex.optional}
            unit={unit}
          />
        )}
      </div>

      <div className="run-foot run-foot--next">
        <button className="btn btn--ghost" onClick={prev} disabled={s.index === 0} aria-label="Previous exercise">←</button>
        <button className={`btn btn--xl ${lastInRound ? (lastRound && lastSeg ? 'btn--finish' : 'btn--rest') : 'btn--primary'}`} onClick={next}>
          {primaryLabel}
        </button>
      </div>
      {nextItem && <p className="up-next">Up next: {nextItem.ex.name}, {nextItem.ex.reps}</p>}
      {howTo && <HowToSheet exercise={howTo} onClose={() => setHowTo(null)} />}
      {pausedOverlay}
      {endDialog}
    </div>
  );
}
