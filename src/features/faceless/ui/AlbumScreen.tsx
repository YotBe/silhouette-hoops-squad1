import { useMemo, useState } from 'react';
import { stickerUrl } from '../art/image';
import { fullName, PLAYERS } from '../data';
import type { Sport } from '../data/types';
import { collected, gradeOf } from '../game/progress';
import { useKeys } from '../hooks/useKeys';
import { ArrowIcon } from './Icons';

interface Props {
  album: Record<string, number>;
  /** The page to open on. */
  first: Sport;
  onOpen: (id: string) => void;
  onHome: () => void;
}

const PAGES: Array<[Sport, string]> = [
  ['nba', 'NBA'],
  ['football', 'Football'],
];

/** Long names get narrower letters. */
const narrow = (name: string): string => `${Math.max(50, Math.min(100, 850 / name.length))}%`;

/** Every sticker there is. The empty slots are the point. */
export function AlbumScreen({ album, first, onOpen, onHome }: Props) {
  const [page, setPage] = useState(first);
  const players = useMemo(() => PLAYERS.filter(p => p.sport === page).sort((a, b) => a.tier - b.tier), [page]);
  const owned = (sport: Sport) => PLAYERS.filter(p => p.sport === sport && album[p.id] > 0).length;

  useKeys(key => key === 'Escape' && (onHome(), true));

  return (
    <main className="album">
      <header className="album-head">
        <button type="button" onClick={onHome} aria-label="Back">
          <ArrowIcon />
        </button>
        <h1>Album</h1>
        <p>
          <b>{collected(album)}</b> / {PLAYERS.length}
        </p>
      </header>
      <div className="toggle" role="radiogroup" aria-label="Page">
        {PAGES.map(([sport, label]) => (
          <button key={sport} type="button" role="radio" aria-checked={page === sport} onClick={() => setPage(sport)}>
            {label} <small>{owned(sport)}</small>
          </button>
        ))}
      </div>
      <ul key={page} className="album-grid">
        {players.map((p, i) => {
          const grade = gradeOf(album[p.id]);
          const has = grade !== 'none';
          return (
            <li key={p.id} data-grade={grade}>
              <button type="button" disabled={!has} onClick={() => onOpen(p.id)} aria-label={has ? fullName(p) : `Empty slot ${i + 1}`}>
                <img src={stickerUrl(p, has ? 'color' : 'ghost')} alt="" width="442" height="512" loading="lazy" decoding="async" />
                <span style={{ fontStretch: has ? narrow(p.last) : undefined }}>{has ? p.last : i + 1}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="album-foot">
        Name a player to get their sticker. Three times makes it foil, ten times gold. Fan-made: original drawings, not connected to any player, club or league.{' '}
        <a href="/classic">Play the original game</a>
      </p>
    </main>
  );
}
