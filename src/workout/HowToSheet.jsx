import { useEffect } from 'react';
import ExerciseFigure from '../components/ExerciseFigure';
import { HOWTO, youtubeLink } from '../data/howto';

export default function HowToSheet({ exercise, onClose }) {
  const info = HOWTO[exercise.id];

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="sheet-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet howto" role="dialog" aria-labelledby="howto-title">
        <div className="row-between">
          <h2 id="howto-title" className="sheet-title">{exercise.name}</h2>
          <button className="btn btn--icon" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="howto-figure">
          <ExerciseFigure id={exercise.id} size={200} label={`How to do ${exercise.name}`} />
        </div>
        {info ? (
          <>
            <div className="chips">
              {info.muscles.map((m) => <span key={m} className="tag">{m}</span>)}
            </div>
            <ol className="howto-steps">
              {info.steps.map((st) => <li key={st}>{st}</li>)}
            </ol>
            <div className="howto-watch">
              <strong>Watch out for</strong>
              <span>{info.watch}</span>
            </div>
          </>
        ) : (
          <p className="muted">{exercise.tip}</p>
        )}
        <div className="howto-actions">
          <a className="btn btn--soft" href={youtubeLink(exercise.name)} target="_blank" rel="noopener noreferrer">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
            Watch a video
          </a>
          <button className="btn btn--primary" onClick={onClose}>Got it</button>
        </div>
      </div>
    </div>
  );
}
