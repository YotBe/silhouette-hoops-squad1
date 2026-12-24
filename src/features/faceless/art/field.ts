import type { Kit } from './kit';
import { hexToRgb, luma, mix } from './pen';

export const INK = '#17120f';
export const CREAM = '#f6f0e3';

/** Flat colours the stickers are slapped onto. */
export const FIELDS = {
  tomato: '#ff5a36',
  cobalt: '#2446d8',
  green: '#1f9d55',
  sun: '#ffc400',
  pink: '#ff7ac6',
  sky: '#49b8ff',
} as const;

const ALL = Object.values(FIELDS) as string[];

const distance = (a: string, b: string): number => {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]);
};

/**
 * A field colour for a kit: never the one before, never close to the shirt.
 * `turn` keeps the colours moving instead of settling on a favourite.
 */
export function fieldFor(kit: Kit, turn: number, previous?: string): string {
  const options = ALL.filter(c => c !== previous);
  const clear = options.filter(c => distance(c, kit.base) > 120 && (!kit.alt || distance(c, kit.alt) > 70));
  const pool = clear.length ? clear : options;
  return pool[turn % pool.length];
}

const isDark = (field: string): boolean => luma(field) < 0.4;

/** Type and lines that sit directly on a field. */
export function onField(field: string) {
  const dark = isDark(field);
  const step = (t: number) => mix(field, dark ? '#ffffff' : INK, t);
  return {
    type: dark ? CREAM : INK,
    onType: dark ? INK : CREAM,
    /** Tone on tone: court lines, and a shade stronger for the prompt. */
    tone: step(0.13),
    ask: step(0.27),
  };
}
