import { describe, expect, it } from 'vitest';
import { DAILY } from '../game/config';
import { advanceStreak, DAILY_CYCLE, dailyNumber, dailyQuestions, dailyShareText, dailyTotal, dayKey, gradeDaily, liveStreak, msToMidnight, square } from '../game/daily';

const addDays = (n: number) => dayKey(new Date(2026, 11, 24 + n, 12));

describe('daily', () => {
  it('uses the local calendar day', () => {
    expect(dayKey(new Date(2026, 11, 24, 23, 59))).toBe('2026-12-24');
    expect(dayKey(new Date(2027, 0, 1, 0, 1))).toBe('2027-01-01');
    expect(dailyNumber('2026-12-24')).toBe(1);
    expect(dailyNumber('2027-01-01')).toBe(9);
    expect(msToMidnight(new Date(2026, 11, 24, 23, 0))).toBe(3_600_000);
  });

  it('is the same for everyone and has one round of each type', () => {
    const ids = (key: string) => dailyQuestions(key, 'both').map(q => `${q.type}:${q.player.id}:${q.choices.map(c => c.id)}`);
    expect(ids('2026-12-24')).toEqual(ids('2026-12-24'));
    expect(ids('2026-12-24')).not.toEqual(ids('2026-12-25'));
    expect(dailyQuestions('2026-12-24', 'both').map(q => q.type)).toEqual(DAILY.order);
  });

  it.each(['both', 'nba', 'football'] as const)('casts everyone at most once per cycle (%s)', sport => {
    for (let cycle = 0; cycle < 8; cycle++) {
      const ids = Array.from({ length: DAILY_CYCLE }, (_, d) => dailyQuestions(addDays(cycle * DAILY_CYCLE + d), sport))
        .flat()
        .map(q => q.player.id);
      expect(ids).toHaveLength(DAILY_CYCLE * 5);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('deals different players to the three dailies of a day', () => {
    for (let day = 0; day < DAILY_CYCLE * 3; day++) {
      const ids = (['both', 'nba', 'football'] as const).flatMap(sport => dailyQuestions(addDays(day), sport).map(q => q.player.id));
      expect(new Set(ids).size).toBe(15);
    }
  });

  it('still works on a clock that is set before launch', () => {
    expect(dailyQuestions('2026-11-02', 'both')).toHaveLength(5);
    expect(dailyNumber('2026-11-02')).toBe(1);
  });

  it('grades by speed', () => {
    expect(gradeDaily(true, 0).points).toBe(1_000);
    expect(gradeDaily(true, 120).points).toBe(200);
    expect(gradeDaily(false, 0).points).toBe(0);
    expect([gradeDaily(true, 5), gradeDaily(true, 90), gradeDaily(false, 5)].map(square).join('')).toBe('🟩🟨🟥');
  });

  it('writes a share text that gives nothing away', () => {
    const answers = [gradeDaily(true, 0), gradeDaily(true, 120), gradeDaily(false, 3)];
    const text = dailyShareText({ key: '2026-12-26', sport: 'both', answers, streak: 3, url: 'https://x.test' });
    expect(text).toBe('FACELESS #3 🏀⚽\n🟩🟨🟥 1,200\n🔥 3 days in a row\nhttps://x.test');
    expect(dailyTotal(answers)).toBe(1_200);
  });

  it('counts streaks across days and drops them after a missed one', () => {
    let s = advanceStreak({ count: 0, best: 0, last: null }, '2026-12-30');
    s = advanceStreak(s, '2026-12-31');
    s = advanceStreak(s, '2026-12-31');
    s = advanceStreak(s, '2027-01-01');
    expect(s).toEqual({ count: 3, best: 3, last: '2027-01-01' });
    expect(liveStreak(s, '2027-01-02')).toBe(3);
    expect(liveStreak(s, '2027-01-03')).toBe(0);
    expect(advanceStreak(s, '2027-01-03')).toEqual({ count: 1, best: 3, last: '2027-01-03' });
  });
});
