import { describe, expect, it } from 'vitest';
import { cleanName, decodeDuel, type Duel, duelScore, duelUrl, encodeDuel, ghostScorer } from '../game/duel';
import { finalScore } from '../game/scoring';

const answers = Array.from({ length: 31 }, (_, i) => ({ right: i % 6 !== 5, tenths: (i * 7) % 48 }));
const duel: Duel = { seed: 'k3x9a', sport: 'football', name: 'Leo', wins: 1, losses: 0, answers };

describe('duel links', () => {
  it('survives a round trip', () => {
    expect(decodeDuel(encodeDuel(duel))).toEqual(duel);
  });

  it.each(['יותם', 'Zoë 7', 'محمد', '🐐', 'a.b.c', 'O_o-'])('keeps the name %s', name => {
    expect(decodeDuel(encodeDuel({ ...duel, name }))?.name).toBe(name);
  });

  it('is short and safe to put in a URL', () => {
    const url = duelUrl('https://example.com', { ...duel, name: 'יותם' });
    expect(url.length).toBeLessThan(140);
    expect(new URL(url).searchParams.get('d')).toBe(encodeDuel({ ...duel, name: 'יותם' }));
  });

  it('rejects damaged or foreign links', () => {
    const code = encodeDuel(duel);
    [code.slice(0, -4), code.replace('k3x9a', 'k3x9b'), `2${code.slice(1)}`, '', 'hello', '1.f.x', '%%%'].forEach(bad =>
      expect(decodeDuel(bad), bad).toBeNull(),
    );
  });

  it('cleans names', () => {
    expect(cleanName('  <b>Leo</b>\n&  co  ')).toBe('bLeo/b co');
    expect(cleanName('x'.repeat(40))).toHaveLength(14);
    expect(cleanName('\u0007')).toBe('');
  });

  it('gives sender and receiver the same score', () => {
    expect(duelScore(decodeDuel(encodeDuel(duel))!)).toBe(finalScore(answers));
  });

  it('replays the sender in real time', () => {
    const ghost = ghostScorer({
      ...duel,
      answers: [{ right: true, tenths: 10 }, { right: false, tenths: 10 }, { right: true, tenths: 10 }],
    });
    expect([0, 999, 1_000, 4_999, 5_999, 6_000, 60_000].map(ghost)).toEqual([0, 0, 180, 180, 180, 360, 360]);
  });
});
