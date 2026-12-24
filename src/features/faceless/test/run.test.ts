import { describe, expect, it } from 'vitest';
import type { Played } from '../game/blitz';
import { blitzReducer, createBlitz } from '../game/blitz';
import { decodeDuel, type Duel, duelScore, encodeDuel } from '../game/duel';
import { EMPTY } from '../game/progress';
import { advanceSeries, duelFrom, finishRun, handOver } from '../game/run';
import { nextVerdict, rating, verdict } from '../game/scoring';

/** Play `rights` in order, one answer a second. */
function playRun(seed: string, rights: boolean[]): Played[] {
  let now = 0;
  let s = blitzReducer(createBlitz(seed, 'both'), { type: 'begin', now });
  for (const right of rights) {
    const q = s.deck[s.index];
    const answer = q.choices.findIndex(c => c.id === q.player.id);
    s = blitzReducer(s, { type: 'answer', choice: right ? answer : (answer + 1) % 4, now: (now += 1_000) });
    s = blitzReducer(s, { type: 'next', now: (now += 800) });
  }
  return s.played;
}

const good = [true, true, true, true, true, true];
const poor = [true, false, true];

describe('finishing a run', () => {
  it('saves the best score, the run and the stickers', () => {
    const { run, progress } = finishRun({ seed: 'aaaaa', sport: 'both' }, playRun('aaaaa', good), EMPTY);
    expect(run.previousBest).toBe(0);
    expect(progress.best.both).toBe(run.summary.score);
    expect(progress.best.nba).toBe(0);
    expect(progress.runs).toBe(1);
    expect(run.changes).toHaveLength(6);

    const worse = finishRun({ seed: 'bbbbb', sport: 'both' }, playRun('bbbbb', poor), progress);
    expect(worse.run.previousBest).toBe(run.summary.score);
    expect(worse.progress.best.both).toBe(run.summary.score);
  });

  it('leaves no trace of a guest', () => {
    const { run, progress } = finishRun({ seed: 'aaaaa', sport: 'both', guest: true }, playRun('aaaaa', good), EMPTY);
    expect(progress).toBe(EMPTY);
    expect(run.changes).toEqual([]);
  });

  it('settles a duel once', () => {
    const { run } = finishRun({ seed: 'aaaaa', sport: 'both' }, playRun('aaaaa', poor), EMPTY);
    const duel = duelFrom(run, 'Dan');
    const reply = finishRun({ seed: 'aaaaa', sport: 'both', duel }, playRun('aaaaa', good), EMPTY);
    expect(reply.progress.duels.aaaaa).toEqual({ mine: reply.run.summary.score, theirs: run.summary.score });
    expect(reply.run.series).toEqual({ rival: 'Dan', won: 1, lost: 0 });
  });
});

describe('a series over links', () => {
  it('keeps the tally right from both sides, back and forth', () => {
    // Dan sets a poor score. Noa beats it, then sets a good one and sends it back.
    const dan1 = finishRun({ seed: 'aaaaa', sport: 'both' }, playRun('aaaaa', poor), EMPTY).run;
    const toNoa = decodeDuel(encodeDuel(duelFrom(dan1, 'Dan')))!;
    const noa1 = finishRun({ seed: toNoa.seed, sport: toNoa.sport, duel: toNoa }, playRun('aaaaa', good), EMPTY).run;
    expect(noa1.series).toEqual({ rival: 'Dan', won: 1, lost: 0 });

    const noa2 = finishRun({ seed: 'ccccc', sport: 'both', series: noa1.series }, playRun('ccccc', good), EMPTY).run;
    const toDan = decodeDuel(encodeDuel(duelFrom(noa2, 'Noa')))!;
    expect(toDan).toMatchObject({ name: 'Noa', wins: 1, losses: 0 });

    // Dan loses again: 0–2 for him.
    const dan2 = finishRun({ seed: 'ccccc', sport: 'both', duel: toDan }, playRun('ccccc', poor), EMPTY).run;
    expect(dan2.series).toEqual({ rival: 'Noa', won: 0, lost: 2 });
  });

  it('counts a draw for nobody', () => {
    const duel: Duel = { seed: 'aaaaa', sport: 'both', name: 'Dan', wins: 2, losses: 1, answers: [{ right: true, tenths: 10 }] };
    expect(advanceSeries(duel, duelScore(duel))).toEqual({ rival: 'Dan', won: 1, lost: 2 });
  });
});

describe('passing one phone around', () => {
  it('swaps owner and guest on every hand-over', () => {
    const first = finishRun({ seed: 'aaaaa', sport: 'both' }, playRun('aaaaa', poor), EMPTY).run;
    const toGuest = handOver(first, 'Dan');
    expect(toGuest).toMatchObject({ guest: true, local: true, seed: 'aaaaa', duel: { name: 'Dan' } });

    const second = finishRun({ seed: 'ccccc', sport: 'both', guest: true, local: true }, playRun('ccccc', good), EMPTY).run;
    expect(handOver(second, 'Dan')).toMatchObject({ guest: false, duel: { name: 'Player 2' } });
  });
});

describe('the next title up', () => {
  it('is exactly as far away as it says', () => {
    for (let score = 0; score < 20_000; score += 137) {
      const next = nextVerdict(score);
      if (!next) continue;
      expect(verdict(score + next.points)).toBe(next.title);
      expect(verdict(score + next.points - 1)).not.toBe(next.title);
    }
  });

  it('runs out at the top', () => {
    expect(rating(60_000)).toBe(99);
    expect(nextVerdict(60_000)).toBeNull();
  });
});
