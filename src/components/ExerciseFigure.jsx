import { useEffect, useRef, useState } from 'react';
import { FIGURES } from '../data/figures';
import { blend, cycle, draw, VIEWBOX } from '../lib/figure';

const PERIOD = 2600; // ms for one full rep (there and back)

function prefersReducedMotion() {
  try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
}

// Looping two-pose figure showing how an exercise moves.
export default function ExerciseFigure({ id, size = 150, label }) {
  const fig = FIGURES[id];
  const [t, setT] = useState(0);
  const raf = useRef(0);
  const still = useRef(prefersReducedMotion());

  useEffect(() => {
    if (!fig || still.current) return undefined;
    const start = performance.now();
    let last = 0;
    const tick = (now) => {
      // ~30 fps is plenty for a figure this simple
      if (now - last > 33) {
        last = now;
        setT(cycle(((now - start) % PERIOD) / PERIOD));
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [fig]);

  if (!fig) return null;

  const layers = still.current
    ? [{ prims: draw(fig.b, fig), ghost: true }, { prims: draw(fig.a, fig) }]
    : [{ prims: draw(blend(fig.a, fig.b, t), fig) }];

  return (
    <svg
      className="ex-figure"
      viewBox={VIEWBOX}
      width={size}
      height={size * (236 / 220)}
      role="img"
      aria-label={label || 'How the exercise moves'}
    >
      {layers.map((layer, li) => (
        <g key={li} opacity={layer.ghost ? 0.3 : 1}>
          {layer.prims.map((x, i) => <Prim key={i} x={x} />)}
        </g>
      ))}
    </svg>
  );
}

function Prim({ x }) {
  switch (x.t) {
    case 'line':
      return <line x1={x.a[0]} y1={x.a[1]} x2={x.b[0]} y2={x.b[1]} stroke={x.stroke} strokeWidth={x.width} strokeLinecap="round" />;
    case 'poly':
      return (
        <polyline
          points={x.pts.map((p) => p.join(',')).join(' ')}
          fill="none" stroke={x.stroke} strokeWidth={x.width}
          strokeLinecap="round" strokeLinejoin="round" opacity={x.opacity}
        />
      );
    case 'circle':
      return <circle cx={x.c[0]} cy={x.c[1]} r={x.r} fill={x.fill} />;
    case 'rect':
      return <rect x={x.x} y={x.y} width={x.w} height={x.h} rx={x.rx || 0} fill={x.fill} />;
    case 'handle':
      return (
        <path
          d={`M${x.c[0] - 6} ${x.c[1] + 4} Q${x.c[0]} ${x.c[1] - 8} ${x.c[0] + 6} ${x.c[1] + 4}`}
          fill="none" stroke="var(--aqua)" strokeWidth="3.5"
        />
      );
    default:
      return null;
  }
}
