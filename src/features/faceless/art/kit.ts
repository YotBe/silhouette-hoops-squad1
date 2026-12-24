import { mix, Pen, luma } from './pen';

/**
 * Kits are described by colour and pattern only. No crests, sponsors or brand
 * marks: the colours do the talking.
 */
export type KitPattern =
  | 'plain'
  | 'stripes'
  | 'hoops'
  | 'checks'
  | 'sash'
  | 'halves'
  | 'diagonal'
  | 'centre'
  | 'band'
  | 'pinstripes'
  | 'sleeves'
  | 'sides'
  | 'yoke';

export type Collar = 'crew' | 'v' | 'polo' | 'popped';

export interface Kit {
  base: string;
  /** Second colour, used by the pattern. */
  alt?: string;
  /** Collar, cuffs and piping. */
  trim?: string;
  /** Number colour; its outline is `trim` or `alt` when that contrasts. */
  num?: string;
  numOutline?: string;
  pattern?: KitPattern;
  collar?: Collar;
}

/** Bands laid over the shirt, clipped to it. `s` scales them for small shirts. */
export function patternMarkup(pen: Pen, kit: Kit, clip: string, box: { x: number; y: number; w: number; h: number }): void {
  const alt = kit.alt ?? '#ffffff';
  const { x, y, w, h } = box;
  const cx = x + w / 2;
  const rect = (rx: number, ry: number, rw: number, rh: number) =>
    `M${rx} ${ry}h${rw}v${rh}h${-rw}Z`;
  switch (kit.pattern) {
    case 'stripes': {
      const n = 9;
      const sw = w / n;
      let d = '';
      for (let i = 0; i < n; i += 2) d += rect(Math.round((x + i * sw) * 10) / 10, y, Math.round(sw * 10) / 10, h);
      pen.ink(d, alt, { clip });
      break;
    }
    case 'hoops': {
      const n = 8;
      const sh = h / n;
      let d = '';
      for (let i = 1; i < n; i += 2) d += rect(x, y + i * sh, w, sh);
      pen.ink(d, alt, { clip });
      break;
    }
    case 'checks': {
      const s = w / 8;
      let d = '';
      for (let r = 0; r * s < h; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2 === 0) d += rect(x + c * s, y + r * s, s, s);
      pen.ink(d, alt, { clip });
      break;
    }
    case 'sash':
      pen.ink(`M${x + w * 0.2} ${y}L${x + w * 0.42} ${y}L${x + w} ${y + h * 0.86}L${x + w} ${y + h * 1.2}Z`, alt, { clip });
      break;
    case 'halves':
      pen.ink(rect(cx, y, w / 2, h), alt, { clip });
      break;
    case 'diagonal':
      pen.ink(`M${x} ${y}H${x + w}L${x} ${y + h}Z`, alt, { clip });
      break;
    case 'centre':
      pen.ink(rect(cx - w * 0.15, y, w * 0.3, h), alt, { clip });
      break;
    case 'band':
      pen.ink(rect(x, y + h * 0.44, w, h * 0.34), alt, { clip });
      break;
    case 'pinstripes': {
      let d = '';
      for (let i = 1; i < 15; i++) d += rect(x + (w / 15) * i - 1, y, 2.4, h);
      pen.ink(d, alt, { clip, opacity: 0.6 });
      break;
    }
    case 'sides':
      pen.ink(rect(x, y, w * 0.2, h) + rect(x + w * 0.8, y, w * 0.2, h), alt, { clip });
      break;
    case 'yoke':
      pen.ink(rect(x, y, w, h * 0.3), alt, { clip });
      break;
    default:
      break;
  }
}

/** Number colour that is always legible on the shirt. */
export function numberColors(kit: Kit): { fill: string; outline?: string } {
  const patterned = kit.pattern && ['stripes', 'checks', 'halves', 'hoops', 'centre', 'diagonal', 'band'].includes(kit.pattern);
  const fill = kit.num ?? (luma(kit.base) > 0.55 ? '#17120f' : '#ffffff');
  const outline = kit.numOutline ?? (patterned ? (luma(fill) > 0.55 ? '#17120f' : '#ffffff') : undefined);
  return { fill, outline };
}

export const foldColor = (base: string): string => mix(base, '#000000', 0.55);
