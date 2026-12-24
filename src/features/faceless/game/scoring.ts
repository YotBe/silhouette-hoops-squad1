import { BLITZ, DAILY, RATING_SCALE } from './config';

/**
 * Answer times are kept in tenths of a second. A duel link stores them at that
 * precision, so both players always compute exactly the same score.
 */
export const toTenths = (ms: number): number => Math.max(0, Math.min(127, Math.round(ms / 100)));

const falling = (max: number, min: number, revealMs: number) => (tenths: number): number =>
  Math.round(max - (max - min) * Math.min(1, (tenths * 100) / revealMs));

/** Points for a right answer in a blitz, before the multiplier. */
export const blitzPoints = falling(BLITZ.maxPoints, BLITZ.minPoints, BLITZ.revealMs);

/** Points for a right answer in the daily. */
export const dailyPoints = falling(DAILY.maxPoints, DAILY.minPoints, DAILY.revealMs);

/** Multiplier once `streak` answers in a row are already right. */
export const multiplier = (streak: number): number =>
  Math.min(BLITZ.maxMultiplier, 1 + Math.floor(streak / BLITZ.comboStep));

/** 0–99, like a card in a football game. Hard to max out on purpose. */
export function rating(score: number): number {
  return Math.min(99, Math.round(100 * (1 - Math.exp(-score / RATING_SCALE))));
}

const VERDICTS: Array<[number, string]> = [
  [99, 'Touch grass'],
  [96, 'Generational'],
  [90, 'You know ball'],
  [82, 'All-star'],
  [72, 'Starter'],
  [60, 'Rotation player'],
  [46, 'Bench energy'],
  [30, 'Highlights only'],
  [14, 'Casual'],
  [0, 'Do you even watch?'],
];

export const verdict = (score: number): string => {
  const r = rating(score);
  return (VERDICTS.find(([min]) => r >= min) ?? VERDICTS[VERDICTS.length - 1])[1];
};

/** The next title up and how many points away it is. Null at the top. */
export function nextVerdict(score: number): { title: string; points: number } | null {
  const r = rating(score);
  const next = VERDICTS.filter(([min]) => min > r).pop();
  if (!next) return null;
  const [min, title] = next;
  let target = Math.floor(-RATING_SCALE * Math.log(1 - (min - 0.5) / 100));
  while (rating(target) < min) target++;
  return { title, points: target - score };
}

export interface Answer {
  right: boolean;
  tenths: number;
}

export interface ScoredAnswer extends Answer {
  points: number;
  /** Streak after this answer. */
  streak: number;
  /** Time used so far, penalties included. */
  elapsedMs: number;
  /** Total after this answer. */
  total: number;
}

/** Replay a list of answers. The one place a blitz score comes from. */
export function scoreAnswers(answers: readonly Answer[]): ScoredAnswer[] {
  let streak = 0;
  let elapsedMs = 0;
  let total = 0;
  return answers.map(a => {
    const points = a.right ? blitzPoints(a.tenths) * multiplier(streak) : 0;
    streak = a.right ? streak + 1 : 0;
    elapsedMs += a.tenths * 100 + (a.right ? 0 : BLITZ.penaltyMs);
    total += points;
    return { ...a, points, streak, elapsedMs, total };
  });
}

export const finalScore = (answers: readonly Answer[]): number => scoreAnswers(answers).pop()?.total ?? 0;
