import { type CSSProperties, useMemo } from 'react';
import { stickerUrl } from '../art/image';
import { playerById } from '../data';

const DROPS = 26;

/** The players you just named, falling from the sky. For a new best. */
export function Rain({ ids }: { ids: string[] }) {
  const drops = useMemo(
    () =>
      Array.from({ length: ids.length ? DROPS : 0 }, (_, i) => ({
        id: ids[i % ids.length],
        left: ((i * 0.618) % 1) * 104 - 10,
        size: 64 + Math.random() * 60,
        delay: Math.random() * 1.5,
        fall: 1.5 + Math.random() * 1.1,
        spin: (Math.random() - 0.5) * 260,
      })),
    [ids],
  );
  return (
    <div className="rain" aria-hidden="true">
      {drops.map((d, i) => (
        <img
          key={i}
          src={stickerUrl(playerById(d.id))}
          alt=""
          width="442"
          height="512"
          style={{ left: `${d.left}%`, width: d.size, animationDelay: `${d.delay}s`, animationDuration: `${d.fall}s`, '--spin': `${d.spin}deg` } as CSSProperties}
        />
      ))}
    </div>
  );
}
