import { describe, expect, it } from 'vitest';
import { numbersWorn } from '../data';
import { FACE_ONLY_START } from '../game/config';
import { createDeck, isAmbiguous, type Question, type SportFilter, supports } from '../game/questions';

const deal = (seed: string, sport: SportFilter, n: number): Question[] => {
  const next = createDeck(seed, sport);
  return Array.from({ length: n }, next);
};

const signature = (q: Question) => `${q.type}/${q.player.id}/${q.shirt}/${q.choices.map(c => c.id).join()}`;

describe('question deck', () => {
  it('deals the same questions for the same seed', () => {
    expect(deal('abc', 'both', 60).map(signature)).toEqual(deal('abc', 'both', 60).map(signature));
    expect(deal('abc', 'both', 20).map(signature)).not.toEqual(deal('abd', 'both', 20).map(signature));
  });

  it.each(['both', 'nba', 'football'] as const)('only builds fair questions (%s)', sport => {
    for (let s = 0; s < 25; s++) {
      deal(`fair${s}`, sport, 60).forEach(q => {
        expect(supports(q.player, q.type)).toBe(true);
        expect(q.choices).toHaveLength(4);
        expect(new Set(q.choices.map(c => c.id)).size).toBe(4);
        expect(new Set(q.choices.map(c => c.last)).size).toBe(4);
        expect(q.choices.filter(c => c.id === q.player.id)).toHaveLength(1);
        q.choices.filter(c => c.id !== q.player.id).forEach(c => {
          expect(c.sport).toBe(q.player.sport);
          expect(isAmbiguous(q.player, c, q.type, q.shirt), `${signature(q)} ${c.id}`).toBe(false);
        });
        if (sport !== 'both') expect(q.player.sport).toBe(sport);
      });
    }
  });

  it('never offers two players who wore the shirt on screen', () => {
    deal('shirts', 'football', 400).forEach(q => {
      const { team, number } = q.player.shirts[q.shirt];
      expect(q.choices.filter(c => numbersWorn(c).has(`${team}:${number}`))).toHaveLength(1);
    });
  });

  it('opens with famous faces', () => {
    for (let s = 0; s < 40; s++) {
      deal(`open${s}`, 'both', FACE_ONLY_START).forEach(q => {
        expect(q.type).toBe('face');
        expect(q.player.tier).toBe(1);
      });
    }
  });

  it('never repeats a player inside one run, or a special round back to back', () => {
    for (let s = 0; s < 20; s++) {
      const qs = deal(`repeat${s}`, 'nba', 60);
      expect(new Set(qs.map(q => q.player.id)).size).toBe(60);
      qs.forEach((q, i) => {
        if (i && q.type !== 'face') expect(qs[i - 1].type).not.toBe(q.type);
      });
    }
  });

  it('mixes the two sports without long runs of either', () => {
    const sports = deal('mix', 'both', 80).map(q => q.player.sport);
    expect(sports.filter(s => s === 'nba').length).toBeGreaterThan(28);
    sports.forEach((s, i) => {
      if (i >= 3) expect(sports.slice(i - 3, i + 1).every(x => x === s)).toBe(false);
    });
  });

  it('keeps going after everyone has been shown', () => {
    expect(deal('long', 'nba', 260)).toHaveLength(260);
  });
});
