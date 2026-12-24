import type { Kit } from '../art/kit';
import type { Look, Player, Position, Shirt, Sport, Tier } from './types';
import type { TeamId } from './teams';

/** What may follow the look and shirts of a player row. */
export interface Extra {
  /** Other shirt numbers, "team:number team:number". */
  also?: string;
  /** Clubs in order, "team team team". Leave out when unsure. */
  path?: string;
  emoji?: string;
  /** [value, caption, ids of players it could also describe] */
  stat?: [string, string, string?];
  fact: string;
  /** Goalkeepers: the shirt colours they wear instead of the team's. */
  gk?: Partial<Kit>;
  /** Per-shirt changes, keyed "team:number". */
  wear?: Record<string, Pick<Shirt, 'kit' | 'look'>>;
}

/** id, first, last, tier, era, position, flag, look, shirts, extra */
export type Row = [string, string, string, Tier, number, Position, string, Look, string, Extra];

const words = (s = ''): string[] => s.split(' ').filter(Boolean);

const parseShirt = (s: string): [TeamId, number] => {
  const [team, number] = s.split(':');
  return [team as TeamId, Number(number)];
};

/**
 * Rows keep the data files scannable: one player, a few lines. Team ids inside
 * the strings are checked by `data.test.ts`.
 */
export function definePlayers(sport: Sport, rows: Row[]): Player[] {
  return rows.map(([id, first, last, tier, era, pos, flag, look, shirts, x]) => ({
    id,
    first,
    last,
    sport,
    tier,
    era,
    pos,
    flag,
    look,
    shirts: words(shirts).map(key => {
      const [team, number] = parseShirt(key);
      const wear = x.wear?.[key];
      const kit = x.gk || wear?.kit ? { ...x.gk, ...wear?.kit } : undefined;
      return { team, number, ...(kit && { kit }), ...(wear?.look && { look: wear.look }) };
    }),
    also: words(x.also).map(parseShirt),
    path: words(x.path) as TeamId[],
    emoji: x.emoji,
    stat: x.stat && { value: x.stat[0], caption: x.stat[1], not: words(x.stat[2]) },
    fact: x.fact,
  }));
}
