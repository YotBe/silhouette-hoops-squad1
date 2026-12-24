/** Block shirt digits as centre-line strokes in a 30 × 50 box. */
const GLYPHS: Record<string, string> = {
  '0': 'M6 0H24L30 6V44L24 50H6L0 44V6Z',
  '1': 'M5 9L16 0V50M4 50H28',
  '2': 'M0 13V6L6 0H24L30 6V18L0 43V50H30',
  '3': 'M0 11V6L6 0H24L30 6V19L24 25H11M24 25L30 31V44L24 50H6L0 44V39',
  '4': 'M23 50V0H20L0 33V36H30',
  '5': 'M29 0H1V21H24L30 27V44L24 50H6L0 44V40',
  '6': 'M30 11V6L24 0H6L0 6V44L6 50H24L30 44V28L24 22H0',
  '7': 'M0 0H30V7L11 50',
  '8': 'M6 0H24L30 6V19L24 25L30 31V44L24 50H6L0 44V31L6 25L0 19V6ZM6 25H24',
  '9': 'M0 39V44L6 50H24L30 44V6L24 0H6L0 6V22L6 28H30',
};

const WIDTH: Record<string, number> = { '1': 30 };
const GAP = 15;

export interface NumberOptions {
  fill: string;
  outline?: string;
  /** Height of the digits in px. */
  size: number;
  /** Stroke weight in glyph units. */
  weight?: number;
}

/** Shirt number centred on (cx, cy). */
export function shirtNumber(value: string | number, cx: number, cy: number, o: NumberOptions): string {
  const chars = String(value).split('');
  const total = chars.reduce((w, c) => w + (WIDTH[c] ?? 30), 0) + GAP * (chars.length - 1);
  const k = o.size / 50;
  const weight = o.weight ?? 11;
  let x = -total / 2;
  const glyphs = chars
    .map(c => {
      const g = `<path transform="translate(${x} -25)" d="${GLYPHS[c] ?? ''}"/>`;
      x += (WIDTH[c] ?? 30) + GAP;
      return g;
    })
    .join('');
  const layer = (color: string, w: number) =>
    `<g fill="none" stroke="${color}" stroke-width="${w}" stroke-linejoin="miter" stroke-linecap="butt">${glyphs}</g>`;
  return (
    `<g transform="translate(${cx} ${cy}) scale(${Math.round(k * 1000) / 1000})">` +
    (o.outline ? layer(o.outline, weight + 7) : '') +
    layer(o.fill, weight) +
    `</g>`
  );
}
