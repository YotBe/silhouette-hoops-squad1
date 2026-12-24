import { portraitOf } from '../data';
import type { Player } from '../data/types';
import { INK } from './field';
import { portraitMarkup, type PortraitOptions } from './portrait';

/** `ghost` is the empty slot in the album. `mask` and `bare` build a foil sticker: its outline, and the drawing to lay on top. */
export type ImageTone = 'color' | 'flat' | 'ghost' | 'mask' | 'bare';

const cache = new Map<string, string>();

/** Sticker art is 442 × 512 including its border and shadow. */
export const STICKER_RATIO = 442 / 512;

const TONES: Record<ImageTone, Omit<PortraitOptions, 'uid'>> = {
  color: { border: 9, shadow: true },
  flat: { border: 9, shadow: true, mode: 'flat', flatColor: INK },
  ghost: { mode: 'flat', flatColor: '#d3c7ae' },
  mask: { border: 13, mode: 'flat' },
  bare: {},
};

/**
 * A sticker as an image URL, for walls and grids where hundreds of live SVGs
 * would be too heavy.
 */
export function stickerUrl(player: Player, tone: ImageTone = 'color', shirt = 0): string {
  const key = `${player.id}:${shirt}:${tone}`;
  const known = cache.get(key);
  if (known) return known;
  const inner = portraitMarkup(portraitOf(player, shirt), { uid: 'i', ...TONES[tone] });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="442" height="512" viewBox="-21 -31 442 512">${inner}</svg>`;
  const url = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  cache.set(key, url);
  return url;
}
