import type { Kit } from '../art/kit';
import type { PortraitSpec } from '../art/portrait';
import { FOOTBALL } from './football';
import { NBA } from './nba';
import { TEAMS } from './teams';
import type { Player, Shirt } from './types';

export const PLAYERS: readonly Player[] = [...NBA, ...FOOTBALL];

const BY_ID = new Map(PLAYERS.map(p => [p.id, p]));

export function playerById(id: string): Player {
  const player = BY_ID.get(id);
  if (!player) throw new Error(`Unknown player: ${id}`);
  return player;
}

export const fullName = (p: Player): string => (p.first ? `${p.first} ${p.last}` : p.last);

export const kitOf = (shirt: Shirt): Kit => ({ ...TEAMS[shirt.team].kit, ...shirt.kit });

/** What to draw for a player in one of their shirts. */
export function portraitOf(player: Player, shirtIndex = 0): PortraitSpec {
  const shirt = player.shirts[shirtIndex] ?? player.shirts[0];
  return {
    sport: player.sport,
    look: { ...player.look, ...shirt.look },
    kit: kitOf(shirt),
    number: shirt.number,
  };
}

/** Every (team, number) a player is known to have worn. */
export function numbersWorn(player: Player): Set<string> {
  return new Set([
    ...player.shirts.map(s => `${s.team}:${s.number}`),
    ...player.also.map(([team, number]) => `${team}:${number}`),
  ]);
}

export { TEAMS } from './teams';
export type { TeamId } from './teams';
export * from './types';
