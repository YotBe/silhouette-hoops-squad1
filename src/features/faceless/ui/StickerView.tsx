import { type CSSProperties, type PointerEvent, useEffect, useRef } from 'react';
import { fieldFor, onField } from '../art/field';
import { stickerUrl } from '../art/image';
import { fullName, kitOf, playerById, TEAMS } from '../data';
import { sfx } from '../audio/sound';
import { FOIL_AT, GOLD_AT } from '../game/config';
import { gradeOf } from '../game/progress';
import { useKeys } from '../hooks/useKeys';
import { FitLine } from './FitText';
import { CloseIcon } from './Icons';

interface Props {
  id: string;
  count: number;
  onClose: () => void;
}

function progressLine(count: number): string {
  if (!count) return 'Not in your album yet. Name them to get the sticker.';
  const times = count === 1 ? 'Named once' : `Named ${count} times`;
  if (count >= GOLD_AT) return `${times}. Gold.`;
  const [target, what] = count >= FOIL_AT ? [GOLD_AT, 'gold'] : [FOIL_AT, 'foil'];
  return `${times}. ${target - count} more for ${what}.`;
}

/** One sticker up close. Tilt it with a finger or the mouse. */
export function StickerView({ id, count, onClose }: Props) {
  const card = useRef<HTMLDivElement>(null);
  const player = playerById(id);
  const grade = gradeOf(count);
  const field = fieldFor(kitOf(player.shirts[0]), id.length + id.charCodeAt(0));
  const colors = onField(field);
  const metal = grade === 'foil' || grade === 'gold';

  useEffect(() => sfx.slap(), [id]);
  useKeys(key => key === 'Escape' && (onClose(), true), true);

  const tilt = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    const style = card.current?.style;
    style?.setProperty('--x', x.toFixed(3));
    style?.setProperty('--y', y.toFixed(3));
  };
  const rest = () => ['--x', '--y'].forEach(v => card.current?.style.setProperty(v, '0'));

  return (
    <div
      className="view"
      role="dialog"
      aria-modal="true"
      aria-label={fullName(player)}
      style={{ '--field': field, '--type': colors.type, '--on-type': colors.onType, '--mask': `url("${stickerUrl(player, 'mask')}")` } as CSSProperties}
    >
      <button type="button" className="view-close" onClick={onClose} aria-label="Close" autoFocus>
        <CloseIcon />
      </button>
      <div className="view-stage" onPointerMove={tilt} onPointerLeave={rest} onPointerUp={rest}>
        <div ref={card} className="view-card" data-grade={grade}>
          {metal && <i className="metal" />}
          <img src={stickerUrl(player, metal ? 'bare' : 'color')} alt="" width="442" height="512" draggable={false} />
          {metal && <i className="shine" />}
        </div>
      </div>
      <div className="view-text">
        {player.first && <span className="name-first">{player.first}</span>}
        <h2 aria-label={player.last}>
          <FitLine text={player.last} max={96} />
        </h2>
        <p>{player.fact}</p>
        {player.path.length > 0 && <p className="view-path">{player.path.map(t => TEAMS[t].name).join(' → ')}</p>}
        <p className="view-count">{progressLine(count)}</p>
      </div>
    </div>
  );
}
