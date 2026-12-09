// Glowing progress ring, styled after the app icon.
let uid = 0;

export default function TimerRing({ pct = 0, size = 220, stroke = 14, tone = 'grad', children, label }) {
  const id = `rg${++uid}`;
  const r = (size - stroke) / 2 - 6;
  const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, pct));
  const colors = {
    grad: ['var(--coral)', 'var(--aqua)'],
    aqua: ['var(--aqua)', 'var(--violet)'],
    coral: ['var(--coral)', 'var(--pink)'],
    sun: ['var(--sun)', 'var(--coral)'],
  }[tone];
  return (
    <div className={`timer-ring tone-${tone}`} style={{ width: size, height: size }} role={label ? 'timer' : undefined} aria-label={label}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={colors[0]} />
            <stop offset="1" stopColor={colors[1]} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth={stroke} />
        <circle
          className="timer-ring-fill"
          opacity={p < 0.01 ? 0 : 1}
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={`url(#${id})`} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - p)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="timer-ring-center">{children}</div>
    </div>
  );
}
