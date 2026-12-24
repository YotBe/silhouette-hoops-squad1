import { type Played, type Summary, summarize } from './blitz';
import type { Duel } from './duel';
import { duelScore } from './duel';
import { addToAlbum, type AlbumChange, type Progress, withDuel } from './progress';
import type { SportFilter } from './questions';

/** Where two people stand after trading links. */
export interface Series {
  rival: string;
  won: number;
  lost: number;
}

/** A finished run, with everything the result screens show. */
export interface Run {
  seed: string;
  sport: SportFilter;
  played: Played[];
  summary: Summary;
  /** Best before this run. */
  previousBest: number;
  changes: AlbumChange[];
  /** The run it was raced against. */
  duel?: Duel;
  /** Standing after this run. Set while two people are trading links. */
  series?: Series;
  /** Played by whoever borrowed the phone: nothing is saved. */
  guest?: boolean;
  /** Two people are passing one phone back and forth. */
  local?: boolean;
}

export type Outcome = 'win' | 'loss' | 'draw';

export const outcomeOf = (mine: number, theirs: number): Outcome => (mine === theirs ? 'draw' : mine > theirs ? 'win' : 'loss');

/** The standing from the receiver's side, after their run. */
export function advanceSeries(duel: Duel, mine: number): Series {
  const outcome = outcomeOf(mine, duelScore(duel));
  return {
    rival: duel.name,
    won: duel.losses + (outcome === 'win' ? 1 : 0),
    lost: duel.wins + (outcome === 'loss' ? 1 : 0),
  };
}

export interface RunSetup {
  seed: string;
  sport: SportFilter;
  duel?: Duel;
  series?: Series;
  guest?: boolean;
  local?: boolean;
}

/** Turn a finished game into a result, and into the progress it leaves behind. */
export function finishRun(setup: RunSetup, played: Played[], progress: Progress): { run: Run; progress: Progress } {
  const { seed, sport, duel, guest, local } = setup;
  const summary = summarize(played);
  const right = played.filter(p => p.result.right).map(p => p.question.player.id);
  const { album, changes } = addToAlbum(progress.album, right);
  const previousBest = progress.best[sport];
  const run: Run = {
    seed,
    sport,
    played,
    summary,
    previousBest,
    changes: guest ? [] : changes,
    duel,
    series: duel ? advanceSeries(duel, summary.score) : setup.series,
    guest,
    local,
  };
  if (guest) return { run, progress };
  return {
    run,
    progress: {
      ...progress,
      album,
      runs: progress.runs + 1,
      best: { ...progress.best, [sport]: Math.max(previousBest, summary.score) },
      duels: duel ? withDuel(progress.duels, seed, { mine: summary.score, theirs: duelScore(duel) }) : progress.duels,
    },
  };
}

/** The link that hands this run to someone else. */
export const duelFrom = (run: Run, name: string): Duel => ({
  seed: run.seed,
  sport: run.sport,
  name,
  wins: run.series?.won ?? 0,
  losses: run.series?.lost ?? 0,
  answers: run.summary.answers,
});

/** Hand the phone over: the other person now plays the same questions. */
export function handOver(run: Run, ownerName: string): RunSetup & { duel: Duel } {
  const name = run.guest ? 'Player 2' : ownerName || 'Player 1';
  return { seed: run.seed, sport: run.sport, duel: duelFrom(run, name), guest: !run.guest, local: true };
}
