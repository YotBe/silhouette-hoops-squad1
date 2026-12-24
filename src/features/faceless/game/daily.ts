import { PLAYERS } from '../data';
import type { Player, Sport } from '../data/types';
import { DAILY } from './config';
import { buildQuestion, type Question, type QuestionType, type SportFilter, supports } from './questions';
import { createRng, shuffle } from './rng';
import { dailyPoints } from './scoring';

/** Local calendar day as YYYY-MM-DD: the daily changes at the player's midnight. */
export function dayKey(date: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

const asUtc = (key: string): number => {
  const [y, m, d] = key.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

export const daysBetween = (from: string, to: string): number => Math.round((asUtc(to) - asUtc(from)) / 86_400_000);

export const dailyNumber = (key: string): number => Math.max(1, daysBetween(DAILY.firstDay, key) + 1);

export function msToMidnight(now: Date): number {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime();
}

/** Nobody headlines a second round for the same sport within this many days. */
export const DAILY_CYCLE = 18;

/** Rarest material first, so every round finds someone it can use. */
const ASSIGN_ORDER: QuestionType[] = ['path', 'number', 'emoji', 'shirt', 'face'];

/** Deal one cycle: for each type, a list of players, one per day. */
const cycleCast = new Map<string, Record<QuestionType, Player[]>>();

function castFor(sport: Sport, cycle: number): Record<QuestionType, Player[]> {
  const id = `${sport}:${cycle}`;
  const known = cycleCast.get(id);
  if (known) return known;
  let free = shuffle(createRng(`daily:${id}`), PLAYERS.filter(p => p.sport === sport && p.tier <= 2));
  const cast = {} as Record<QuestionType, Player[]>;
  ASSIGN_ORDER.forEach(type => {
    cast[type] = free.filter(p => supports(p, type)).slice(0, DAILY_CYCLE);
    free = free.filter(p => !cast[type].includes(p));
  });
  cycleCast.set(id, cast);
  return cast;
}

/** Today's five questions, the same for everyone on the same sport setting. */
export function dailyQuestions(key: string, sport: SportFilter): Question[] {
  const day = daysBetween(DAILY.firstDay, key);
  const cycle = Math.floor(day / DAILY_CYCLE);
  // Half a cycle apart, so playing the mixed daily never spoils the other two.
  const slot = (day - cycle * DAILY_CYCLE + (sport === 'both' ? DAILY_CYCLE / 2 : 0)) % DAILY_CYCLE;
  return DAILY.order.map((type, round) => {
    const s: Sport = sport !== 'both' ? sport : (((round + day) % 2) + 2) % 2 === 0 ? 'nba' : 'football';
    const player = castFor(s, cycle)[type][slot];
    return buildQuestion(createRng(`daily:${key}:${sport}:${round}`), player, type, 2);
  });
}

export interface DailyAnswer {
  right: boolean;
  points: number;
}

export const gradeDaily = (right: boolean, tenths: number): DailyAnswer => ({ right, points: right ? dailyPoints(tenths) : 0 });

export const dailyTotal = (answers: readonly DailyAnswer[]): number => answers.reduce((n, a) => n + a.points, 0);

const SQUARE = { fast: '🟩', slow: '🟨', miss: '🟥' };

export const square = (a: DailyAnswer): string => (!a.right ? SQUARE.miss : a.points >= DAILY.fastPoints ? SQUARE.fast : SQUARE.slow);

const SPORT_ICON: Record<SportFilter, string> = { both: '🏀⚽', nba: '🏀', football: '⚽' };

export function dailyShareText(o: { key: string; sport: SportFilter; answers: DailyAnswer[]; streak: number; url: string }): string {
  const lines = [
    `FACELESS #${dailyNumber(o.key)} ${SPORT_ICON[o.sport]}`,
    `${o.answers.map(square).join('')} ${dailyTotal(o.answers).toLocaleString('en-US')}`,
  ];
  if (o.streak > 1) lines.push(`🔥 ${o.streak} days in a row`);
  return [...lines, o.url].join('\n');
}

export interface Streak {
  count: number;
  best: number;
  last: string | null;
}

/** The streak after finishing a daily on `key`. */
export function advanceStreak(s: Streak, key: string): Streak {
  if (s.last === key) return s;
  const count = s.last && daysBetween(s.last, key) === 1 ? s.count + 1 : 1;
  return { count, best: Math.max(s.best, count), last: key };
}

/** What to show today: a streak lapses once a full day has been missed. */
export const liveStreak = (s: Streak, key: string): number => (s.last && daysBetween(s.last, key) <= 1 ? s.count : 0);
