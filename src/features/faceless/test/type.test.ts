import { describe, expect, it } from 'vitest';
import { fieldFor, FIELDS, onField } from '../art/field';
import { contrast } from './contrast';
import { kitOf, PLAYERS, TEAMS } from '../data';
import { formatCountdown, splitEmoji } from '../game/format';
import { advance, fitText } from '../ui/fit';

const caps = (s: string) => s.toLocaleUpperCase('en');

describe('fit-to-width type', () => {
  const words = [...PLAYERS.map(p => p.last), ...Object.values(TEAMS).map(t => t.name), 'Do you even watch?', '9,672'].map(caps);

  it('never sets a line wider than the space it has', () => {
    for (const word of words) {
      for (const width of [120, 134, 332, 600]) {
        const { size, wdth } = fitText(word, width, 46, 1.2);
        expect(advance(word, wdth) * size, `${word} in ${width}`).toBeLessThanOrEqual(width);
        expect(wdth).toBeGreaterThanOrEqual(50);
        expect(wdth).toBeLessThanOrEqual(150);
      }
    }
  });

  it('fills the line unless the word is too short to', () => {
    for (const word of words) {
      const { size, wdth } = fitText(word, 332, 100);
      if (wdth < 150) expect(advance(word, wdth) * size, word).toBeGreaterThan(332 * 0.97);
    }
  });

  it('knows the width of every letter it is given', () => {
    // Letters outside the table are guessed at 0.8em, wide enough to be safe.
    const unknown = words.flatMap(w => [...w]).filter(c => advance(c, 50) === 0.8 && advance(c, 150) === 0.8);
    expect([...new Set(unknown)]).toEqual([]);
  });
});

describe('field colours', () => {
  const kits = PLAYERS.flatMap(p => p.shirts.map(kitOf));

  it('changes with every question', () => {
    kits.forEach((kit, i) => {
      for (const previous of Object.values(FIELDS)) expect(fieldFor(kit, i, previous)).not.toBe(previous);
    });
  });

  it('keeps type readable on every field', () => {
    for (const field of Object.values(FIELDS)) {
      const { type, onType } = onField(field);
      expect(contrast(type, field), field).toBeGreaterThan(4.5);
      expect(contrast(type, onType), field).toBeGreaterThan(4.5);
    }
  });
});

describe('format', () => {
  it('keeps joined emoji and flags in one piece', () => {
    expect(splitEmoji('🏴󠁧󠁢󠁥󠁮󠁧󠁿👨‍🍳🇦🇷🧤')).toEqual(['🏴󠁧󠁢󠁥󠁮󠁧󠁿', '👨‍🍳', '🇦🇷', '🧤']);
  });

  it('gives every emoji clue two to four pictures', () => {
    PLAYERS.filter(p => p.emoji).forEach(p => {
      const n = splitEmoji(p.emoji!).length;
      expect(n, p.id).toBeGreaterThanOrEqual(2);
      expect(n, p.id).toBeLessThanOrEqual(4);
    });
  });

  it('counts down in hours, then minutes', () => {
    expect(formatCountdown(3 * 3_600_000 + 12 * 60_000)).toBe('3h 12m');
    expect(formatCountdown(12 * 60_000 + 5_000)).toBe('12m 05s');
    expect(formatCountdown(-5)).toBe('00m 00s');
  });
});
