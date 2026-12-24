import { storageGetJSON, storageSetJSON } from '@/utils/safeStorage';
import { PLAYERS } from '../data';
import { FOIL_AT, GOLD_AT } from './config';
import type { DailyAnswer, Streak } from './daily';
import type { SportFilter } from './questions';

/** Everything the game remembers, on this device only. */
export interface Progress {
  /** Player id → right answers. */
  album: Record<string, number>;
  best: Record<SportFilter, number>;
  runs: number;
  streak: Streak;
  /** "2026-12-24:both" → answers. Only recent days are kept. */
  dailies: Record<string, DailyAnswer[]>;
  /** Seed → how a duel from a link ended. A link can only be played once. */
  duels: Record<string, { mine: number; theirs: number }>;
  /** Seeds of links sent from this device. */
  sent: string[];
  name: string;
  sport: SportFilter;
  sound: boolean;
}

const KEY = 'faceless_v1';
const KEEP_DAILIES = 12;

export const EMPTY: Progress = {
  album: {},
  best: { both: 0, nba: 0, football: 0 },
  runs: 0,
  streak: { count: 0, best: 0, last: null },
  dailies: {},
  duels: {},
  sent: [],
  name: '',
  sport: 'both',
  sound: true,
};

export function loadProgress(): Progress {
  const saved = storageGetJSON<Partial<Progress> | null>(KEY, null);
  if (!saved || typeof saved !== 'object') return EMPTY;
  return { ...EMPTY, ...saved, best: { ...EMPTY.best, ...saved.best }, streak: { ...EMPTY.streak, ...saved.streak } };
}

export function saveProgress(p: Progress): void {
  storageSetJSON(KEY, p);
}

export type Grade = 'none' | 'sticker' | 'foil' | 'gold';

export const gradeOf = (count = 0): Grade =>
  count >= GOLD_AT ? 'gold' : count >= FOIL_AT ? 'foil' : count > 0 ? 'sticker' : 'none';

export const collected = (album: Record<string, number>): number => PLAYERS.filter(p => album[p.id] > 0).length;

export interface AlbumChange {
  id: string;
  from: Grade;
  to: Grade;
}

/** Add right answers to the album and report which stickers changed grade. */
export function addToAlbum(album: Record<string, number>, ids: readonly string[]): { album: Record<string, number>; changes: AlbumChange[] } {
  const next = { ...album };
  ids.forEach(id => {
    next[id] = (next[id] ?? 0) + 1;
  });
  const changes = [...new Set(ids)]
    .map(id => ({ id, from: gradeOf(album[id]), to: gradeOf(next[id]) }))
    .filter(c => c.from !== c.to);
  return { album: next, changes };
}

const KEEP_DUELS = 60;

/** Remember how a duel ended, forgetting the oldest ones. */
export function withDuel(duels: Progress['duels'], seed: string, result: Progress['duels'][string]): Progress['duels'] {
  return Object.fromEntries([...Object.entries(duels).filter(([s]) => s !== seed), [seed, result]].slice(-KEEP_DUELS));
}

export const withSent = (sent: string[], seed: string): string[] => [...sent.filter(s => s !== seed), seed].slice(-KEEP_DUELS);

/** Keep the newest dailies only. */
export function withDaily(dailies: Progress['dailies'], key: string, answers: DailyAnswer[]): Progress['dailies'] {
  const all = { ...dailies, [key]: answers };
  const keep = Object.keys(all).sort().slice(-KEEP_DAILIES * 3);
  return Object.fromEntries(keep.map(k => [k, all[k]]));
}
