import { FIELDS } from '../art/field';
import type { Run } from '../game/run';
import type { RowItem } from './StickerRow';

/** The colour of a rating, from "do you even watch?" to "touch grass". */
export const fieldForRating = (r: number): string =>
  r >= 90 ? FIELDS.sun : r >= 72 ? FIELDS.pink : r >= 46 ? FIELDS.sky : r >= 30 ? FIELDS.green : FIELDS.tomato;

/** What a run won and what it missed, best news first. */
export function rowItems(run: Run): RowItem[] {
  const won = run.changes.map(c => ({ id: c.id, tag: c.to === 'sticker' ? 'new' : c.to }) as RowItem);
  const missed = run.played.filter(p => !p.result.right).map(p => ({ id: p.question.player.id, shirt: p.question.shirt, tag: 'missed' }) as RowItem);
  const order = { gold: 0, foil: 1, missed: 2, new: 3 };
  return [...won, ...missed].sort((a, b) => order[a.tag] - order[b.tag]);
}

/** The player to put on the poster: the hardest one they got, else one they missed. */
export function starOf(run: Run) {
  const right = run.played.filter(p => p.result.right);
  const pool = right.length ? right : run.played;
  return [...pool].sort((a, b) => b.question.player.tier - a.question.player.tier || b.result.points - a.result.points)[0]?.question;
}
