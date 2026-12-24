import type { SportFilter } from './questions';
import { type Answer, finalScore, scoreAnswers } from './scoring';

/**
 * A duel fits in a link, so there is no server and no account.
 *
 * The link carries the seed (same questions), who sent it, the series score,
 * and every answer with its timing. That is enough to rebuild the sender's
 * whole run and race it live.
 *
 *   1.f.k3x9a.Yotam.1-0.<answers>.<check>
 */
export interface Duel {
  seed: string;
  sport: SportFilter;
  name: string;
  /** Games already won in this series by the sender and by the receiver. */
  wins: number;
  losses: number;
  answers: Answer[];
}

const VERSION = '1';
const SPORTS: Record<string, SportFilter> = { b: 'both', n: 'nba', f: 'football' };
const SPORT_CODE: Record<SportFilter, string> = { both: 'b', nba: 'n', football: 'f' };
const MAX_NAME = 14;
const MAX_ANSWERS = 140;

const toBase64Url = (bytes: Uint8Array): string =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const fromBase64Url = (text: string): Uint8Array => {
  const raw = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, c => c.charCodeAt(0));
};

export const cleanName = (name: string): string => {
  const plain = Array.from(name.normalize('NFC'))
    .filter(c => c >= ' ' && c !== '\u007f' && !'<>"&'.includes(c))
    .join('');
  return Array.from(plain.replace(/\s+/g, ' ').trim()).slice(0, MAX_NAME).join('');
};

/** Plain when it can be, so the link stays readable. */
const encodeName = (name: string): string =>
  /^[A-Za-z0-9_-]+$/.test(name) ? name : `~${toBase64Url(new TextEncoder().encode(name))}`;

const decodeName = (text: string): string =>
  cleanName(text.startsWith('~') ? new TextDecoder().decode(fromBase64Url(text.slice(1))) : text);

/** Catches links cut short by a chat app. Not meant to stop cheating. */
function check(text: string): string {
  let h = 7;
  for (const c of text) h = (h * 31 + c.charCodeAt(0)) % 1296;
  return h.toString(36).padStart(2, '0');
}

export function encodeDuel(d: Duel): string {
  const bytes = Uint8Array.from(d.answers.slice(0, MAX_ANSWERS), a => (a.right ? 128 : 0) | a.tenths);
  const body = [
    VERSION,
    SPORT_CODE[d.sport],
    d.seed,
    encodeName(cleanName(d.name) || 'Someone'),
    `${d.wins}-${d.losses}`,
    toBase64Url(bytes),
  ].join('.');
  return `${body}.${check(body)}`;
}

export function decodeDuel(text: string): Duel | null {
  try {
    const parts = text.trim().split('.');
    if (parts.length !== 7 || parts[0] !== VERSION) return null;
    const [, sportCode, seed, name, series, answers, sum] = parts;
    if (check(parts.slice(0, 6).join('.')) !== sum) return null;
    const sport = SPORTS[sportCode];
    const tally = /^(\d{1,2})-(\d{1,2})$/.exec(series);
    if (!sport || !tally || !/^[a-z0-9]{1,12}$/.test(seed)) return null;
    const bytes = fromBase64Url(answers);
    if (bytes.length > MAX_ANSWERS) return null;
    return {
      seed,
      sport,
      name: decodeName(name) || 'Someone',
      wins: Number(tally[1]),
      losses: Number(tally[2]),
      answers: Array.from(bytes, b => ({ right: b >= 128, tenths: b & 127 })),
    };
  } catch {
    return null;
  }
}

export const duelScore = (d: Duel): number => finalScore(d.answers);

/** The sender's score at a given moment of the run, for the live race. */
export function ghostScorer(d: Duel): (elapsedMs: number) => number {
  const timeline = scoreAnswers(d.answers);
  return elapsedMs => {
    let score = 0;
    for (const a of timeline) {
      if (a.elapsedMs > elapsedMs) break;
      score = a.total;
    }
    return score;
  };
}

/** Query parameter for a duel. The first game already uses `challenge` and `c`. */
export const DUEL_PARAM = 'd';

/** `/b` writes the link preview (see `api/b.ts`), which is all the `s` is for. */
export const duelUrl = (origin: string, d: Duel): string => `${origin}/b?${DUEL_PARAM}=${encodeDuel(d)}&s=${duelScore(d)}`;
