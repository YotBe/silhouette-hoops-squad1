import { BEARD_STYLES, type BeardStyleName } from './beard';
import { shirtNumber } from './digits';
import { drawExtra, drawTattoos, type Extra } from './extras';
import { HAIR_STYLES, type HairStyleName } from './hair';
import { foldColor, type Kit, numberColors, patternMarkup } from './kit';
import { HAIR, type HairColor, SKIN, type SkinTone } from './palette';
import { ellipse, mirror, mix, Pen, shade } from './pen';

export type Sport = 'nba' | 'football';
export type Build = 'slim' | 'regular' | 'big';
export type FaceShape = 'oval' | 'long' | 'round' | 'square';

/** Everything needed to draw one player. */
export interface Look {
  skin: SkinTone;
  hair: HairStyleName;
  hairColor?: HairColor;
  tipColor?: HairColor;
  beard?: BeardStyleName;
  beardColor?: HairColor;
  face?: FaceShape;
  build?: Build;
  extras?: Extra[];
  tattoos?: 1 | 2 | 3;
  /** Captain's armband (football) or arm sleeve (NBA). */
  armband?: string;
}

export interface PortraitSpec {
  sport: Sport;
  look: Look;
  kit: Kit;
  number: number | null;
}

export interface PortraitOptions {
  /** Unique per instance on the page: clip ids are derived from it. */
  uid: string;
  mode?: 'color' | 'flat';
  flatColor?: string;
  /** Width of the die-cut border; 0 for none. */
  border?: number;
  shadow?: boolean;
}

export const PORTRAIT_VIEWBOX = '0 0 400 460';

function facePath(shape: FaceShape = 'oval'): string {
  const [jaw, chin] = { oval: [0, 0], long: [-3, 9], round: [6, -2], square: [8, 3] }[shape];
  const half = (s: 1 | -1) => (x: number) => (s === 1 ? x : 400 - x);
  const R = half(1);
  const L = half(-1);
  return (
    `M${L(262)} 140C${L(262)} 92 ${L(238)} 62 200 62C${R(238)} 62 ${R(262)} 92 ${R(262)} 140` +
    `C${R(262)} 158 ${R(261)} 172 ${R(260)} 182C${R(258 + jaw)} ${210 + chin} ${R(244 + jaw)} ${232 + chin} ${R(228 + jaw)} ${244 + chin}` +
    `C${R(218)} ${252 + chin} 208 ${254 + chin} 200 ${254 + chin}C192 ${254 + chin} ${L(218)} ${252 + chin} ${L(228 + jaw)} ${244 + chin}` +
    `C${L(244 + jaw)} ${232 + chin} ${L(258 + jaw)} ${210 + chin} ${L(260)} 182C${L(261)} 172 ${L(262)} 158 ${L(262)} 140Z`
  );
}

const SPREAD: Record<Build, number> = { slim: -12, regular: 0, big: 14 };

/** Neck, shoulders and arms down to the crop line. */
function torsoPath(build: Build): string {
  const s = SPREAD[build];
  return (
    `M164 278C148 296 ${120 - s * 0.4} 304 ${94 - s} 314C${64 - s} 326 ${48 - s} 352 ${42 - s} 396L${36 - s} 460` +
    `L${364 + s} 460L${358 + s} 396C${352 + s} 352 ${336 + s} 326 ${306 + s} 314C${280 + s * 0.4} 304 252 296 236 278Z`
  );
}

const TANK =
  'M140 298L163 288C166 330 184 354 200 354C216 354 234 330 237 288L260 298C262 340 276 374 302 394L305 460H95L98 394C124 374 138 340 140 298Z';

