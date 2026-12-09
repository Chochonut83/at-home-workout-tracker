import { formatDuration } from '../lib/dates';
import { WEEKLY_GOAL } from '../data/plan';

const BITS = Array.from({ length: 28 }, (_, i) => i);

export default function GreatJob({ count, result, onCooldown, onClose }) {
  const roundsText = result.mode === 'amrap'
    ? `${result.roundsCompleted} ${result.roundsCompleted === 1 ? 'round' : 'rounds'}${result.extraExercises ? ` + ${result.extraExercises}` : ''} in ${result.minutes} min`
    : `${result.roundsCompleted} of ${result.roundsPlanned} rounds`;

  return (
    <div className="sheet-backdrop sheet-backdrop--party">
      <div className="confetti" aria-hidden="true">
        {BITS.map((i) => <i key={i} style={{ '--i': i }} />)}
      </div>
      <div className="sheet sheet--center greatjob" role="dialog" aria-labelledby="gj-title">
        <h2 id="gj-title" className="greatjob-title">Great Job!</h2>
        <p className="greatjob-line">
          You completed <strong>{count}</strong> {count === 1 ? 'workout' : 'workouts'} this week.
        </p>
        {count >= WEEKLY_GOAL && <p className="note">That's your weekly goal of {WEEKLY_GOAL}. Amazing!</p>}
        <div className="greatjob-stats">
          <div><strong>{formatDuration(result.durationSec)}</strong><span>total time</span></div>
          <div><strong>{roundsText}</strong><span>{result.workoutName}</span></div>
        </div>
        <div className="stack">
          <button className="btn btn--soft" onClick={onCooldown}>Cool-down stretches</button>
          <button className="btn btn--primary" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}
