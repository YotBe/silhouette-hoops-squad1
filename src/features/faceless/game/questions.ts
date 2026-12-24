import { numbersWorn, PLAYERS } from '../data';
import type { Player, Sport, Tier } from '../data/types';
import { FACE_ONLY_START, LOOKALIKE_RAMP, TIER_RAMP, TYPE_WEIGHTS } from './config';
import { createRng, pick, pickWeighted, type Rng, shuffle } from './rng';

export type QuestionType = 'face' | 'shirt' | 'emoji' | 'path' | 'number';
export type SportFilter = 'both' | Sport;

export interface Question {
  type: QuestionType;
  player: Player;
  /** Which of the player's shirts is shown. */
  shirt: number;
  /** Four players, one of them right. */
  choices: Player[];
}

const TYPES = Object.keys(TYPE_WEIGHTS) as QuestionType[];
const WORN = new Map(PLAYERS.map(p => [p.id, numbersWorn(p)]));

/** A career needs at least this many clubs to be a fair question. */
export const MIN_PATH = 3;

export function supports(player: Player, type: QuestionType): boolean {
  switch (type) {
    case 'path':
      return player.path.length >= MIN_PATH;
    case 'emoji':
      return !!player.emoji;
    case 'number':
      return !!player.stat;
    default:
      return true;
  }
}

/** Would `other` also be a right answer to this question about `player`? */
export function isAmbiguous(player: Player, other: Player, type: QuestionType, shirt: number): boolean {
  if (other.last === player.last) return true;
  const { team, number } = player.shirts[shirt];
  if (WORN.get(other.id)?.has(`${team}:${number}`)) return true;
  if (type === 'path') return other.path.join() === player.path.join();
  if (type === 'number') {
    return !!player.stat?.not.includes(other.id) || other.stat?.value === player.stat?.value;
  }
  return false;
}

const shared = (a: readonly string[], b: readonly string[]) => a.filter(x => b.includes(x)).length;

/** How easily `other` could be mistaken for `player`, given what is on screen. */
export function similarity(player: Player, other: Player, type: QuestionType, shirt: number): number {
  const team = player.shirts[shirt].team;
  let s = 0;
  if (player.era === other.era) s += 2;
  if (player.pos === other.pos) s += 1;
  s += other.tier === player.tier ? 1.5 : 0;
  if (other.shirts.some(x => x.team === team)) s += type === 'shirt' ? 6 : 3;
  if (type === 'face') {
    if (player.look.hair === other.look.hair) s += 4;
    if (Math.abs(Number(player.look.skin[1]) - Number(other.look.skin[1])) <= 1) s += 3;
    if ((player.look.beard ?? 'none') === (other.look.beard ?? 'none')) s += 1.5;
    if ((player.look.hairColor ?? 'black') === (other.look.hairColor ?? 'black')) s += 1.5;
  }
  if (type === 'path') s += shared(player.path, other.path) * 2;
  if (type === 'emoji' && player.flag === other.flag) s += 4;
  return s;
}

function rampAt<T extends { from: number }>(ramp: T[], index: number): T {
  return ramp.filter(r => r.from <= index).pop() ?? ramp[0];
}

function chooseWrong(rng: Rng, player: Player, type: QuestionType, shirt: number, lookalikes: number): Player[] {
  const pool = PLAYERS.filter(
    p => p.sport === player.sport && p.id !== player.id && !isAmbiguous(player, p, type, shirt),
  );
  const ranked = pool
    .map(p => ({ p, s: similarity(player, p, type, shirt) + rng() * 2 }))
    .sort((a, b) => b.s - a.s)
    .map(x => x.p);
  const wrong: Player[] = [];
  const take = (from: Player[]) => {
    const free = from.filter(p => wrong.every(w => w.id !== p.id && w.last !== p.last));
    wrong.push(pick(rng, free));
  };
  for (let i = 0; i < 3; i++) {
    if (i < lookalikes) take(ranked.slice(0, 9));
    else take(ranked.slice(9).filter(p => p.tier <= player.tier));
  }
  return wrong;
}

/** Build a question about one player. */
export function buildQuestion(rng: Rng, player: Player, type: QuestionType, lookalikes: number): Question {
  // Later shirts are deeper cuts; favour the famous one.
  const shirt = type === 'face' || type === 'shirt' ? pickWeighted(rng, player.shirts.map((_, i) => 1 / (i + 1))) : 0;
  const choices = shuffle(rng, [player, ...chooseWrong(rng, player, type, shirt, lookalikes)]);
  return { type, player, shirt, choices };
}

/**
 * An endless, seeded stream of questions. Nobody comes back until the pool for
 * their sport has run dry, and no special round follows another of its kind.
 */
export function createDeck(seed: string, sport: SportFilter): () => Question {
  const rng = createRng(`${seed}:${sport}`);
  const seen = new Set<string>();
  let index = 0;
  let lastType: QuestionType = 'face';
  let lastSport: Sport | null = null;
  let run = 0;

  const nextSport = (): Sport => {
    if (sport !== 'both') return sport;
    // Never more than two in a row from one sport.
    let s: Sport = rng() < 0.5 ? 'nba' : 'football';
    if (s === lastSport && run >= 2) s = s === 'nba' ? 'football' : 'nba';
    run = s === lastSport ? run + 1 : 1;
    lastSport = s;
    return s;
  };

  return () => {
    const s = nextSport();
    const weights = TYPES.map(t => (index < FACE_ONLY_START && t !== 'face') || (t !== 'face' && t === lastType) ? 0 : TYPE_WEIGHTS[t]);
    const type = TYPES[pickWeighted(rng, weights)];
    const tier = (pickWeighted(rng, rampAt(TIER_RAMP, index).weights) + 1) as Tier;
    const base = PLAYERS.filter(p => p.sport === s && supports(p, type));
    if (base.every(p => seen.has(p.id))) base.forEach(p => seen.delete(p.id));
    const fresh = base.filter(p => !seen.has(p.id));
    const inTier = fresh.filter(p => p.tier === tier);
    const player = pick(rng, inTier.length ? inTier : fresh);
    seen.add(player.id);
    lastType = type;
    const q = buildQuestion(rng, player, type, rampAt(LOOKALIKE_RAMP, index).count);
    index++;
    return q;
  };
}
