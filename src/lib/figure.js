// Shared drawing logic for exercise figures (used by the React component
// and by the preview script). A pose is a set of joint positions in a
// 220 × 236 box (viewBox "-10 -44 220 236"); the floor is at y = 188.
//   h head · s shoulders · p hips
//   e1/w1 near elbow/wrist · e2/w2 far elbow/wrist
//   k1/f1 near knee/ankle · k2/f2 far knee/ankle
// Optional per-pose gear: kb [x,y] (kettlebell), db ['w1','w2'] (dumbbells
// at those joints), dbOn [x,y] (one dumbbell resting at a point).

export const VIEWBOX = '-10 -44 220 236';
export const FLOOR = 188;
const JOINTS = ['h', 's', 'p', 'e1', 'w1', 'e2', 'w2', 'k1', 'f1', 'k2', 'f2'];

const lerp = (a, b, t) => a + (b - a) * t;
const lerpPt = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

export function blend(a, b, t) {
  const out = {};
  JOINTS.forEach((j) => { out[j] = lerpPt(a[j], b[j], t); });
  if (a.kb && b.kb) out.kb = lerpPt(a.kb, b.kb, t);
  else if (a.kb || b.kb) out.kb = t < 0.5 ? a.kb : b.kb;
  out.db = t < 0.5 ? a.db : b.db;
  if (a.dbOn && b.dbOn) out.dbOn = lerpPt(a.dbOn, b.dbOn, t);
  return out;
}

// 0 → hold A, ease to B, hold B, ease back.
export function cycle(phase) {
  const ease = (x) => 0.5 - Math.cos(Math.PI * x) / 2;
  if (phase < 0.12) return 0;
  if (phase < 0.45) return ease((phase - 0.12) / 0.33);
  if (phase < 0.6) return 1;
  if (phase < 0.93) return 1 - ease((phase - 0.6) / 0.33);
  return 0;
}

const pt = (pose, ref) => (typeof ref === 'string' ? pose[ref] : ref);

// Returns a list of primitives: {t:'line'|'poly'|'circle'|'rect', ...}
export function draw(pose, fig) {
  const P = [];
  const props = fig.props || {};
  const limb = (pts, color, width, far) =>
    P.push({ t: 'poly', pts, stroke: color, width, opacity: far ? 0.45 : 1 });

  // scenery
  P.push({ t: 'line', a: [-6, FLOOR + 3], b: [206, FLOOR + 3], stroke: 'rgba(255,255,255,.16)', width: 3 });
  (props.rects || []).forEach((r) => P.push({ t: 'rect', ...r }));
  if (props.wall) P.push({ t: 'line', a: [props.wall, -10], b: [props.wall, FLOOR + 3], stroke: 'rgba(255,255,255,.22)', width: 4 });
  if (props.treadmill) {
    const tilt = props.treadmill === 'incline' ? 14 : 0;
    P.push({ t: 'poly', pts: [[16, FLOOR - 4 + tilt / 2], [184, FLOOR - 4 - tilt / 2]], stroke: 'rgba(255,255,255,.35)', width: 8, opacity: 1 });
    P.push({ t: 'poly', pts: [[176, FLOOR - 6 - tilt / 2], [168, 70], [150, 74]], stroke: 'rgba(255,255,255,.28)', width: 4, opacity: 1 });
  }

  const foot = (ankle, far) => {
    if (ankle[1] < FLOOR - 12 || fig.noFeet) return;
    const dir = fig.faceLeft ? -1 : 1;
    limb([ankle, [ankle[0] + 9 * dir, ankle[1] + 1]], 'var(--coral)', 7, far);
  };

  // far limbs first so they sit behind the body
  limb([pose.p, pose.k2, pose.f2], 'var(--coral)', 9, true);
  foot(pose.f2, true);
  limb([pose.s, pose.e2, pose.w2], '#f4f3ff', 7, true);

  // torso and head
  limb([pose.s, pose.p], '#f4f3ff', 10, false);
  P.push({ t: 'circle', c: pose.h, r: 11.5, fill: '#f4f3ff' });

  // near limbs
  limb([pose.p, pose.k1, pose.f1], 'var(--coral)', 9, false);
  foot(pose.f1, false);
  limb([pose.s, pose.e1, pose.w1], '#f4f3ff', 7, false);

  // gear
  if (props.band) {
    const [a, b] = props.band;
    P.push({ t: 'line', a: pt(pose, a), b: pt(pose, b), stroke: 'var(--aqua)', width: 3 });
  }
  (pose.db || []).forEach((ref) => {
    const [x, y] = pt(pose, ref);
    P.push({ t: 'rect', x: x - 9, y: y - 2.5, w: 18, h: 5, fill: '#cfd3ff', rx: 2 });
    P.push({ t: 'rect', x: x - 11, y: y - 6, w: 5, h: 12, fill: 'var(--aqua)', rx: 2 });
    P.push({ t: 'rect', x: x + 6, y: y - 6, w: 5, h: 12, fill: 'var(--aqua)', rx: 2 });
  });
  if (pose.dbOn) {
    const [x, y] = pose.dbOn;
    P.push({ t: 'rect', x: x - 9, y: y - 2.5, w: 18, h: 5, fill: '#cfd3ff', rx: 2 });
    P.push({ t: 'rect', x: x - 11, y: y - 6, w: 5, h: 12, fill: 'var(--aqua)', rx: 2 });
    P.push({ t: 'rect', x: x + 6, y: y - 6, w: 5, h: 12, fill: 'var(--aqua)', rx: 2 });
  }
  if (pose.kb) {
    const [x, y] = pose.kb;
    P.push({ t: 'handle', c: [x, y - 9] });
    P.push({ t: 'circle', c: [x, y], r: 9, fill: 'var(--aqua)' });
  }
  return P;
}
