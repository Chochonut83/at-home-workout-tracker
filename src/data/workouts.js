// Muscle groups she can choose from, and the pre-built workouts in each.
// Workouts marked fromPlan come straight from the original 4-week PDF
// (its Circuit A and Circuit B are combined into one round).

export const MUSCLE_GROUPS = [
  { id: 'lower', name: 'Lower body', blurb: 'Quads, hamstrings and glutes', color: 'coral' },
  { id: 'glutes', name: 'Glutes', blurb: 'Booty-focused burners', color: 'pink' },
  { id: 'upper', name: 'Upper body', blurb: 'Arms, shoulders, back and chest', color: 'aqua' },
  { id: 'core', name: 'Core & abs', blurb: 'Abs, obliques and stability', color: 'violet' },
  { id: 'full', name: 'Full body', blurb: 'A bit of everything', color: 'sun' },
];

export const WORKOUTS = [
  // ---------- Lower body ----------
  {
    id: 'plan-day1', group: 'lower', fromPlan: true,
    name: 'Plan Day 1: Lower body & glutes',
    exercises: ['sumo-squat', 'db-rdl', 'reverse-lunge', 'db-hip-thrust', 'band-lateral-walk', 'glute-kickback'],
  },
  {
    id: 'lower-kettlebell', group: 'lower',
    name: 'Kettlebell legs',
    exercises: ['goblet-squat', 'kb-deadlift', 'lateral-lunge', 'kb-swing', 'calf-raise'],
  },
  {
    id: 'lower-step', group: 'lower',
    name: 'Step & lunge',
    exercises: ['step-up', 'split-squat', 'single-leg-rdl', 'curtsy-lunge', 'wall-sit'],
  },
  {
    id: 'lower-strength', group: 'lower',
    name: 'Strong legs',
    exercises: ['goblet-squat-pulse', 'db-rdl', 'reverse-lunge', 'kb-sumo-deadlift', 'glute-bridge'],
  },

  // ---------- Glutes ----------
  {
    id: 'glute-band', group: 'glutes',
    name: 'Band burnout',
    exercises: ['band-lateral-walk', 'band-clamshell', 'band-kickback', 'frog-pump', 'glute-bridge-march'],
  },
  {
    id: 'glute-heavy', group: 'glutes',
    name: 'Hip thrust day',
    exercises: ['db-hip-thrust', 'kb-sumo-deadlift', 'curtsy-lunge', 'single-leg-bridge', 'glute-kickback'],
  },
  {
    id: 'glute-mat', group: 'glutes',
    name: 'On the mat',
    exercises: ['glute-bridge', 'donkey-kick', 'fire-hydrant', 'single-leg-bridge', 'frog-pump'],
  },
  {
    id: 'glute-addon', group: 'glutes', fromPlan: true,
    name: 'Plan add-on: Glutes',
    exercises: ['glute-bridge', 'band-kickback', 'band-lateral-walk'],
  },

  // ---------- Upper body ----------
  {
    id: 'plan-day2-upper', group: 'upper', fromPlan: true,
    name: 'Plan Day 2: Upper body',
    exercises: ['bicep-curl', 'lateral-raise', 'single-arm-row', 'tricep-kickback'],
  },
  {
    id: 'upper-arms', group: 'upper',
    name: 'Arms & shoulders',
    exercises: ['shoulder-press', 'hammer-curl', 'overhead-tricep', 'front-raise', 'bench-dip'],
  },
  {
    id: 'upper-back-chest', group: 'upper',
    name: 'Back & chest',
    exercises: ['chest-press', 'bent-over-row', 'chest-fly', 'reverse-fly', 'push-up'],
  },
  {
    id: 'upper-posture', group: 'upper',
    name: 'Posture builder',
    exercises: ['band-pull-apart', 'single-arm-row', 'kb-halo', 'reverse-fly', 'lateral-raise'],
  },

  // ---------- Core ----------
  {
    id: 'plan-day2-core', group: 'core', fromPlan: true,
    name: 'Plan Day 2: Core circuit',
    exercises: ['reverse-crunch', 'dead-bug', 'heel-taps', 'forearm-plank'],
  },
  {
    id: 'plan-day3-core', group: 'core', fromPlan: true,
    name: 'Plan Day 3: Core & glutes',
    exercises: ['leg-raise', 'bicycle-crunch', 'glute-bridge-march', 'side-plank'],
  },
  {
    id: 'core-standing', group: 'core',
    name: 'Standing core',
    exercises: ['woodchop', 'pallof-press', 'suitcase-hold', 'kb-halo'],
  },
  {
    id: 'core-abs', group: 'core',
    name: 'Ab sculpt',
    exercises: ['db-crunch', 'russian-twist', 'bird-dog', 'plank-shoulder-tap', 'reverse-crunch'],
  },

  // ---------- Full body ----------
  {
    id: 'plan-day3-full', group: 'full', fromPlan: true,
    name: 'Plan Day 3: Full body',
    exercises: ['squat-to-press', 'step-up', 'kb-deadlift', 'chest-press'],
  },
  {
    id: 'full-combo', group: 'full',
    name: 'Combo moves',
    exercises: ['lunge-curl', 'rdl-row', 'step-up-press', 'kb-clean-press', 'mountain-climber'],
  },
  {
    id: 'full-cardio', group: 'full',
    name: 'Treadmill & bells',
    exercises: ['treadmill-brisk', 'goblet-squat', 'bent-over-row', 'treadmill-incline', 'kb-swing', 'forearm-plank'],
  },
  {
    id: 'full-total', group: 'full',
    name: 'Total body sweat',
    exercises: ['kb-swing', 'push-up', 'reverse-lunge', 'single-arm-row', 'dead-bug'],
  },
];

export function getWorkout(id) {
  return WORKOUTS.find((w) => w.id === id);
}

export function workoutsFor(groupId) {
  return WORKOUTS.filter((w) => w.group === groupId);
}

export function getGroup(id) {
  return MUSCLE_GROUPS.find((g) => g.id === id) || MUSCLE_GROUPS[0];
}

// ---------- custom workouts (built in the app, saved per person) ----------

export function allWorkouts(custom = []) {
  return [...custom.map((c) => ({ ...c, custom: true })), ...WORKOUTS];
}

export function findWorkout(id, custom = []) {
  return custom.find((c) => c.id === id)
    ? { ...custom.find((c) => c.id === id), custom: true }
    : getWorkout(id);
}

// Name shown for a scheduled item (one workout or a combo).
export function scheduledName(item, custom = []) {
  const ids = item.workoutIds || (item.workoutId ? [item.workoutId] : []);
  const names = ids.map((id, i) => findWorkout(id, custom)?.name || item.workoutNames?.[i]).filter(Boolean);
  return names.length ? names.join(' + ') : getGroup(item.group).name;
}
