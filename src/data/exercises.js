// Exercise library. Equipment she has: small dumbbells, kettlebells,
// a resistance band, a treadmill and a sturdy step/bench.
//
// weighted: true  -> the app asks for (and remembers) the weight used
// optional: true  -> weight is optional (bodyweight is fine)
// seconds         -> timed exercise; the app shows a hold/work timer
// suggest         -> starting weight suggestion shown the first time

export const EXERCISES = {
  // ---------- Lower body ----------
  'sumo-squat': {
    name: 'Sumo squat', reps: '12', weighted: true, suggest: '10–15 lb kettlebell or dumbbell',
    tip: 'Wide stance, toes turned out. Hold the weight between your legs and sit straight down.',
  },
  'db-rdl': {
    name: 'Dumbbell Romanian deadlift', reps: '12', weighted: true, suggest: '10–15 lb each hand',
    tip: 'Soft knees, push hips back, keep the weights close to your legs. Stop when you feel the hamstrings stretch.',
  },
  'reverse-lunge': {
    name: 'Reverse lunge', reps: '8–10 each leg', weighted: true, optional: true, suggest: 'Bodyweight or light dumbbells',
    tip: 'Step back, lower the back knee toward the floor, drive through the front heel to stand.',
  },
  'goblet-squat': {
    name: 'Goblet squat', reps: '10–12', weighted: true, suggest: '10–20 lb kettlebell',
    tip: 'Hold the bell at your chest, elbows down. Sit between your heels and keep your chest tall.',
  },
  'kb-deadlift': {
    name: 'Kettlebell deadlift', reps: '10–12', weighted: true, suggest: '15–25 lb kettlebell',
    tip: 'Keep the weight close and hinge at the hips. Squeeze your glutes to stand tall.',
  },
  'kb-sumo-deadlift': {
    name: 'Kettlebell sumo deadlift', reps: '12', weighted: true, suggest: '15–25 lb kettlebell',
    tip: 'Wide stance, bell between your feet. Hinge, grab the handle, stand up by driving the floor away.',
  },
  'step-up': {
    name: 'Low step-up', reps: '8–10 each leg', weighted: true, optional: true, suggest: 'Bodyweight or light dumbbells',
    tip: 'Use a stable step. Push through the whole foot on the step and control the way down.',
  },
  'split-squat': {
    name: 'Split squat', reps: '8–10 each leg', weighted: true, optional: true, suggest: 'Light dumbbells',
    tip: 'Staggered stance, feet stay planted. Lower straight down and back up.',
  },
  'lateral-lunge': {
    name: 'Lateral lunge', reps: '8 each side', weighted: true, optional: true, suggest: 'Bodyweight or a light kettlebell',
    tip: 'Step wide, sit back into one hip with that knee over the toes, the other leg straight.',
  },
  'curtsy-lunge': {
    name: 'Curtsy lunge', reps: '8–10 each leg', weighted: true, optional: true, suggest: 'Bodyweight or light dumbbells',
    tip: 'Step one leg diagonally behind you and lower gently. Keep the hips facing forward.',
  },
  'single-leg-rdl': {
    name: 'Single-leg Romanian deadlift', reps: '8 each leg', weighted: true, optional: true, suggest: 'One light dumbbell',
    tip: 'Hinge forward on one leg while the other leg reaches back. Hold a wall for balance if needed.',
  },
  'calf-raise': {
    name: 'Calf raise', reps: '15', weighted: true, optional: true, suggest: 'light dumbbells in each hand',
    tip: 'Rise up onto your toes, pause at the top, lower slowly.',
  },
  'wall-sit': {
    name: 'Wall sit', reps: '30–45 sec', seconds: 40,
    tip: 'Back flat against the wall, knees over ankles. Breathe steadily.',
  },

  // ---------- Glutes ----------
  'db-hip-thrust': {
    name: 'Dumbbell hip thrust', reps: '15', weighted: true, suggest: '15–25 lb dumbbell on hips',
    tip: 'Upper back on the bench, weight on your hips. Drive up and squeeze at the top, chin tucked.',
  },
  'glute-bridge': {
    name: 'Glute bridge', reps: '12–15', weighted: true, optional: true, suggest: 'Bodyweight or a dumbbell on hips',
    tip: 'Feet flat, press through heels, lift hips until your body forms a straight line. Squeeze, then lower.',
  },
  'single-leg-bridge': {
    name: 'Single-leg glute bridge', reps: '10 each leg',
    tip: 'One foot planted, the other leg lifted. Push through the planted heel and keep hips level.',
  },
  'glute-bridge-march': {
    name: 'Glute bridge march', reps: '8–10 each side',
    tip: 'Hold the bridge and lift one knee at a time without letting your hips drop.',
  },
  'frog-pump': {
    name: 'Frog pumps', reps: '20',
    tip: 'Soles of the feet together, knees out. Short, quick bridges, squeezing at the top.',
  },
  'band-lateral-walk': {
    name: 'Resistance-band lateral walk', reps: '10–12 each direction',
    tip: 'Band above knees, slight squat. Step sideways, keep tension on the band the whole time.',
  },
  'glute-kickback': {
    name: 'Standing glute kickback', reps: '12 each leg',
    tip: 'Hold a wall or chair. Kick one leg straight back, squeeze the glute, don\'t arch your back.',
  },
  'band-kickback': {
    name: 'Band kickback', reps: '10 each leg',
    tip: 'On hands and knees with the band around your feet. Press one heel back and up.',
  },
  'band-clamshell': {
    name: 'Banded clamshell', reps: '12–15 each side',
    tip: 'Lie on your side, knees bent, band above knees. Open the top knee without rolling your hips back.',
  },
  'fire-hydrant': {
    name: 'Fire hydrant', reps: '12 each side',
    tip: 'On hands and knees, lift one bent knee out to the side. Keep the torso still.',
  },
  'donkey-kick': {
    name: 'Donkey kick', reps: '12 each leg',
    tip: 'On hands and knees, press one foot toward the ceiling with the knee bent at 90°.',
  },
  'kb-swing': {
    name: 'Kettlebell swing', reps: '12–15', weighted: true, suggest: '10–20 lb kettlebell',
    tip: 'Hinge, don\'t squat. Snap the hips forward to float the bell to chest height. Arms just guide it.',
  },

  // ---------- Upper body ----------
  'bicep-curl': {
    name: 'Alternating bicep curl', reps: '12 each arm', weighted: true, suggest: '8–12 lb dumbbells',
    tip: 'Elbows pinned to your sides. Curl up, lower slowly.',
  },
  'hammer-curl': {
    name: 'Hammer curl', reps: '10–12', weighted: true, suggest: '8–12 lb dumbbells',
    tip: 'Palms facing each other the whole time. No swinging.',
  },
  'lateral-raise': {
    name: 'Dumbbell lateral raise', reps: '10', weighted: true, suggest: '3–8 lb dumbbells',
    tip: 'Slight bend in elbows, raise out to shoulder height, lower slowly.',
  },
  'front-raise': {
    name: 'Front raise', reps: '10', weighted: true, suggest: '3–8 lb dumbbells',
    tip: 'Lift straight in front to shoulder height. Keep your ribs down.',
  },
  'shoulder-press': {
    name: 'Dumbbell shoulder press', reps: '10', weighted: true, suggest: '5–12 lb dumbbells',
    tip: 'Seated or standing. Press overhead without arching your lower back.',
  },
  'kb-halo': {
    name: 'Kettlebell halo', reps: '6 each direction', weighted: true, suggest: '5–10 lb kettlebell',
    tip: 'Hold the bell upside-down by the horns and circle it slowly around your head.',
  },
  'single-arm-row': {
    name: 'Single-arm dumbbell row', reps: '12 each arm', weighted: true, suggest: '10–15 lb dumbbell',
    tip: 'One hand and knee on the bench. Pull the elbow back toward your hip.',
  },
  'bent-over-row': {
    name: 'Bent-over dumbbell row', reps: '10–12', weighted: true, suggest: '8–15 lb dumbbells',
    tip: 'Hinge forward with a flat back. Row both weights to your ribs, squeeze shoulder blades.',
  },
  'reverse-fly': {
    name: 'Bent-over reverse fly', reps: '10–12', weighted: true, suggest: '3–8 lb dumbbells',
    tip: 'Hinged forward, open the arms out wide like wings. Light weight, slow tempo.',
  },
  'band-pull-apart': {
    name: 'Band pull-apart', reps: '15',
    tip: 'Arms straight in front, pull the band apart until it touches your chest.',
  },
  'tricep-kickback': {
    name: 'Tricep kickback', reps: '12', weighted: true, suggest: '5–10 lb dumbbells',
    tip: 'Hinge forward, upper arm stays still, straighten the elbow back.',
  },
  'overhead-tricep': {
    name: 'Overhead tricep extension', reps: '10–12', weighted: true, suggest: '8–15 lb dumbbell or kettlebell',
    tip: 'Hold one weight with both hands overhead, lower it behind your head, press back up.',
  },
  'bench-dip': {
    name: 'Bench dip', reps: '8–10',
    tip: 'Hands on the bench edge behind you, bend the elbows straight back. Keep hips close to the bench.',
  },
  'chest-press': {
    name: 'Dumbbell chest press', reps: '10–12', weighted: true, suggest: '10–15 lb dumbbells',
    tip: 'On the bench or floor. Press up over your chest with a steady range.',
  },
  'chest-fly': {
    name: 'Dumbbell chest fly', reps: '10', weighted: true, suggest: '5–10 lb dumbbells',
    tip: 'Soft elbows, open the arms wide, then hug them back together.',
  },
  'push-up': {
    name: 'Push-up (knees or incline)', reps: '8–10',
    tip: 'Hands on the floor, knees down or hands on the bench. Lower your chest as one straight line.',
  },

  // ---------- Core ----------
  'reverse-crunch': {
    name: 'Reverse crunch', reps: '10–12',
    tip: 'Curl your pelvis gently and bring knees toward the chest. Avoid swinging.',
  },
  'dead-bug': {
    name: 'Dead bug', reps: '8–10 each side',
    tip: 'Extend opposite arm and leg while keeping your torso steady. Move slowly.',
  },
  'heel-taps': {
    name: 'Heel taps', reps: '10–12 each side',
    tip: 'Reach side to side toward each heel without pulling your neck.',
  },
  'forearm-plank': {
    name: 'Forearm plank', reps: '15–30 sec', seconds: 30,
    tip: 'Elbows under shoulders, body in a straight line. Keep a comfortable, steady position.',
  },
  'leg-raise': {
    name: 'Bent-knee leg raise', reps: '8–10',
    tip: 'Lower legs only as far as you can while your lower back stays supported.',
  },
  'bicycle-crunch': {
    name: 'Bicycle crunch', reps: '8–10 each side',
    tip: 'Slow and controlled. Rotate your shoulder toward the opposite knee.',
  },
  'side-plank': {
    name: 'Side plank', reps: '10–20 sec each side', seconds: 20,
    tip: 'Elbow under shoulder, hips lifted. Drop the bottom knee to make it easier.',
  },
  'russian-twist': {
    name: 'Russian twist', reps: '10 each side', weighted: true, optional: true, suggest: 'Bodyweight or a 5–10 lb dumbbell',
    tip: 'Lean back slightly with feet down and rotate side to side from your ribs.',
  },
  'bird-dog': {
    name: 'Bird dog', reps: '8 each side',
    tip: 'On hands and knees, reach opposite arm and leg long. Pause, return slowly.',
  },
  'plank-shoulder-tap': {
    name: 'Plank shoulder tap', reps: '10 each side',
    tip: 'High plank (knees down is fine). Tap the opposite shoulder without rocking your hips.',
  },
  'db-crunch': {
    name: 'Weighted crunch', reps: '12', weighted: true, optional: true, suggest: '5–10 lb dumbbell on chest',
    tip: 'Hold the weight on your chest and curl your ribs toward your hips.',
  },
  'pallof-press': {
    name: 'Band Pallof press', reps: '10 each side',
    tip: 'Band anchored to your side. Press it straight out and resist the twist.',
  },
  'woodchop': {
    name: 'Dumbbell woodchop', reps: '10 each side', weighted: true, suggest: '5–10 lb dumbbell',
    tip: 'Rotate from high over one shoulder down across to the opposite hip, pivoting your back foot.',
  },
  'suitcase-hold': {
    name: 'Kettlebell suitcase hold', reps: '30 sec each side', seconds: 30, weighted: true, suggest: '15–25 lb kettlebell',
    tip: 'Stand tall holding one heavy bell at your side. Don\'t let it pull you over.',
  },
  'mountain-climber': {
    name: 'Slow mountain climber', reps: '10 each side',
    tip: 'Hands on the floor or bench, drive one knee in at a time with control.',
  },

  // ---------- Full body ----------
  'squat-to-press': {
    name: 'Dumbbell squat to press', reps: '8–10', weighted: true, suggest: '5–10 lb dumbbells',
    tip: 'Use light weights; press only if your shoulders feel comfortable.',
  },
  'lunge-curl': {
    name: 'Reverse lunge to curl', reps: '8 each leg', weighted: true, suggest: '8–10 lb dumbbells',
    tip: 'Step back into a lunge, curl the weights as you stand up.',
  },
  'rdl-row': {
    name: 'Romanian deadlift to row', reps: '10', weighted: true, suggest: '8–15 lb dumbbells',
    tip: 'Hinge down, row the weights to your ribs, lower them, then stand tall.',
  },
  'step-up-press': {
    name: 'Step-up to press', reps: '8 each leg', weighted: true, suggest: '5–8 lb dumbbells',
    tip: 'Step up, press the weights overhead at the top, lower and step down with control.',
  },
  'goblet-squat-pulse': {
    name: 'Goblet squat with pause', reps: '10', weighted: true, suggest: '10–20 lb kettlebell',
    tip: 'Pause for two seconds at the bottom of each rep, then stand.',
  },
  'kb-clean-press': {
    name: 'Kettlebell deadlift to upright press', reps: '8', weighted: true, suggest: '10–15 lb kettlebell',
    tip: 'Deadlift the bell, bring it to your chest by the horns, press overhead. Reset each rep.',
  },
  'treadmill-brisk': {
    name: 'Treadmill brisk walk', reps: '2 min', seconds: 120,
    tip: 'A pace that feels brisk but lets you talk. Add incline if you like.',
  },
  'treadmill-incline': {
    name: 'Treadmill incline walk', reps: '2 min', seconds: 120,
    tip: 'Comfortable pace on an incline. Don\'t hold the rails.',
  },
};

