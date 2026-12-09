import { useState } from 'react';
import { store } from '../lib/store';

const MESSAGES = {
  'auth/invalid-credential': 'That email and password don\'t match. Try again or reset your password.',
  'auth/wrong-password': 'That password is incorrect.',
  'auth/user-not-found': 'No account uses that email yet. Tap "Create an account".',
  'auth/email-already-in-use': 'An account already uses that email. Sign in instead.',
  'auth/weak-password': 'Use a password with at least 6 characters.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/popup-closed-by-user': 'Google sign-in was closed before it finished.',
  'auth/network-request-failed': 'No connection. Check your internet and try again.',
};

export default function AuthScreen() {
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(fn) {
    setError(''); setNote(''); setBusy(true);
    try { await fn(); } catch (e) {
      setError(MESSAGES[e.code] || e.message || 'Sign-in failed. Try again.');
    } finally { setBusy(false); }
  }

  function submit(e) {
    e.preventDefault();
    if (mode === 'signin') run(() => store.signInEmail(email.trim(), password));
    else run(() => store.signUpEmail(email.trim(), password, name.trim()));
  }

  function reset() {
    if (!email.trim()) { setError('Enter your email above first, then tap "Forgot password".'); return; }
    run(async () => {
      await store.resetPassword(email.trim());
      setNote('Password reset email sent. Check your inbox.');
    });
  }

  return (
    <div className="auth">
      <div className="auth-hero">
        <img className="auth-logo" src={`${import.meta.env.BASE_URL}icons/icon-512.png`} alt="At Home Workout Tracker" />
        <h1 className="auth-title">Let's get moving</h1>
        <p className="muted">Sign in to keep your workouts, weights and schedule in sync on every device.</p>
      </div>

      <div className="auth-card">
        <button className="btn btn--google" disabled={busy} onClick={() => run(() => store.signInGoogle())}>
          <GoogleMark /> Continue with Google
        </button>

        <div className="divider"><span>or use email</span></div>

        <form onSubmit={submit} className="stack">
          {mode === 'signup' && (
            <label className="field">
              <span>Your name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" />
            </label>
          )}
          <label className="field">
            <span>Email</span>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              type="password" required minLength={6} value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            />
          </label>
          {error && <p className="error" role="alert">{error}</p>}
          {note && <p className="note">{note}</p>}
          <button className="btn btn--primary" disabled={busy} type="submit">
            {mode === 'signin' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <div className="auth-links">
          {mode === 'signin' ? (
            <>
              <button className="link" onClick={() => setMode('signup')}>Create an account</button>
              <button className="link" onClick={reset}>Forgot password</button>
            </>
          ) : (
            <button className="link" onClick={() => setMode('signin')}>I already have an account</button>
          )}
        </div>
        {store.mode === 'preview' && (
          <p className="tiny muted center">Preview mode: any sign-in option works and data stays in this browser.</p>
        )}
      </div>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
