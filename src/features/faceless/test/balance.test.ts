import { describe, expect, it } from 'vitest';
import { blitzReducer, createBlitz, summarize } from '../game/blitz';
import { BLITZ } from '../game/config';
import { createRng } from '../game/rng';
import { rating } from '../game/scoring';

/** Play a whole run as someone who is right `accuracy` of the time after `ms`. */
function simulate(accuracy: number, ms: number, seed: string): number {
  const rng = createRng(seed);
  let now = 0;
  let s = blitzReducer(createBlitz(seed, 'both'), { type: 'begin', now });
  while (s.phase !== 'over') {
    const think = ms * (0.6 + rng() * 0.8);
    if (think >= s.clockMs) {
      s = blitzReducer(s, { type: 'timeout' });
      break;
    }
    const q = s.deck[s.index];
    const want = rng() < accuracy;
    now += think;
    s = blitzReducer(s, { type: 'answer', choice: q.choices.findIndex(c => (c.id === q.player.id) === want), now });
    now += BLITZ.showRightMs;
    s = blitzReducer(s, { type: 'next', now });
  }
  return summarize(s.played).score;
}

const average = (accuracy: number, ms: number) =>
  Array.from({ length: 60 }, (_, i) => simulate(accuracy, ms, `${accuracy}-${ms}-${i}`)).reduce((a, b) => a + b, 0) / 60;

describe('balance', () => {
  const masher = average(0.25, 350);
  const casual = average(0.65, 2_600);
  const fan = average(0.85, 2_000);
  const expert = average(0.96, 1_400);

  it('makes looking pay better than tapping at random', () => {
    expect(casual).toBeGreaterThan(masher * 1.4);
  });

  it('spreads players across the rating scale', () => {
    const r = [masher, casual, fan, expert].map(rating);
    expect(r[0]).toBeLessThan(30);
    expect(r[1]).toBeGreaterThan(25);
    expect(r[1]).toBeLessThan(55);
    expect(r[2]).toBeGreaterThan(60);
    expect(r[2]).toBeLessThan(90);
    expect(r[3]).toBeGreaterThan(92);
  });
});