export function getExercise(id) {
  return EXERCISES[id] ? { id, ...EXERCISES[id] } : { id, name: id, reps: '' };
}

// Which muscle group each exercise belongs to (used by the workout builder).
export const EXERCISE_GROUP = {
  'sumo-squat': 'lower',
  'db-rdl': 'lower',
  'reverse-lunge': 'lower',
  'goblet-squat': 'lower',
  'kb-deadlift': 'lower',
  'kb-sumo-deadlift': 'lower',
  'step-up': 'lower',
  'split-squat': 'lower',
  'lateral-lunge': 'lower',
  'curtsy-lunge': 'lower',
  'single-leg-rdl': 'lower',
  'calf-raise': 'lower',
  'wall-sit': 'lower',
  'db-hip-thrust': 'glutes',
  'glute-bridge': 'glutes',
  'single-leg-bridge': 'glutes',
  'glute-bridge-march': 'glutes',
  'frog-pump': 'glutes',
  'band-lateral-walk': 'glutes',
  'glute-kickback': 'glutes',
  'band-kickback': 'glutes',
  'band-clamshell': 'glutes',
  'fire-hydrant': 'glutes',
  'donkey-kick': 'glutes',
  'kb-swing': 'glutes',
  'bicep-curl': 'upper',
  'hammer-curl': 'upper',
  'lateral-raise': 'upper',
  'front-raise': 'upper',
  'shoulder-press': 'upper',
  'kb-halo': 'upper',
  'single-arm-row': 'upper',
  'bent-over-row': 'upper',
  'reverse-fly': 'upper',
  'band-pull-apart': 'upper',
  'tricep-kickback': 'upper',
  'overhead-tricep': 'upper',
  'bench-dip': 'upper',
  'chest-press': 'upper',
  'chest-fly': 'upper',
  'push-up': 'upper',
  'reverse-crunch': 'core',
  'dead-bug': 'core',
  'heel-taps': 'core',
  'forearm-plank': 'core',
  'leg-raise': 'core',
  'bicycle-crunch': 'core',
  'side-plank': 'core',
  'russian-twist': 'core',
  'bird-dog': 'core',
  'plank-shoulder-tap': 'core',
  'db-crunch': 'core',
  'pallof-press': 'core',
  'woodchop': 'core',
  'suitcase-hold': 'core',
  'mountain-climber': 'core',
  'squat-to-press': 'full',
  'lunge-curl': 'full',
  'rdl-row': 'full',
  'step-up-press': 'full',
  'goblet-squat-pulse': 'full',
  'kb-clean-press': 'full',
  'treadmill-brisk': 'full',
  'treadmill-incline': 'full',
};
