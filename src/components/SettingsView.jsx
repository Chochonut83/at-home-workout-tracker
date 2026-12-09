import { store } from '../lib/store';
import { planInfo } from '../data/plan';
import { dateKey } from '../lib/dates';
import { cue, unlockAudio } from '../lib/feedback';

const REST_CHOICES = [30, 45, 60, 75, 90, 120];

export default function SettingsView({ user, settings, onSave, onSignOut }) {
  const plan = planInfo(settings.planStart);
  return (
    <div className="settings">
      <h1 className="display">Settings</h1>

      <section className="set-group">
        <h2 className="h3">4-week plan</h2>
        <label className="field">
          <span>Plan start date</span>
          <input
            type="date"
            value={settings.planStart || ''}
            onChange={(e) => onSave({ planStart: e.target.value || null })}
          />
        </label>
        <p className="tiny muted">
          {plan ? `You're in week ${plan.week}: ${plan.focus.toLowerCase()}.` : 'Set a start date to get weekly round suggestions.'}
        </p>
        <div className="row-end">
          {settings.planStart && <button className="link" onClick={() => onSave({ planStart: null })}>Stop following the plan</button>}
          <button className="link" onClick={() => onSave({ planStart: dateKey() })}>Restart from today</button>
        </div>
      </section>

      <section className="set-group">
        <h2 className="h3">Weight units</h2>
        <div className="seg seg--two" role="group" aria-label="Weight units">
          <button className={settings.unit !== 'kg' ? 'is-on' : ''} onClick={() => onSave({ unit: 'lb' })} aria-pressed={settings.unit !== 'kg'}>Pounds (lb)</button>
          <button className={settings.unit === 'kg' ? 'is-on' : ''} onClick={() => onSave({ unit: 'kg' })} aria-pressed={settings.unit === 'kg'}>Kilograms (kg)</button>
        </div>
        <p className="tiny muted">Switching converts every saved weight, so nothing is lost.</p>
      </section>

      <section className="set-group">
        <h2 className="h3">Rest between rounds</h2>
        <p className="tiny muted">The rest ring fills up and beeps when you hit this target.</p>
        <div className="chips">
          {REST_CHOICES.map((s) => (
            <button key={s} className={`chip ${(settings.restTarget || 60) === s ? 'is-on' : ''}`} onClick={() => onSave({ restTarget: s })}>
              {s < 60 ? `${s} sec` : `${s / 60} min`.replace('.5', '½').replace('1.25', '1¼')}
            </button>
          ))}
        </div>
      </section>

      <section className="set-group">
        <h2 className="h3">Sounds</h2>
        <Toggle label="Beeps" checked={settings.sound !== false} onChange={(v) => onSave({ sound: v })} />
        <Toggle label="Vibration (Android)" checked={settings.vibrate !== false} onChange={(v) => onSave({ vibrate: v })} />
        <button className="link" onClick={() => { unlockAudio(); cue.cheer(); }}>Test sound</button>
      </section>

      <section className="set-group">
        <h2 className="h3">Install on your phone</h2>
        <p className="tiny">
          <strong>iPhone:</strong> open this site in Safari, tap the Share button, then "Add to Home Screen".
        </p>
        <p className="tiny">
          <strong>Android:</strong> open it in Chrome, tap the ⋮ menu, then "Install app" or "Add to Home screen".
        </p>
      </section>

      <section className="set-group">
        <h2 className="h3">Account</h2>
        <p className="tiny muted">
          {store.mode === 'preview'
            ? 'Preview mode: data is stored in this browser only.'
            : `Signed in as ${user.email || user.displayName}`}
        </p>
        <button className="btn btn--ghost btn--block" onClick={onSignOut}>Sign out</button>
      </section>
    </div>
  );
}

function Toggle({ label, checked, onChange }) {
  return (
    <label className="toggle">
      <span>{label}</span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <i aria-hidden="true" />
    </label>
  );
}
