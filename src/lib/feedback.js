// Beeps (Web Audio) and vibration. Vibration works on Android;
// iPhones ignore it, so the beeps carry the cue there.

let ctx;
let enabled = { sound: true, vibrate: true };

export function setFeedbackPrefs(prefs) {
  enabled = { ...enabled, ...prefs };
}

// Must be called from a tap so iOS allows audio later on.
export function unlockAudio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
  } catch { /* no audio available */ }
}

function tone(freq, ms, when = 0, volume = 0.25) {
  if (!enabled.sound || !ctx) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + ms / 1000 + 0.05);
}

function buzz(pattern) {
  if (enabled.vibrate && navigator.vibrate) navigator.vibrate(pattern);
}

export const cue = {
  tick() { tone(660, 140); buzz(60); },
  go() { tone(990, 420, 0, 0.3); buzz([120, 60, 200]); },
  done() { tone(880, 160); tone(1175, 260, 0.18); buzz(120); },
  timeUp() {
    [0, 0.3, 0.6].forEach((w) => tone(1040, 220, w, 0.32));
    buzz([300, 120, 300, 120, 500]);
  },
  cheer() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 220, i * 0.12, 0.22)); buzz([80, 50, 80]); },
};

// Keep the screen awake during a workout (supported on most modern phones).
let lock = null;
export async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator) {
      lock = await navigator.wakeLock.request('screen');
    } else if (!on && lock) {
      await lock.release();
      lock = null;
    }
  } catch { /* not allowed right now */ }
}
