import { type CSSProperties, useEffect, useState } from 'react';
import { stickerUrl } from '../art/image';
import { PLAYERS } from '../data';
import type { Player } from '../data/types';
import { pick, shuffle } from '../game/rng';
import type { SportFilter } from '../game/questions';
import { useBox } from '../hooks/useBox';

interface Stuck {
  id: number;
  cell: number;
  player: Player;
  x: number;
  y: number;
  turn: number;
  delay: number;
}

const SIZE = 148;
const STEP = 98;
const NEW_EVERY_MS = 1_500;

const famous = (sport: SportFilter) => PLAYERS.filter(p => p.tier === 1 && (sport === 'both' || p.sport === sport));

let nextId = 0;

function stick(cell: number, columns: number, player: Player, delay: number): Stuck {
  const jitter = () => (Math.random() - 0.5) * 34;
  const row = Math.floor(cell / columns);
  const offset = row % 2 ? STEP / 2 : 0;
  return {
    id: nextId++,
    cell,
    player,
    x: (cell % columns) * STEP + offset + jitter() - 20,
    y: row * STEP * 1.04 + jitter() + 30,
    turn: (Math.random() - 0.5) * 30,
    delay,
  };
}

/** A wall of stickers that never stops growing: each new one lands as a silhouette, then shows its colours. */
export function Wall({ sport }: { sport: SportFilter }) {
  const [ref, box] = useBox<HTMLDivElement>();
  const columns = box.w ? Math.ceil(box.w / STEP) + 1 : 0;
  const cells = columns * Math.ceil(box.h / (STEP * 1.04));
  const [stuck, setStuck] = useState<Stuck[]>([]);

  useEffect(() => {
    if (!cells) return;
    const cast = shuffle(Math.random, famous(sport));
    const order = shuffle(Math.random, Array.from({ length: cells }, (_, i) => i));
    setStuck(order.map((cell, i) => stick(cell, columns, cast[i % cast.length], i * 38)));

    let turn = cells;
    const id = setInterval(() => {
      if (document.hidden) return;
      setStuck(now => {
        const cell = pick(Math.random, order);
        const player = cast[turn++ % cast.length];
        // The one underneath stays until it is covered for good.
        const older = now.filter(s => s.cell === cell).slice(0, -1);
        return [...now.filter(s => !older.includes(s)), stick(cell, columns, player, 0)];
      });
    }, NEW_EVERY_MS);
    return () => clearInterval(id);
  }, [cells, columns, sport]);

  return (
    <div ref={ref} className="wall" aria-hidden="true">
      {stuck.map(s => (
        <div
          key={s.id}
          className="stuck"
          style={{ left: s.x, top: s.y, width: SIZE, '--turn': `${s.turn.toFixed(1)}deg`, '--delay': `${s.delay}ms` } as CSSProperties}
        >
          <img src={stickerUrl(s.player, 'flat')} alt="" width="442" height="512" draggable={false} />
          <img className="stuck-color" src={stickerUrl(s.player)} alt="" width="442" height="512" draggable={false} />
        </div>
      ))}
    </div>
  );
}
