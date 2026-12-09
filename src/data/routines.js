// Guided warm-ups (before) and cool-down stretches (after), per muscle group.
// Each step has a timer; the app walks through them one by one.

const walk = { name: 'Easy treadmill walk', seconds: 120, how: 'Comfortable pace to warm up. Marching in place works too.' };

export const WARMUPS = {
  lower: [
    walk,
    { name: 'Hip circles', seconds: 30, how: 'Hands on hips, draw big slow circles. Switch direction halfway.' },
    { name: 'Leg swings', seconds: 40, how: 'Hold a wall and swing one leg front to back, then switch legs.' },
    { name: 'Bodyweight squats', seconds: 40, how: 'About 10 slow squats. Sit back and stand tall.' },
    { name: 'Glute bridges', seconds: 30, how: 'Lie on your back, lift and lower your hips slowly.' },
    { name: 'Hip flexor stretch', seconds: 40, how: 'Half kneel, tuck your hips and lean forward gently. Switch sides halfway.' },
  ],
  glutes: [
    walk,
    { name: 'Hip circles', seconds: 30, how: 'Hands on hips, big slow circles in both directions.' },
    { name: 'Band glute activation', seconds: 40, how: 'Band above knees, small side steps left and right.' },
    { name: 'Glute bridges', seconds: 30, how: 'Slow bridges, squeeze at the top for a second.' },
    { name: 'Bodyweight squats', seconds: 40, how: 'About 10 slow squats.' },
    { name: 'Figure-four stretch', seconds: 40, how: 'On your back, ankle over the opposite knee, pull gently. Switch halfway.' },
  ],
  upper: [
    walk,
    { name: 'Arm circles', seconds: 30, how: 'Small to big circles forward, then backward.' },
    { name: 'Shoulder rolls', seconds: 20, how: 'Roll your shoulders up, back and down.' },
    { name: 'Band pull-aparts', seconds: 30, how: 'Light tension, slow and controlled.' },
    { name: 'Cat-cow', seconds: 40, how: 'On hands and knees, round then arch your back with your breath.' },
    { name: 'Open book', seconds: 40, how: 'Lie on your side, open your top arm across to the other side. Switch halfway.' },
  ],
  core: [
    walk,
    { name: 'Torso rotations', seconds: 30, how: 'Feet planted, gently twist side to side.' },
    { name: 'Cat-cow', seconds: 40, how: 'On hands and knees, round then arch your back.' },
    { name: 'Slow dead bugs', seconds: 40, how: 'Opposite arm and leg, very slow, back pressed down.' },
    { name: 'Bird dogs', seconds: 40, how: 'Reach opposite arm and leg long, alternate sides.' },
    { name: 'Glute bridges', seconds: 30, how: 'Slow bridges to wake up the hips.' },
  ],
  full: [
    walk,
    { name: 'Torso rotations', seconds: 30, how: 'Gently twist side to side.' },
    { name: 'Arm circles', seconds: 30, how: 'Forward then backward.' },
    { name: 'Bodyweight squats', seconds: 40, how: 'About 10 slow squats.' },
    { name: 'Inchworms', seconds: 40, how: 'Fold forward, walk your hands out to a plank, walk back. Bend your knees as needed.' },
    { name: 'Hip circles', seconds: 30, how: 'Big slow circles both ways.' },
  ],
};

export const COOLDOWNS = {
  lower: [
    { name: 'Quad stretch', seconds: 40, how: 'Hold a wall, pull one heel toward your glute. Switch halfway.' },
    { name: 'Hamstring stretch', seconds: 40, how: 'Heel forward, hinge at the hips. Switch halfway.' },
    { name: 'Figure-four stretch', seconds: 40, how: 'On your back, ankle over knee, pull gently. Switch halfway.' },
    { name: "Child's pose", seconds: 40, how: 'Knees wide, sit back and breathe deeply.' },
  ],
  glutes: [
    { name: 'Figure-four stretch', seconds: 40, how: 'On your back, ankle over knee, pull gently. Switch halfway.' },
    { name: 'Hip flexor stretch', seconds: 40, how: 'Half kneel and lean forward gently. Switch halfway.' },
    { name: 'Hamstring stretch', seconds: 40, how: 'Hinge forward with a straight leg. Switch halfway.' },
    { name: "Child's pose", seconds: 40, how: 'Knees wide, sit back and breathe deeply.' },
  ],
  upper: [
    { name: 'Cross-body shoulder stretch', seconds: 40, how: 'Pull one arm across your chest. Switch halfway.' },
    { name: 'Tricep stretch', seconds: 40, how: 'Hand behind your head, gently press the elbow. Switch halfway.' },
    { name: 'Doorway chest stretch', seconds: 30, how: 'Forearm on a door frame, step through gently.' },
    { name: "Child's pose", seconds: 40, how: 'Reach your arms long and breathe into your back.' },
  ],
  core: [
    { name: 'Cobra', seconds: 30, how: 'Lie on your stomach and gently press your chest up.' },
    { name: 'Knee-to-chest', seconds: 30, how: 'On your back, hug both knees in.' },
    { name: 'Supine twist', seconds: 40, how: 'Drop both knees to one side. Switch halfway.' },
    { name: "Child's pose", seconds: 40, how: 'Knees wide, sit back and breathe deeply.' },
  ],
  full: [
    { name: 'Easy walk', seconds: 60, how: 'Slow walk to bring your heart rate down.' },
    { name: 'Quad stretch', seconds: 40, how: 'Pull one heel toward your glute. Switch halfway.' },
    { name: 'Cross-body shoulder stretch', seconds: 40, how: 'Switch arms halfway.' },
    { name: 'Supine twist', seconds: 40, how: 'Drop both knees to one side. Switch halfway.' },
    { name: "Child's pose", seconds: 40, how: 'Knees wide, sit back and breathe deeply.' },
  ],
};