export function drawPortrait(spec: PortraitSpec, uid: string): Pen {
  const { look, kit, sport } = spec;
  const pen = new Pen(uid);
  const skin = SKIN[look.skin];
  const skinDark = shade(skin, 0.28);
  const hairC = HAIR[look.hairColor ?? 'black'];
  const beardC = HAIR[look.beardColor ?? look.hairColor ?? 'black'];
  const build = look.build ?? 'regular';
  const face = facePath(look.face);
  const torso = torsoPath(build);

  // Hair paints behind and in front of the head through the same pen, so
  // the front half is queued and flushed once the head is down.
  const queued: Array<() => void> = [];
  const front = {
    mass: (...a: Parameters<Pen['mass']>) => (queued.push(() => pen.mass(...a)), front),
    ink: (...a: Parameters<Pen['ink']>) => (queued.push(() => pen.ink(...a)), front),
  } as unknown as Pen;
  HAIR_STYLES[look.hair]({ back: pen, front, c: hairC, tip: HAIR[look.tipColor ?? look.hairColor ?? 'black'], skin });

  /* body */
  const bodyClip = pen.clip('body', torso);
  if (sport === 'football') {
    pen.mass(torso, kit.base);
    if (kit.pattern === 'sleeves') {
      const sleeve = 'M20 460L20 300L128 296C104 330 98 380 100 460Z';
      pen.ink(sleeve + mirror(sleeve), kit.alt ?? '#ffffff', { clip: bodyClip });
    } else {
      patternMarkup(pen, kit, bodyClip, { x: 30, y: 272, w: 340, h: 190 });
    }
    const fold = foldColor(kit.base);
    pen.ink('M112 320C100 350 97 400 101 460M288 320C300 350 303 400 299 460', fold, { stroke: 3, opacity: 0.3, clip: bodyClip });
    pen.ink('M364 300C330 330 306 380 306 460H380Z', '#000000', { opacity: 0.1, clip: bodyClip });
  } else {
    pen.mass(torso, skin);
    pen.ink('M364 300C334 326 312 372 306 460H380Z', skinDark, { opacity: 0.55, clip: bodyClip });
    pen.ink('M96 402C94 422 93 440 94 460M304 402C306 422 307 440 306 460', skinDark, { stroke: 4, opacity: 0.7 });
    if (look.tattoos) drawTattoos(pen, bodyClip, look.tattoos, skin);
  }

  /* neck */
  pen.mass('M167 226V284C167 300 233 300 233 284V226Z', skin);
  pen.ink('M167 236C178 266 222 266 233 236V262C222 288 178 288 167 262Z', skinDark, { opacity: 0.75 });

  /* shirt details that overlap the neck */
  const trim = kit.trim ?? kit.alt ?? mix(kit.base, '#000000', 0.35);
  if (sport === 'football') {
    switch (kit.collar ?? 'crew') {
      case 'v':
        pen.ink('M160 282L200 330L240 282', trim, { stroke: 11, join: 'miter' });
        pen.ink('M166 282L200 322L234 282Z', skin);
        pen.ink('M166 282L200 322L234 282C222 298 178 298 166 282Z', skinDark, { opacity: 0.35 });
        break;
      case 'polo':
        pen.ink('M170 286L200 326L230 286Z', skin);
        pen.ink('M164 270L150 296L186 322L200 304L168 280Z' + mirror('M164 270L150 296L186 322L200 304L168 280Z'), trim);
        break;
      case 'popped':
        pen.mass('M168 292L146 236L132 250L142 300L200 330L258 300L268 250L254 236L232 292L200 312Z', trim);
        pen.ink('M146 236L168 292L200 312L232 292L254 236', shade(trim, 0.4), { stroke: 3, opacity: 0.5 });
        break;
      default:
        pen.ink('M160 281C168 309 232 309 240 281', trim, { stroke: 11, cap: 'butt' });
    }
    if (look.armband) {
      pen.ink(`M${300} 402L372 388L376 424L302 438Z`, look.armband, { clip: bodyClip });
      pen.ink(`M${300} 404L372 390M302 436L376 422`, shade(look.armband, 0.5), { stroke: 2, opacity: 0.4, clip: bodyClip });
    }
  } else {
    pen.mass(TANK, kit.base);
    const tank = pen.clip('tank', TANK);
    patternMarkup(pen, kit, tank, { x: 95, y: 286, w: 210, h: 176 });
    pen.ink('M163 288C166 330 184 354 200 354C216 354 234 330 237 288', trim, { stroke: 9, cap: 'butt' });
    pen.ink('M140 298C138 340 124 374 98 394M260 298C262 340 276 374 302 394', trim, { stroke: 9, cap: 'butt' });
    pen.ink('M270 330C280 360 290 380 306 396V460H266C274 420 274 370 270 330Z', '#000000', { opacity: 0.1, clip: tank });
    if (look.armband) {
      pen.ink('M302 356C326 344 350 344 376 352V460H305Z', look.armband, { clip: bodyClip });
      pen.ink('M302 362C326 350 350 350 376 358', shade(look.armband, 0.5), { stroke: 3, opacity: 0.4, clip: bodyClip });
    }
  }

  /* head */
  pen.mass(ellipse(135, 170, 11, 19), skin).mass(ellipse(265, 170, 11, 19), skin);
  pen.ink(ellipse(135, 171, 5, 11), skinDark, { opacity: 0.7 }).ink(ellipse(265, 171, 5, 11), skinDark, { opacity: 0.8 });
  pen.mass(face, skin);
  const faceClip = pen.clip('face', face);
  pen.ink('M232 60C252 104 252 160 236 200C228 222 216 240 204 256H300V60Z', skinDark, { opacity: 0.3, clip: faceClip });
  pen.ink('M201 150C204 166 212 180 213 189C210 196 200 198 191 195C200 192 204 184 201 150Z', skinDark, { opacity: 0.42 });

  BEARD_STYLES[look.beard ?? 'none']({ pen, c: beardC, skin });
  queued.forEach(run => run());
  look.extras?.forEach(e => drawExtra(pen, e, skin, hairC));
  return pen;
}

const numberSvg = (spec: PortraitSpec): string => {
  if (spec.number === null) return '';
  const { fill, outline } = numberColors(spec.kit);
  return spec.sport === 'football'
    ? shirtNumber(spec.number, 200, 396, { fill, outline, size: 62 })
    : shirtNumber(spec.number, 200, 414, { fill, outline, size: 58 });
};

/** Inner markup (no <svg> wrapper) for a portrait. */
export function portraitMarkup(spec: PortraitSpec, o: PortraitOptions): string {
  const pen = drawPortrait(spec, o.uid);
  const border = o.border ?? 0;
  const parts: string[] = [];
  if (o.shadow) parts.push(`<g transform="translate(7 9)" opacity=".24">${pen.outline('#000000', border)}</g>`);
  if (border) parts.push(pen.outline('#ffffff', border));
  if (o.mode === 'flat') parts.push(pen.flat(o.flatColor ?? '#17120f'));
  else parts.push(pen.color(), numberSvg(spec));
  return parts.join('');
}

export function portraitSvg(spec: PortraitSpec, o: PortraitOptions): string {
  const pad = (o.border ?? 0) + (o.shadow ? 12 : 0);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad - 10} ${400 + pad * 2} ${470 + pad * 2}">` +
    portraitMarkup(spec, o) +
    `</svg>`
  );
}
