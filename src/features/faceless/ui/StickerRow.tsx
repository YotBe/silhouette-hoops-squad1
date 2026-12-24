import { stickerUrl } from '../art/image';
import { fullName, playerById } from '../data';
import type { Grade } from '../game/progress';

export interface RowItem {
  id: string;
  shirt?: number;
  tag: 'new' | Exclude<Grade, 'none' | 'sticker'> | 'missed';
}

const LABEL: Record<RowItem['tag'], string> = { new: 'New', foil: 'Foil', gold: 'Gold', missed: 'Missed' };

/** The stickers a run won and the players it missed. Tap one to look at it. */
export function StickerRow({ items, onOpen }: { items: RowItem[]; onOpen: (id: string) => void }) {
  return (
    <ul className="row">
      {items.map(({ id, shirt, tag }, i) => {
        const player = playerById(id);
        return (
          <li key={`${id}-${tag}`} style={{ animationDelay: `${600 + Math.min(i, 8) * 90}ms` }}>
            <button type="button" className="row-item" data-tag={tag} onClick={() => onOpen(id)} aria-label={`${fullName(player)}, ${LABEL[tag].toLowerCase()}`}>
              <img src={stickerUrl(player, 'color', shirt)} alt="" width="442" height="512" />
              <span>{LABEL[tag]}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
