import { describe, expect, it } from 'vitest';
import { BEARD_STYLES } from '../art/beard';
import { HAIR_STYLES } from '../art/hair';
import { portraitSvg } from '../art/portrait';
import { shirtSvg } from '../art/shirt';
import { fullName, kitOf, PLAYERS, portraitOf, TEAMS } from '../data';
import { NATIONS } from '../data/teams';
import { supports } from '../game/questions';

const SPORTS = ['nba', 'football'] as const;

describe('player data', () => {
  it('has unique ids and full names', () => {
    expect(new Set(PLAYERS.map(p => p.id)).size).toBe(PLAYERS.length);
    expect(new Set(PLAYERS.map(fullName)).size).toBe(PLAYERS.length);
  });

  it.each(PLAYERS.map(p => [p.id, p] as const))('%s only refers to known teams of the right sport', (_, p) => {
    expect(p.shirts.length).toBeGreaterThan(0);
    const teams = [...p.shirts.map(s => s.team), ...p.also.map(([t]) => t), ...p.path];
    teams.forEach(t => {
      expect(TEAMS[t], `${p.id} → ${t}`).toBeDefined();
      expect(TEAMS[t].sport).toBe(p.sport);
    });
    [...p.shirts.map(s => s.number), ...p.also.map(([, n]) => n)].forEach(n => {
      expect(Number.isInteger(n) && n >= 0 && n < 100, `${p.id} number ${n}`).toBe(true);
    });
  });

  it('keeps national teams out of career paths', () => {
    PLAYERS.forEach(p => expect(p.path.filter(t => NATIONS.has(t)), p.id).toEqual([]));
  });

  it('never lists the same club twice in a row in a path', () => {
    PLAYERS.forEach(p => p.path.forEach((t, i) => expect(t, p.id).not.toBe(p.path[i - 1])));
  });

  it('only excludes players that exist', () => {
    const ids = new Set(PLAYERS.map(p => p.id));
    PLAYERS.forEach(p => p.stat?.not.forEach(id => expect(ids.has(id), `${p.id} → ${id}`).toBe(true)));
  });

  it('has enough of every question type in both sports', () => {
    SPORTS.forEach(sport => {
      (['shirt', 'path', 'emoji', 'number'] as const).forEach(type => {
        const n = PLAYERS.filter(p => p.sport === sport && supports(p, type)).length;
        expect(n, `${sport} ${type}`).toBeGreaterThanOrEqual(35);
      });
    });
  });

  it('keeps facts short enough for a card', () => {
    PLAYERS.forEach(p => expect(p.fact.length, p.id).toBeLessThanOrEqual(90));
  });
});

describe('art', () => {
  it('draws every shirt of every player without holes in the paths', () => {
    PLAYERS.forEach(p =>
      p.shirts.forEach((shirt, i) => {
        const svg = portraitSvg(portraitOf(p, i), { uid: 't', border: 9, shadow: true });
        const back = shirtSvg(p.sport, kitOf(shirt), { uid: 't', number: shirt.number });
        expect(svg + back, `${p.id} ${i}`).not.toMatch(/NaN|undefined/);
      }),
    );
  });

  it('draws a silhouette in a single colour', () => {
    const svg = portraitSvg(portraitOf(PLAYERS[0]), { uid: 't', mode: 'flat', flatColor: '#123456' });
    expect(new Set(svg.match(/#[0-9a-f]{6}/g))).toEqual(new Set(['#123456']));
  });

  it('uses every hair and beard style at most as defined', () => {
    PLAYERS.forEach(p => {
      expect(HAIR_STYLES[p.look.hair], p.id).toBeDefined();
      if (p.look.beard) expect(BEARD_STYLES[p.look.beard], p.id).toBeDefined();
    });
  });
});
