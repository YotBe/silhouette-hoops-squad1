/**
 * A tiny SVG "pen".
 *
 * Every shape a portrait is made of is either a **mass** (it defines the
 * outline of the figure) or **ink** (detail that sits inside the outline).
 * Keeping the two apart is what makes one drawing usable three ways: full
 * colour, solid silhouette, and die-cut sticker border.
 */

export interface MassOptions {
  /** Draw as a stroke of this width instead of a filled shape. */
  stroke?: number;
  opacity?: number;
}

export interface InkOptions extends MassOptions {
  /** id of a clipPath already registered with `clip`. */
  clip?: string;
  cap?: 'round' | 'butt' | 'square';
  join?: 'round' | 'miter';
}

interface MassRecord {
  d: string;
  stroke: number;
}

const attrs = (pairs: Record<string, string | number | undefined>): string =>
  Object.entries(pairs)
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => ` ${k}="${v}"`)
    .join('');

export class Pen {
  private masses: MassRecord[] = [];
  private out: string[] = [];
  private defs: string[] = [];

  constructor(readonly uid: string) {}

  /** A shape that is part of the figure's outline. */
  mass(d: string, color: string, o: MassOptions = {}): this {
    this.masses.push({ d, stroke: o.stroke ?? 0 });
    return this.paint(d, color, { ...o, cap: 'round', join: 'round' });
  }

  /** Detail drawn on top. Never changes the silhouette. */
  ink(d: string, color: string, o: InkOptions = {}): this {
    return this.paint(d, color, o);
  }

  /** Register a clip region and return its id. */
  clip(name: string, d: string): string {
    const id = `${this.uid}-${name}`;
    this.defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
    return id;
  }

  private paint(d: string, color: string, o: InkOptions): this {
    const isStroke = !!o.stroke;
    this.out.push(
      `<path${attrs({
        d,
        fill: isStroke ? 'none' : color,
        stroke: isStroke ? color : undefined,
        'stroke-width': o.stroke || undefined,
        'stroke-linecap': isStroke ? (o.cap ?? 'round') : undefined,
        'stroke-linejoin': isStroke ? (o.join ?? 'round') : undefined,
        opacity: o.opacity,
        'clip-path': o.clip ? `url(#${o.clip})` : undefined,
      })}/>`,
    );
    return this;
  }

  /** The coloured drawing. */
  color(): string {
    const defs = this.defs.length ? `<defs>${this.defs.join('')}</defs>` : '';
    return defs + this.out.join('');
  }

  /** The same figure as one flat colour. */
  flat(color: string): string {
    return this.masses
      .map(m =>
        m.stroke
          ? `<path d="${m.d}" fill="none" stroke="${color}" stroke-width="${m.stroke}" stroke-linecap="round" stroke-linejoin="round"/>`
          : `<path d="${m.d}" fill="${color}"/>`,
      )
      .join('');
  }

  /** The figure grown outward by `grow` px on every side: a sticker border. */
  outline(color: string, grow: number): string {
    return this.masses
      .map(
        m =>
          `<path d="${m.d}" fill="${m.stroke ? 'none' : color}" stroke="${color}" stroke-width="${m.stroke + grow * 2}" stroke-linecap="round" stroke-linejoin="round"/>`,
      )
      .join('');
  }
}

/* ───────────────────────────── path helpers ───────────────────────────── */

const r1 = (n: number) => Math.round(n * 10) / 10;

export const circle = (cx: number, cy: number, r: number): string =>
  `M${r1(cx - r)} ${r1(cy)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(r * 2)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-r * 2)} 0Z`;

export const ellipse = (cx: number, cy: number, rx: number, ry: number): string =>
  `M${r1(cx - rx)} ${r1(cy)}a${r1(rx)} ${r1(ry)} 0 1 0 ${r1(rx * 2)} 0a${r1(rx)} ${r1(ry)} 0 1 0 ${r1(-rx * 2)} 0Z`;

/** Mirror a path made only of absolute M/L/C/Q/H/V/Z commands. */
export function mirror(d: string): string {
  return d.replace(/([MLCQHVZ])([^MLCQHVZ]*)/g, (_, cmd: string, args: string) => {
    if (cmd === 'Z' || cmd === 'V') return cmd + args;
    const nums = (args.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    if (cmd === 'H') return `H${nums.map(n => r1(400 - n)).join(' ')}`;
    return cmd + nums.map((n, i) => (i % 2 === 0 ? r1(400 - n) : n)).join(' ');
  });
}

/** Draw a left-hand path and its mirror image as one path. */
export const both = (d: string): string => d + mirror(d);

/**
 * A closed blob with a bumpy edge: curls, afros, foam. Deterministic, so a
 * player's hair never changes between renders.
 */
export function bumpy(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  bumps: number,
  depth: number,
  phase = 0,
): string {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < bumps; i++) {
    const a = phase + (i / bumps) * Math.PI * 2;
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let i = 0; i < bumps; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % bumps];
    const mxp = (x1 + x2) / 2;
    const myp = (y1 + y2) / 2;
    const len = Math.hypot(mxp - cx, myp - cy) || 1;
    const ox = mxp + ((mxp - cx) / len) * depth * 2;
    const oy = myp + ((myp - cy) / len) * depth * 2;
    d += `Q${r1(ox)} ${r1(oy)} ${r1(x2)} ${r1(y2)}`;
  }
  return d + 'Z';
}

/* ───────────────────────────── colour helpers ─────────────────────────── */

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const f = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  return [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)];
}

/** Blend two hex colours. `t` = 0 gives `a`, 1 gives `b`. */
export function mix(a: string, b: string, t: number): string {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return (
    '#' +
    A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('')
  );
}

export const shade = (c: string, t: number): string => mix(c, '#1a0b06', t);
export const tint = (c: string, t: number): string => mix(c, '#fff6e8', t);

/** Perceived lightness, 0–1. */
export function luma(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}
