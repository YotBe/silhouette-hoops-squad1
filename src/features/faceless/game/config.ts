import type { QuestionType } from './questions';

/** Every number that shapes how the game feels lives here. */

export const BLITZ = {
  /** Active playing time. The clock stops while an answer is being shown. */
  clockMs: 60_000,
  /** An instant answer is worth this… */
  maxPoints: 200,
  /** …falling to this once the reveal has finished. */
  minPoints: 100,
  /** How long the reveal takes, and the points take to drop. */
  revealMs: 5_000,
  /**
   * Taken off the clock for a miss. Large enough that tapping at random
   * scores less than looking (see `balance.test.ts`).
   */
  penaltyMs: 3_000,
  /** Right answers in a row needed for each step of the multiplier. */
  comboStep: 5,
  maxMultiplier: 5,
  /** How long the answer stays on screen. */
  showRightMs: 800,
  showWrongMs: 1_700,
  /** The clock turns red and starts ticking. */
  finalMs: 10_000,
} as const;

export const DAILY = {
  maxPoints: 1_000,
  minPoints: 200,
  revealMs: 12_000,
  /** At or above this an answer counts as fast (green square). */
  fastPoints: 700,
  /** One round of each type, always in this order. */
  order: ['face', 'shirt', 'emoji', 'path', 'number'] as QuestionType[],
  /** Local date of daily #1. */
  firstDay: '2026-12-24',
} as const;

/** How often each kind of question turns up in a blitz. */
export const TYPE_WEIGHTS: Record<QuestionType, number> = {
  face: 50,
  shirt: 14,
  emoji: 13,
  path: 12,
  number: 11,
};

/** The first questions of a run are always faces: the easiest to read. */
export const FACE_ONLY_START = 3;

/** Chance of each player tier, by how far into the run we are. */
export const TIER_RAMP: Array<{ from: number; weights: [number, number, number] }> = [
  { from: 0, weights: [100, 0, 0] },
  { from: 5, weights: [82, 18, 0] },
  { from: 12, weights: [66, 27, 7] },
  { from: 20, weights: [50, 34, 16] },
  { from: 30, weights: [40, 36, 24] },
];

/** How many of the three wrong answers are look-alikes, by question index. */
export const LOOKALIKE_RAMP: Array<{ from: number; count: 1 | 2 | 3 }> = [
  { from: 0, count: 1 },
  { from: 6, count: 2 },
  { from: 14, count: 3 },
];

/** Right answers needed for each version of an album sticker. */
export const FOIL_AT = 3;
export const GOLD_AT = 10;

/** Score at which the rating passes roughly 63 of 99. */
export const RATING_SCALE = 4_800;
