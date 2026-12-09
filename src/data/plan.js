// The 4-week progression from the original plan.
import { daysBetween } from '../lib/dates';

export const PLAN_WEEKS = [
  { week: 1, rounds: 2, focus: 'Learn the movements', tip: '2 rounds with light, manageable weights. 5 minutes of easy walking.' },
  { week: 2, rounds: 2, focus: 'Build consistency', tip: 'Keep 2 rounds. Add a rep or a little weight only if your form is steady.' },
  { week: 3, rounds: 3, focus: 'Step it up', tip: 'Try 3 rounds where it feels good. 7–8 minutes of cardio if you have energy.' },
  { week: 4, rounds: 3, focus: 'Finish strong', tip: "Try 3 rounds where manageable. Don't force every exercise to 3 sets." },
];

export const WEEKLY_GOAL = 3;

// Returns the plan week (1–4) for a date, or null if no start date is set.
// After week 4 the plan carries on at week 4 levels.
export function planWeek(startDate, today = new Date()) {
  if (!startDate) return null;
  const d = daysBetween(startDate, today);
  if (d < 0) return null;
  return Math.min(4, Math.floor(d / 7) + 1);
}

export function planInfo(startDate, today) {
  const w = planWeek(startDate, today);
  if (!w) return null;
  const raw = Math.floor(daysBetween(startDate, today || new Date()) / 7) + 1;
  return { ...PLAN_WEEKS[w - 1], beyond: raw > 4 };
}
