import type { Kit } from '../art/kit';
import type { Look, Sport } from '../art/portrait';
import type { TeamId } from './teams';

export type { Look, Sport };

/** 1 = your aunt knows them, 2 = fans know them, 3 = you know ball. */
export type Tier = 1 | 2 | 3;

export type Position = 'GK' | 'DF' | 'MF' | 'FW' | 'G' | 'F' | 'C';

/** A shirt someone is remembered in. */
export interface Shirt {
  team: TeamId;
  number: number;
  /** Changes to the team's usual colours, e.g. a goalkeeper shirt. */
  kit?: Partial<Kit>;
  /** Changes to the usual look in this shirt, e.g. Kobe's early afro. */
  look?: Partial<Look>;
}

export interface Player {
  id: string;
  /** Small line. Empty for players known by one name. */
  first: string;
  /** Big line. */
  last: string;
  sport: Sport;
  tier: Tier;
  /** Decade of their prime: 1990, 2000… */
  era: number;
  pos: Position;
  flag: string;
  look: Look;
  /** Most iconic first. */
  shirts: Shirt[];
  /** Other numbers worn, only used to keep questions unambiguous. */
  also: Array<[TeamId, number]>;
  /** Clubs in order. Loans and youth years are left out. */
  path: TeamId[];
  /** Three-ish emoji that add up to one person. */
  emoji?: string;
  /** One number nobody else can claim. */
  stat?: { value: string; caption: string; not: string[] };
  fact: string;
}
