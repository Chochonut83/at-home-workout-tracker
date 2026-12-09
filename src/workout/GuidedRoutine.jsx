import { useEffect, useRef, useState } from 'react';
import TimerRing from '../components/TimerRing';
import useNow from '../lib/useNow';
import { cue, keepAwake } from '../lib/feedback';
import { formatClock } from '../lib/dates';

// Walks through timed stretches one at a time, moving on automatically.
export default function GuidedRoutine({ title, steps, doneLabel, onDone, onExit, exitLabel = 'Skip' }) {
  const [idx, setIdx] = useState(0);
  const [endsAt, setEndsAt] = useState(() => Date.now() + steps[0].seconds * 1000);
  const [pausedLeft, setPausedLeft] = useState(null);
  const [finished, setFinished] = useState(false);
  const now = useNow(!finished && pausedLeft === null);
  const lastBeep = useRef(null);

  useEffect(() => { keepAwake(true); return () => { keepAwake(false); }; }, []);

  const step = steps[idx];
  const left = pausedLeft !== null ? pausedLeft : Math.max(0, (endsAt - now) / 1000);
  const secs = Math.ceil(left);

  function goTo(i) {
    if (i >= steps.length) { setFinished(true); cue.done(); return; }
    if (i < 0) i = 0;
    setIdx(i);
    setPausedLeft(null);
    setEndsAt(Date.now() + steps[i].seconds * 1000);
    lastBeep.current = null;
  }

  useEffect(() => {
    if (finished || pausedLeft !== null) return;
    if (secs <= 3 && secs > 0 && lastBeep.current !== secs) { lastBeep.current = secs; cue.tick(); }
    if (left <= 0) { cue.done(); goTo(idx + 1); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now]);

  function togglePause() {
    if (pausedLeft !== null) { setEndsAt(Date.now() + pausedLeft * 1000); setPausedLeft(null); }
    else setPausedLeft(left);
  }

  if (finished) {
    return (
      <div className="run run--warm">
        <div className="run-center">
          <p className="kicker c-aqua">{title} complete</p>
          <h1 className="display huge">Nice and loose!</h1>
          <p className="muted">{steps.length} moves done.</p>
        </div>
        <div className="run-foot">
          <button className="btn btn--primary btn--block btn--xl" onClick={onDone}>{doneLabel}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="run run--warm">
      <header className="run-top">
        <button className="btn btn--icon" onClick={onExit} aria-label="Close">✕</button>
        <span className="run-top-title">{title}</span>
        <button className="link" onClick={() => setFinished(true)}>{exitLabel}</button>
      </header>

      <ol className="seg-progress" aria-label={`Step ${idx + 1} of ${steps.length}`}>
        {steps.map((s, i) => <li key={i} className={i < idx ? 'is-done' : i === idx ? 'is-now' : ''} />)}
      </ol>

      <div className="run-center">
        <p className="muted">Move {idx + 1} of {steps.length}</p>
        <h1 className="display huge">{step.name}</h1>
        <TimerRing pct={1 - left / step.seconds} size={210} tone="aqua" label={`${secs} seconds left`}>
          <span className="ring-big">{formatClock(secs)}</span>
          {pausedLeft !== null && <span className="ring-small">Paused</span>}
        </TimerRing>
        <p className="how">{step.how}</p>
        {steps[idx + 1] && <p className="tiny muted">Next: {steps[idx + 1].name}</p>}
      </div>

      <div className="run-foot run-foot--three">
        <button className="btn btn--ghost" onClick={() => goTo(idx - 1)} disabled={idx === 0}>Back</button>
        <button className="btn btn--soft" onClick={togglePause}>{pausedLeft !== null ? 'Resume' : 'Pause'}</button>
        <button className="btn btn--primary" onClick={() => goTo(idx + 1)}>Next</button>
      </div>
    </div>
  );
}
