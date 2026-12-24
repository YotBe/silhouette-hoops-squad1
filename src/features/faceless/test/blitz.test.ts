import { describe, expect, it } from 'vitest';
import { blitzReducer, type BlitzState, createBlitz, summarize } from '../game/blitz';
import { BLITZ } from '../game/config';
import { blitzPoints, multiplier, rating, scoreAnswers, toTenths, verdict } from '../game/scoring';

const start = (): BlitzState => blitzReducer(createBlitz('seed', 'both'), { type: 'begin', now: 1_000 });

const answerIndex = (s: BlitzState, right: boolean) => {
  const q = s.deck[s.index];
  return q.choices.findIndex(c => (c.id === q.player.id) === right);
};

/** Answer the current question after `ms`, then move on `show` ms later. */
function play(s: BlitzState, right: boolean, ms: number, show = 800): BlitzState {
  const now = s.askedAt + ms;
  const shown = blitzReducer(s, { type: 'answer', choice: answerIndex(s, right), now });
  return blitzReducer(shown, { type: 'next', now: now + show });
}

describe('scoring', () => {
  it('pays more for faster answers and never drops below the minimum', () => {
    expect(blitzPoints(0)).toBe(BLITZ.maxPoints);
    expect(blitzPoints(25)).toBe(150);
    expect(blitzPoints(50)).toBe(BLITZ.minPoints);
    expect(blitzPoints(127)).toBe(BLITZ.minPoints);
  });

  it('raises the multiplier every five in a row, up to five', () => {
    expect([0, 4, 5, 9, 10, 15, 20, 60].map(multiplier)).toEqual([1, 1, 2, 2, 3, 4, 5, 5]);
  });

  it('adds up a run over several rounds, resetting the streak on a miss', () => {
    const right = { right: true, tenths: 0 };
    const run = scoreAnswers([right, right, right, right, right, right, { right: false, tenths: 10 }, right]);
    expect(run.map(r => r.points)).toEqual([200, 200, 200, 200, 200, 400, 0, 200]);
    expect(run.map(r => r.streak)).toEqual([1, 2, 3, 4, 5, 6, 0, 1]);
    expect(run[7].total).toBe(1_600);
    expect(run[6].elapsedMs).toBe(1_000 + BLITZ.penaltyMs);
  });

  it('keeps times within one byte', () => {
    expect(toTenths(-50)).toBe(0);
    expect(toTenths(1_240)).toBe(12);
    expect(toTenths(99_999)).toBe(127);
  });

  it('rates runs from 0 to 99 and always has a verdict', () => {
    expect(rating(0)).toBe(0);
    expect(rating(1e9)).toBe(99);
    [0, 500, 2_000, 5_000, 9_000, 20_000, 1e9].forEach(s => expect(verdict(s)).toBeTruthy());
  });
});

describe('blitz state machine', () => {
  it('starts on begin and ignores answers before that', () => {
    const ready = createBlitz('seed', 'both');
    expect(blitzReducer(ready, { type: 'answer', choice: 0, now: 5 })).toBe(ready);
    expect(start().phase).toBe('asking');
  });

  it('only charges the clock for thinking time, not for the reveal', () => {
    const s = play(start(), true, 2_000, 5_000);
    expect(s.phase).toBe('asking');
    expect(s.clockMs).toBe(BLITZ.clockMs - 2_000);
  });

  it('charges a penalty for a miss', () => {
    expect(play(start(), false, 1_000).clockMs).toBe(BLITZ.clockMs - 1_000 - BLITZ.penaltyMs);
  });

  it('counts a double tap once', () => {
    const s = start();
    const choice = answerIndex(s, true);
    const once = blitzReducer(s, { type: 'answer', choice, now: s.askedAt + 500 });
    expect(blitzReducer(once, { type: 'answer', choice, now: s.askedAt + 510 })).toBe(once);
    expect(once.played).toHaveLength(1);
  });

  it('ends when the clock runs out while thinking', () => {
    const s = blitzReducer(start(), { type: 'timeout' });
    expect(s.phase).toBe('over');
    expect(s.clockMs).toBe(0);
    expect(summarize(s.played)).toMatchObject({ score: 0, right: 0, total: 0, bestStreak: 0 });
  });

  it('ends after the reveal when a penalty eats the last seconds', () => {
    let s = start();
    while (s.clockMs > BLITZ.penaltyMs) s = play(s, false, 1_000);
    s = play(s, false, 1_000);
    expect(s.phase).toBe('over');
    expect(s.clockMs).toBe(0);
  });

  it('ends when there are no more questions', () => {
    const s = start();
    const last = { ...s, index: s.deck.length - 1 };
    expect(play(last, true, 100).phase).toBe('over');
  });

  it('treats leaving mid-question as a miss and resumes on the next one', () => {
    const s = start();
    const paused = blitzReducer(s, { type: 'pause', now: s.askedAt + 1_500 });
    expect(paused.phase).toBe('paused');
    expect(paused.played[0]).toMatchObject({ choice: -1, result: { right: false } });
    const back = blitzReducer(paused, { type: 'next', now: 90_000 });
    expect(back).toMatchObject({ phase: 'asking', index: 1, askedAt: 90_000 });
  });

  it('loses nothing when leaving during a reveal', () => {
    const s = start();
    const shown = blitzReducer(s, { type: 'answer', choice: answerIndex(s, true), now: s.askedAt + 500 });
    const paused = blitzReducer(shown, { type: 'pause', now: s.askedAt + 900 });
    expect(paused.phase).toBe('paused');
    expect(paused.played).toEqual(shown.played);
  });

  it('summarises a run', () => {
    let s = start();
    [true, true, true, false, true].forEach(r => (s = play(s, r, 1_000)));
    expect(summarize(s.played)).toMatchObject({ right: 4, total: 5, bestStreak: 3, score: 4 * 180 });
  });
});
