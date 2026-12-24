import { shirtNumber } from './digits';
import { foldColor, type Kit, numberColors, patternMarkup } from './kit';
import { mirror, mix, Pen } from './pen';
import type { Sport } from './portrait';

/** The back of a shirt: number, no name. Also used tiny, for career paths. */
export interface ShirtOptions {
  uid: string;
  number?: number | null;
  mode?: 'color' | 'flat';
  flatColor?: string;
  border?: number;
  shadow?: boolean;
  /** Blacked-out name bar above the number, `letters` blocks wide. */
  letters?: number;
}

const FOOTBALL =
  'M140 40C160 56 240 56 260 40L318 62C340 72 352 92 362 120L392 190L330 214L312 176L314 390C260 404 140 404 86 390L88 176L70 214L8 190L38 120C48 92 60 72 82 62Z';
const TANK =
  'M132 30L160 22C166 60 234 60 240 22L268 30C266 90 282 130 318 150L318 392C250 404 150 404 82 392L82 150C118 130 134 90 132 30Z';
const SLEEVE = 'M0 200L30 110C46 84 64 68 96 56L88 176L70 222L0 200Z';

export const SHIRT_VIEWBOX = '0 0 400 430';

function drawShirt(sport: Sport, kit: Kit, uid: string): Pen {
  const pen = new Pen(uid);
  const trim = kit.trim ?? kit.alt ?? mix(kit.base, '#000000', 0.35);
  const fold = foldColor(kit.base);
  if (sport === 'football') {
    pen.mass(FOOTBALL, kit.base);
    const clip = pen.clip('shirt', FOOTBALL);
    if (kit.pattern === 'sleeves') pen.ink(SLEEVE + mirror(SLEEVE), kit.alt ?? '#ffffff', { clip });
    else patternMarkup(pen, kit, clip, { x: 60, y: 38, w: 280, h: 366 });
    if (kit.pattern && kit.pattern !== 'sleeves' && kit.pattern !== 'plain') pen.ink(SLEEVE + mirror(SLEEVE), kit.base, { clip });
    pen.ink('M10 182L74 206M390 182L326 206', trim, { stroke: 13, cap: 'butt', clip });
    pen.ink('M140 40C160 56 240 56 260 40', trim, { stroke: 14, cap: 'butt', clip });
    pen.ink('M88 176C92 140 94 108 90 82M312 176C308 140 306 108 310 82', fold, { stroke: 3, opacity: 0.35, clip });
    pen.ink('M314 176L330 214L396 190L340 60L286 48C312 120 318 260 296 410H340Z', '#000000', { opacity: 0.09, clip });
  } else {
    pen.mass(TANK, kit.base);
    const clip = pen.clip('shirt', TANK);
    patternMarkup(pen, kit, clip, { x: 82, y: 20, w: 236, h: 380 });
    pen.ink('M160 22C166 60 234 60 240 22', trim, { stroke: 15, cap: 'butt', clip });
    pen.ink('M132 30C134 90 118 130 82 150M268 30C266 90 282 130 318 150', trim, { stroke: 15, cap: 'butt', clip });
    pen.ink('M276 90C300 180 300 300 286 410H330V140Z', '#000000', { opacity: 0.09, clip });
  }
  return pen;
}

function nameBar(letters: number, y: number, color: string): string {
  const w = 17;
  const gap = 5;
  const total = letters * w + (letters - 1) * gap;
  const k = Math.min(1, 178 / total);
  const blocks = Array.from({ length: letters }, (_, i) => `<rect x="${i * (w + gap)}" y="-12" width="${w}" height="24" rx="2"/>`).join('');
  return `<g fill="${color}" transform="translate(${200 - (total * k) / 2} ${y}) scale(${k.toFixed(3)})">${blocks}</g>`;
}

export function shirtMarkup(sport: Sport, kit: Kit, o: ShirtOptions): string {
  const pen = drawShirt(sport, kit, o.uid);
  const border = o.border ?? 0;
  const { fill, outline } = numberColors(kit);
  const flat = o.mode === 'flat';
  const parts: string[] = [];
  if (o.shadow) parts.push(`<g transform="translate(7 9)" opacity=".24">${pen.outline('#000000', border)}</g>`);
  if (border) parts.push(pen.outline('#ffffff', border));
  parts.push(flat ? pen.flat(o.flatColor ?? '#17120f') : pen.color());
  const numY = o.letters ? 262 : 222;
  if (o.letters) parts.push(nameBar(o.letters, 112, flat ? '#ffffff' : fill));
  if (o.number !== null && o.number !== undefined) {
    parts.push(shirtNumber(o.number, 200, numY, { fill: flat ? '#ffffff' : fill, outline: flat ? undefined : outline, size: o.letters ? 136 : 148 }));
  }
  return parts.join('');
}

export function shirtSvg(sport: Sport, kit: Kit, o: ShirtOptions): string {
  const pad = (o.border ?? 0) + (o.shadow ? 12 : 0);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${400 + pad * 2} ${430 + pad * 2}">${shirtMarkup(sport, kit, o)}</svg>`;
}
