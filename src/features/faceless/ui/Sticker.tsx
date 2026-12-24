import { memo, useId, useMemo } from 'react';
import { INK } from '../art/field';
import { portraitMarkup } from '../art/portrait';
import { shirtMarkup } from '../art/shirt';
import { kitOf, portraitOf } from '../data';
import type { Player } from '../data/types';

/** Room around the drawing for the die-cut border and its shadow. */
const BORDER = 9;
const PAD = 21;
export const STICKER_VIEWBOX = `${-PAD} ${-PAD - 10} ${400 + PAD * 2} ${470 + PAD * 2}`;
const SHIRT_VIEWBOX = `${-PAD} ${-PAD} ${400 + PAD * 2} ${430 + PAD * 2}`;

/** `base`: silhouette with border and shadow. `top`: colours only, to lay over it. */
export type Layer = 'full' | 'base' | 'top';

const options = (layer: Layer) =>
  ({
    full: { border: BORDER, shadow: true, mode: 'color' },
    base: { border: BORDER, shadow: true, mode: 'flat', flatColor: INK },
    top: { mode: 'color' },
  })[layer] as { border?: number; shadow?: boolean; mode: 'color' | 'flat'; flatColor?: string };

const useUid = () => useId().replace(/:/g, '');

interface Props {
  player: Player;
  shirt?: number;
  layer?: Layer;
  className?: string;
}

/** A player as a die-cut sticker. The markup comes from our own drawing code. */
export const Sticker = memo(function Sticker({ player, shirt = 0, layer = 'full', className = '' }: Props) {
  const uid = useUid();
  const html = useMemo(() => portraitMarkup(portraitOf(player, shirt), { uid, ...options(layer) }), [player, shirt, layer, uid]);
  return <svg className={`sticker ${className}`} viewBox={STICKER_VIEWBOX} aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />;
});

/** The back of one of a player's shirts. */
export const ShirtSticker = memo(function ShirtSticker({ player, shirt = 0, layer = 'full', className = '' }: Props) {
  const uid = useUid();
  const html = useMemo(() => {
    const worn = player.shirts[shirt];
    return shirtMarkup(player.sport, kitOf(worn), { uid, number: worn.number, letters: player.last.length, ...options(layer) });
  }, [player, shirt, layer, uid]);
  return <svg className={`sticker ${className}`} viewBox={SHIRT_VIEWBOX} aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />;
});
