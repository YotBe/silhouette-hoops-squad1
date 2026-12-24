import { type CSSProperties, useMemo } from 'react';
import { stickerUrl } from '../art/image';
import { PLAYERS } from '../data';
import type { SportFilter } from '../game/questions';
import { shuffle } from '../game/rng';

const COUNT = 9;

/** A row of players along the bottom edge: silhouettes that show their colours one by one. */
export function Lineup({ sport }: { sport: SportFilter }) {
  const players = useMemo(
    () => shuffle(Math.random, PLAYERS.filter(p => p.tier === 1 && (sport === 'both' || p.sport === sport))).slice(0, COUNT),
    [sport],
  );
  return (
    <div className="lineup" aria-hidden="true">
      {players.map((p, i) => (
        <div key={p.id} style={{ '--delay': `${150 + i * 60}ms`, '--colour': `${900 + ((i * 5) % COUNT) * 420}ms` } as CSSProperties}>
          <img src={stickerUrl(p, 'flat')} alt="" width="442" height="512" />
          <img className="lineup-color" src={stickerUrl(p)} alt="" width="442" height="512" />
        </div>
      ))}
    </div>
  );
}
