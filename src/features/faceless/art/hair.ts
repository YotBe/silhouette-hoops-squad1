import { bumpy, both, circle, mirror, mix, Pen, shade, tint } from './pen';

/**
 * Hair is the main thing that tells one faceless player from another, so each
 * style is hand-drawn. A style paints on two layers: `back` sits behind the
 * head, `front` sits on top of it.
 */
export interface HairContext {
  back: Pen;
  front: Pen;
  /** Main hair colour. */
  c: string;
  /** Dyed tips or top, when they differ from the base. */
  tip: string;
  skin: string;
}

type HairStyle = (h: HairContext) => void;

/** Hairline shared by most short cuts. */
const HAIRLINE = 'C262 150 259 147 257 142C257 124 251 110 241 105C222 98 178 98 159 105C149 110 143 124 143 142C141 147 138 150 136 152Z';

const CAP = `M136 152C131 92 158 52 200 52C242 52 269 92 264 152${HAIRLINE}`;
const FADE_SIDES = `M136 156C131 122 136 94 148 80L252 80C264 94 269 122 264 156${HAIRLINE}`;
const FADE_TOP = 'M143 114C138 76 164 44 200 44C236 44 262 76 257 114C252 107 247 105 241 104C222 97 178 97 159 104C153 105 148 107 143 114Z';

/** Shaved or faded sides: hair colour thinned by the skin beneath it. */
const sides = (h: HairContext, density = 0.5) =>
  h.front.ink(FADE_SIDES, mix(h.skin, h.c, density));

const lines = (pen: Pen, ds: string[], color: string, w: number, opacity = 1) =>
  ds.forEach(d => pen.ink(d, color, { stroke: w, opacity }));

/** Rounded strands, used for dreads, twists and braids. */
const strands = (pen: Pen, ds: string[], h: HairContext, w: number, tips?: string[]) => {
  const edge = shade(h.c, 0.6);
  const glint = tint(h.c, 0.4);
  ds.forEach((d, i) => {
    pen.mass(d, edge, { stroke: w + 2 });
    pen.ink(d, h.c, { stroke: w - 1 });
    if (tips?.[i]) pen.ink(tips[i], h.tip, { stroke: w - 1 });
    pen.ink(d, glint, { stroke: 1.8, opacity: 0.4 });
  });
};

const curls = (pen: Pen, pts: Array<[number, number, number]>, h: HairContext, color = h.c) => {
  pts.forEach(([x, y, r]) => pen.mass(circle(x, y, r), color));
  pts.forEach(([x, y, r]) =>
    pen.ink(
      `M${x - r * 0.55} ${y - r * 0.1}C${x - r * 0.4} ${y - r * 0.75} ${x + r * 0.35} ${y - r * 0.75} ${x + r * 0.5} ${y - r * 0.05}`,
      tint(color, 0.22),
      { stroke: 2.4, opacity: 0.5 },
    ),
  );
};

const CURLY_TOP: Array<[number, number, number]> = [
  [152, 96, 15], [250, 98, 14], [160, 76, 17], [243, 77, 17], [178, 60, 18], [226, 60, 18], [202, 54, 19],
  [172, 88, 16], [198, 80, 18], [224, 86, 17], [184, 102, 11], [212, 101, 12], [160, 106, 10], [238, 105, 10],
];

const LONG_BACK = (len: number, flare: number) =>
  `M128 150C118 78 150 40 200 40C250 40 282 78 272 150C276 ${150 + len * 0.4} ${276 + flare} ${150 + len * 0.7} ${280 + flare} ${150 + len}C${250 + flare} ${166 + len} ${150 - flare} ${166 + len} ${120 - flare} ${150 + len}C${124 - flare} ${150 + len * 0.7} 124 ${150 + len * 0.4} 128 150Z`;

/** Centre-parted lengths falling either side of the face. */
const curtain = (len: number, inset = 0) =>
  both(
    `M202 42C154 38 121 80 122 140C121 ${140 + len * 0.4} ${117 + inset} ${140 + len * 0.7} ${115 + inset} ${140 + len}` +
      `C${130 + inset} ${141 + len} ${142 + inset} ${126 + len} ${146 + inset} ${104 + len}C146 ${150 + len * 0.2} 143 170 146 156C150 130 174 118 204 95Z`,
  );

export const HAIR_STYLES = {
  bald: h => {
    h.front.ink('M160 92C168 76 184 70 200 70', tint(h.skin, 0.5), { stroke: 7, opacity: 0.35 });
  },

  shaved: h => {
    h.front.ink(CAP, mix(h.skin, h.c, 0.34));
    h.front.ink('M168 82C176 74 188 70 200 70', tint(h.skin, 0.5), { stroke: 6, opacity: 0.25 });
  },

  buzz: h => {
    h.front.mass(CAP, mix(h.skin, h.c, 0.8));
  },

  short: h => {
    h.front.mass(CAP, h.c);
    h.front.ink('M160 76C172 64 190 60 208 61', tint(h.c, 0.3), { stroke: 5, opacity: 0.35 });
  },

  fade: h => {
    sides(h);
    h.front.mass(FADE_TOP, h.c);
    h.front.ink('M164 70C174 60 190 55 206 56', tint(h.c, 0.3), { stroke: 5, opacity: 0.3 });
  },

  waves: h => {
    sides(h, 0.62);
    h.front.mass(FADE_TOP, h.c);
    lines(
      h.front,
      ['M156 92C176 80 224 80 244 92', 'M158 80C178 66 222 66 242 80', 'M168 68C184 56 216 56 232 68'],
      tint(h.c, 0.3), 2.4, 0.5,
    );
  },

  crop: h => {
    h.front.mass(
      'M135 158C125 96 154 42 204 42C250 42 275 94 265 158C261 152 258 144 257 134C255 122 251 116 245 112L233 122L222 111L208 123L196 111L182 123L170 111L158 121C150 125 145 132 143 142C142 150 139 156 135 158Z',
      h.c,
    );
    lines(h.front, ['M160 90C170 76 182 68 196 64', 'M206 92C212 80 222 72 236 70', 'M182 98C188 86 198 78 208 74'], tint(h.c, 0.35), 3, 0.45);
  },

  sidepart: h => {
    h.front.mass(
      'M135 158C122 100 146 44 200 40C254 37 281 84 265 158C260 150 257 140 256 128C252 116 246 110 238 106C206 114 174 106 163 86C160 104 148 120 144 142C142 150 139 156 135 158Z',
      h.c,
    );
    lines(h.front, ['M172 80C190 94 220 98 244 94', 'M182 66C202 80 232 84 254 82', 'M200 54C220 62 244 66 258 72'], tint(h.c, 0.35), 3, 0.42);
  },

  quiff: h => {
    h.front.mass(
      'M135 158C126 114 132 84 148 68C156 34 206 18 248 34C274 44 280 78 271 106C268 126 268 142 265 158C260 150 257 140 256 126C252 114 246 110 236 108C210 114 184 112 166 101C154 112 146 126 143 142C142 150 139 156 135 158Z',
      h.c,
    );
    lines(h.front, ['M168 92C172 64 196 46 230 46', 'M188 98C194 76 216 60 248 60', 'M210 102C218 86 236 76 258 76'], tint(h.c, 0.35), 3.2, 0.45);
  },

  slick: h => {
    h.front.mass(
      'M135 160C122 96 152 44 200 44C248 44 278 96 265 160C260 152 258 142 257 130C252 106 236 95 214 91L200 97L186 91C164 95 148 106 143 130C142 142 140 152 135 160Z',
      h.c,
    );
    lines(h.front, ['M160 102C164 78 178 60 196 52', 'M178 93C180 76 188 62 200 54', 'M222 93C220 76 214 62 206 54', 'M240 102C236 80 226 64 212 54', 'M148 118C150 92 162 72 178 60', 'M252 118C250 92 240 72 224 60'], tint(h.c, 0.4), 2.4, 0.4);
  },

  spiky: h => {
    h.front.mass(
      'M135 158C128 122 130 98 138 82L132 58L154 62L156 34L178 48L194 24L208 46L230 28L234 52L258 44L254 68L272 74L263 92C271 112 270 138 265 158C260 150 257 140 256 128C252 116 246 112 240 110L226 119L214 108L200 119L186 108L172 119L160 110C150 114 145 128 143 142C142 150 139 156 135 158Z',
      h.c,
    );
    lines(h.front, ['M166 90L174 62', 'M192 88L196 52', 'M218 88L226 56', 'M240 94L250 68'], tint(h.c, 0.35), 3, 0.4);
  },

  curtains: h => {
    h.front.mass(
      'M133 172C120 104 148 42 200 42C252 42 280 104 267 172C261 162 258 148 257 134C252 110 230 92 203 74C174 90 150 110 144 134C142 150 139 162 133 172Z',
      h.c,
    );
    lines(h.front, ['M196 72C172 80 154 96 146 118', 'M208 72C232 82 248 98 255 120', 'M188 58C166 64 148 80 140 104', 'M212 58C236 64 254 82 261 106'], tint(h.c, 0.4), 2.8, 0.45);
  },

  curlyTop: h => {
    sides(h);
    curls(h.front, CURLY_TOP, h);
  },

  /** Curls with bleached ends. */
  curlyTips: h => {
    sides(h);
    curls(h.front, CURLY_TOP, h);
    curls(h.front, [[160, 74, 13], [178, 58, 14], [202, 50, 15], [226, 58, 14], [243, 75, 13], [190, 74, 12], [216, 74, 12]], h, h.tip);
  },

  afroS: h => {
    h.back.mass(bumpy(200, 116, 80, 70, 24, 2.4), h.c);
    h.front.mass(`M137 152C132 96 156 52 200 52C244 52 268 96 263 152${HAIRLINE}`, h.c);
    h.front.ink('M150 82C164 62 186 54 210 56', tint(h.c, 0.3), { stroke: 6, opacity: 0.28 });
  },

  afroM: h => {
    h.back.mass(bumpy(200, 112, 102, 92, 28, 2.6), h.c);
    h.front.mass(`M137 152C130 92 154 40 200 40C246 40 270 92 263 152${HAIRLINE}`, h.c);
    h.front.ink('M124 84C140 52 170 34 206 34', tint(h.c, 0.3), { stroke: 8, opacity: 0.25 });
  },

  afroL: h => {
    h.back.mass(bumpy(200, 116, 132, 112, 34, 3), h.c);
    h.front.mass(`M137 152C128 90 150 30 200 30C250 30 272 90 263 152${HAIRLINE}`, h.c);
    h.front.ink('M96 84C114 44 152 22 200 20', tint(h.c, 0.3), { stroke: 9, opacity: 0.25 });
  },

  bigCurls: h => {
    h.back.mass(bumpy(200, 142, 126, 116, 19, 9), h.c);
    h.front.mass('M133 166C120 96 150 40 200 40C250 40 280 96 267 166C262 156 259 146 256 136C246 142 238 134 236 124C226 132 214 130 208 120C200 130 186 130 180 120C172 130 158 130 154 120C150 134 144 146 141 154C139 160 136 164 133 166Z', h.c);
    const loops: Array<[number, number, number]> = [
      [104, 96, 17], [92, 136, 18], [98, 178, 17], [112, 214, 16], [126, 62, 18], [160, 40, 18], [200, 32, 18], [240, 40, 18],
      [274, 62, 18], [296, 96, 17], [308, 136, 18], [302, 178, 17], [288, 214, 16], [150, 78, 16], [184, 66, 17], [220, 66, 17], [252, 80, 16], [170, 100, 13], [204, 98, 14], [236, 104, 12],
    ];
    loops.forEach(([x, y, r]) =>
      h.front.ink(`M${x - r * 0.6} ${y}C${x - r * 0.5} ${y - r * 0.8} ${x + r * 0.4} ${y - r * 0.8} ${x + r * 0.55} ${y}`, x < 128 || x > 272 || y < 50 ? tint(h.c, 0.3) : tint(h.c, 0.25), { stroke: 3, opacity: 0.55 }),
    );
  },

  curlyMid: h => {
    h.back.mass(bumpy(200, 126, 88, 82, 17, 6), h.c);
    h.front.mass('M134 164C122 98 150 44 200 44C250 44 278 98 266 164C261 154 258 144 256 134C248 138 240 132 238 122C228 128 216 126 210 116C202 126 190 126 182 116C174 126 164 128 158 120C152 130 146 142 142 152C140 158 137 162 134 164Z', h.c);
    curls(h.front, [[152, 78, 15], [176, 60, 17], [204, 54, 17], [232, 64, 16], [252, 86, 14], [166, 98, 13], [194, 88, 15], [222, 94, 14], [244, 110, 10]], h);
  },

  /** Curls down to the collar. */
  curlyLong: h => {
    h.back.mass(bumpy(200, 150, 98, 108, 18, 8), h.c);
    h.back.mass(bumpy(200, 226, 92, 60, 14, 8), h.c);
    h.front.mass('M133 178C118 98 148 42 200 42C252 42 282 98 267 178C261 164 258 148 255 136C246 140 238 132 236 122C226 130 214 128 208 118C200 128 188 128 180 118C172 128 160 130 155 122C150 136 144 150 141 162C139 170 136 176 133 178Z', h.c);
    curls(h.front, [[150, 80, 14], [174, 60, 16], [204, 54, 17], [234, 66, 16], [252, 90, 13], [168, 98, 12], [196, 88, 14], [224, 94, 13]], h);
    [[116, 168], [112, 204], [120, 240], [284, 168], [288, 204], [280, 240]].forEach(([x, y]) =>
      h.back.ink(`M${x - 9} ${y}C${x - 7} ${y - 13} ${x + 7} ${y - 13} ${x + 9} ${y}`, tint(h.c, 0.25), { stroke: 3, opacity: 0.5 }),
    );
  },

  flattop: h => {
    sides(h, 0.7);
    h.front.mass('M142 116L136 46Q136 36 146 36L254 36Q264 36 264 46L258 116C252 108 247 106 241 105C222 98 178 98 159 105C153 106 148 108 142 116Z', h.c);
    h.front.ink('M146 45L254 45', tint(h.c, 0.3), { stroke: 4, opacity: 0.35 });
  },

  hightop: h => {
    sides(h, 0.6);
    h.front.mass('M144 116L128 14Q128 4 138 4L262 4Q272 4 272 14L256 116C252 108 247 106 241 105C222 98 178 98 159 105C153 106 148 108 144 116Z', h.c);
    h.front.ink('M140 14L260 14', tint(h.c, 0.3), { stroke: 5, opacity: 0.35 });
  },

  mohawk: h => {
    h.front.ink(FADE_SIDES, mix(h.skin, h.c, 0.4));
    h.front.mass('M157 114C148 84 150 58 162 44L166 24L180 33L190 12L204 28L218 13L225 33L240 28L239 48C251 64 252 88 243 114C226 103 174 103 157 114Z', h.c);
    h.front.ink('M166 90C160 66 164 50 170 44L172 30L183 40L191 20L204 36L217 21L223 41L234 36L232 52C240 66 242 80 236 92C216 78 186 78 166 90Z', h.tip);
    lines(h.front, ['M176 100C172 76 176 58 184 44', 'M194 98C190 74 194 54 200 40', 'M210 98C212 76 212 58 214 44', 'M226 102C230 80 228 62 226 50'], shade(h.tip, 0.4), 2.4, 0.5);
  },

  /** A narrow strip, clean sides. */
  strip: h => {
    h.front.ink(CAP, mix(h.skin, h.c === h.tip ? '#1c1411' : h.c, 0.3));
    h.front.mass('M176 110C168 78 172 40 184 32C192 26 208 26 216 32C228 40 232 78 224 110C212 103 188 103 176 110Z', h.tip);
    lines(h.front, ['M188 98C184 74 188 52 194 40', 'M202 96C202 74 204 54 204 40', 'M214 98C216 76 214 56 212 44'], shade(h.tip, 0.4), 2.2, 0.45);
  },

  frohawk: h => {
    sides(h, 0.42);
    h.front.mass('M160 116C140 88 146 52 156 40C160 22 180 20 188 24C196 12 214 14 220 24C234 20 248 30 248 46C258 62 256 94 240 116C222 104 178 104 160 116Z', h.c);
    curls(h.front, [[164, 52, 12], [186, 40, 13], [210, 38, 13], [234, 50, 12], [172, 78, 11], [198, 64, 13], [224, 76, 11]], h);
  },

  fauxhawk: h => {
    sides(h, 0.72);
    h.front.mass('M150 114C140 80 152 56 170 48L178 30L192 40L204 22L214 40L230 32L234 52C250 62 258 84 250 114C240 106 226 102 200 102C174 102 160 106 150 114Z', h.c);
    lines(h.front, ['M176 92L184 56', 'M198 90L202 44', 'M220 92L220 54'], tint(h.c, 0.4), 3, 0.45);
  },

  cornrows: h => {
    [[148, 168], [160, 176]].forEach(([x, y]) => {
      const d = `M${x} ${y}C${x - 10} ${y + 34} ${x - 8} ${y + 72} ${x - 2} ${y + 104}`;
      h.back.mass(d, h.c, { stroke: 11 }).mass(mirror(d), h.c, { stroke: 11 });
    });
    h.front.mass(CAP, h.c);
    const rows = [-3, -2, -1, 0, 1, 2, 3].map(
      i => `M${200 + i * 13.5} ${101 + Math.abs(i) * 1.4}C${200 + i * 16} 84 ${200 + i * 15} 66 ${200 + i * 9} 53`,
    );
    lines(h.front, rows, h.skin, 2.8, 0.75);
    lines(h.front, [both('M149 118C145 104 148 84 160 70'), both('M143 140C139 122 140 104 146 90')], h.skin, 2.6, 0.6);
  },

  braidsBack: h => {
    [[144, 158], [156, 168], [168, 176]].forEach(([x, y], i) => {
      const d = `M${x} ${y}C${x - 16 + i * 4} ${y + 44} ${x - 18 + i * 4} ${y + 96} ${x - 8} ${y + 142}`;
      h.back.mass(d, h.c, { stroke: 12 }).mass(mirror(d), h.c, { stroke: 12 });
      lines(h.back, [d, mirror(d)], tint(h.c, 0.25), 1.8, 0.4);
    });
    HAIR_STYLES.cornrows(h);
  },

  dreadsTop: h => {
    sides(h, 0.6);
    h.front.mass(FADE_TOP, h.c);
    const ks = [6, -6, 5, -5, 4, -4, 3, -3, 2, -2, 1, -1, 0];
    const curve = (k: number): number[] => {
      const a = Math.abs(k);
      const s = Math.sign(k);
      return [200 + k * 6, 58, 200 + k * 16, 36 + a * 2, 200 + k * 19 + s * 5, 68 + a * 8, 200 + k * 15 + s * 8, 104 + a * 11];
    };
    const at = (c: number[], t: number): [number, number] => {
      const u = 1 - t;
      const f = (i: number) => u * u * u * c[i] + 3 * u * u * t * c[i + 2] + 3 * u * t * t * c[i + 4] + t * t * t * c[i + 6];
      return [Math.round(f(0) * 10) / 10, Math.round(f(1) * 10) / 10];
    };
    const curves = ks.map(curve);
    strands(
      h.front,
      curves.map(c => `M${c[0]} ${c[1]}C${c.slice(2).join(' ')}`),
      h,
      14,
      h.tip !== h.c ? curves.map(c => `M${at(c, 0.8).join(' ')}L${at(c, 1).join(' ')}`) : undefined,
    );
  },

  dreadsLong: h => {
    const backs = [0, 1, 2, 3].flatMap(i => {
      const x = 150 - i * 9;
      const d = `M${x} ${110 - i * 6}C${x - 26} ${170} ${x - 22} ${236} ${x - 12 + i * 2} ${296 - i * 12}`;
      return [d, mirror(d)];
    });
    strands(h.back, backs, h, 16);
    h.front.mass(CAP, h.c);
    const front = [-4, -3, -2, 2, 3, 4].map(k => {
      const s = Math.sign(k);
      const a = Math.abs(k);
      return `M${200 + k * 6} 56C${200 + k * 20} 62 ${200 + s * (54 + a * 5)} 110 ${200 + s * (62 + a * 5)} ${150 + a * 22}`;
    });
    strands(h.front, front, h, 14);
  },

  twists: h => {
    sides(h);
    const ds = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].flatMap(k => {
      const a = Math.abs(k);
      return [
        `M${200 + k * 9.5} ${100}C${200 + k * 12} 82 ${200 + k * 15} 66 ${200 + k * 16} ${42 + a * 6}`,
        ...(a < 5 ? [`M${204 + k * 10} ${104}C${206 + k * 11} 96 ${206 + k * 13} 86 ${206 + k * 13.5} ${72 + a * 4}`] : []),
      ];
    });
    h.front.mass(FADE_TOP, h.c);
    strands(h.front, ds, h, 13, h.tip !== h.c ? [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map(k => {
      const a = Math.abs(k);
      return `M${200 + k * 15.6} ${54 + a * 5}L${200 + k * 16} ${42 + a * 6}`;
    }) : undefined);
  },

  /** Wild vertical growth: Elfrid Payton. */
  pineapple: h => {
    sides(h, 0.6);
    const ds = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map(k => {
      const a = Math.abs(k);
      return `M${200 + k * 9} 102C${200 + k * 14} 66 ${200 + k * 20} 36 ${200 + k * 25} ${2 + a * 9}`;
    });
    h.front.mass(FADE_TOP, h.c);
    strands(h.front, ds, h, 17);
  },

  longStraight: h => {
    h.back.mass(LONG_BACK(150, 0), h.c);
    h.front.mass(curtain(130), h.c);
    lines(h.front, [both('M190 66C160 76 140 110 137 150C136 186 132 220 128 250'), both('M182 62C152 68 133 100 131 146')], tint(h.c, 0.35), 2.6, 0.4);
  },

  longWavy: h => {
    h.back.mass(
      'M126 150C112 74 150 36 200 36C250 36 288 74 274 150C290 176 274 196 288 220C300 244 284 262 292 288C270 306 246 300 236 292L164 292C154 300 130 306 108 288C116 262 100 244 112 220C126 196 110 176 126 150Z',
      h.c,
    );
    h.front.mass(both('M204 56C156 44 124 82 126 136C116 160 130 180 118 204C112 226 124 238 118 262C134 256 142 240 140 218C150 200 142 184 147 166C148 138 162 110 206 76Z'), h.c);
    lines(h.front, [both('M190 66C160 74 140 106 138 142C130 166 138 184 130 206'), both('M178 58C150 66 132 96 131 134')], tint(h.c, 0.35), 2.8, 0.42);
  },

  bob: h => {
    h.back.mass(LONG_BACK(76, -6), h.c);
    h.front.mass(curtain(82), h.c);
    lines(h.front, [both('M190 66C160 76 140 110 137 150C136 172 133 190 130 204'), both('M182 62C152 68 133 100 131 146')], tint(h.c, 0.35), 2.6, 0.42);
  },

  shaggy: h => {
    h.back.mass(
      'M124 150C108 74 148 34 200 34C252 34 292 74 276 150C292 178 282 206 296 240L272 236L276 268L248 252L240 270L160 270L152 252L124 268L128 236L104 240C118 206 108 178 124 150Z',
      h.c,
    );
    h.front.mass(
      'M124 214C104 120 134 36 200 36C266 36 296 120 276 214L264 186L258 160C254 138 248 126 240 116L230 134L218 112L202 128L190 108L176 130L164 114C152 128 146 144 142 160L136 186Z',
      h.c,
    );
    lines(h.front, ['M152 100C160 76 176 60 196 52', 'M214 54C234 60 250 78 256 102', 'M186 92C190 76 198 64 206 58', 'M136 150C134 120 142 92 156 76', 'M264 150C266 120 258 92 246 78'], tint(h.c, 0.35), 3, 0.45);
  },

  mullet: h => {
    h.back.mass('M130 140C122 78 154 44 200 44C246 44 278 78 270 140C276 180 280 220 284 262L264 254L254 272L146 272L136 254L116 262C120 220 124 180 130 140Z', h.c);
    h.front.mass(
      'M130 176C116 104 146 42 202 42C256 42 284 104 270 176C264 168 259 154 257 136C254 122 249 116 243 112C226 120 206 116 190 104C182 114 168 120 157 120C149 128 145 138 143 148C141 160 137 170 130 176Z',
      h.c,
    );
    lines(h.front, ['M190 96C196 78 212 64 234 60', 'M206 104C216 86 234 76 252 78', 'M150 112C154 88 168 68 188 58'], tint(h.c, 0.35), 3, 0.42);
  },

  bun: h => {
    h.back.mass(circle(200, 36, 25), h.c);
    h.back.ink('M184 34C190 22 210 22 216 34', tint(h.c, 0.35), { stroke: 3, opacity: 0.5 });
    HAIR_STYLES.slick(h);
  },

  topknot: h => {
    h.back.mass(circle(200, 32, 22), h.c);
    sides(h, 0.55);
    h.front.mass('M148 112C140 74 164 42 200 42C236 42 260 74 252 112C246 100 234 94 214 92L200 97L186 92C166 94 154 100 148 112Z', h.c);
    lines(h.front, ['M164 98C168 76 182 58 198 50', 'M184 93C186 76 192 62 200 52', 'M216 93C214 76 208 62 202 52', 'M236 98C232 76 218 58 204 50'], tint(h.c, 0.4), 2.4, 0.42);
  },

  ponytail: h => {
    h.back.mass('M222 208C250 214 286 236 290 292C280 306 262 306 248 298C252 268 244 242 222 232Z', h.c);
    lines(h.back, ['M240 226C264 240 274 262 274 292', 'M236 236C254 250 262 270 262 292'], tint(h.c, 0.4), 3, 0.5);
    HAIR_STYLES.slick(h);
  },

  /** The divine ponytail: short curls in front, a thin braid behind. */
  ratTail: h => {
    h.back.mass('M254 196C276 214 284 250 274 292', h.c, { stroke: 12 });
    HAIR_STYLES.curlyMid(h);
  },

  halfMoon: h => {
    h.front.ink(CAP, mix(h.skin, h.c, 0.22));
    h.front.mass('M164 113C166 74 234 74 236 113C222 124 178 124 164 113Z', h.c);
  },

  mop: h => {
    h.front.mass(
      'M126 206C106 122 136 36 200 36C264 36 294 122 274 206C265 200 260 182 258 162C255 146 249 138 241 135C216 146 184 144 162 132C152 138 145 148 142 164C140 184 135 202 126 206Z',
      h.c,
    );
    lines(h.front, ['M164 122C168 90 184 66 210 54', 'M190 132C194 100 208 76 234 66', 'M218 134C224 110 236 92 254 84', 'M138 160C134 122 144 88 166 66'], tint(h.c, 0.35), 3, 0.42);
  },

  emo: h => {
    h.front.mass(
      'M122 226C104 122 134 38 204 38C268 38 292 118 276 212C268 208 263 190 260 170C258 150 256 136 251 122C238 164 196 196 148 196C144 210 136 222 122 226Z',
      h.c,
    );
    lines(h.front, ['M244 112C230 150 192 178 146 184', 'M234 100C216 136 180 160 140 166', 'M220 84C200 114 170 134 138 142', 'M262 150C262 122 254 96 240 78'], tint(h.c, 0.45), 2.8, 0.42);
  },

  messy: h => {
    h.front.mass(
      'M129 190C108 120 132 42 198 36C264 32 293 110 271 190C264 182 260 168 258 150C256 134 250 124 242 118C236 130 226 134 216 130C220 122 222 116 221 109C206 128 180 132 159 123C150 132 144 146 142 162C141 174 137 186 129 190Z',
      h.c,
    );
    lines(h.front, ['M160 112C164 84 180 62 206 52', 'M222 100C228 82 242 72 258 72', 'M138 150C134 116 144 86 164 68', 'M196 112C200 92 210 78 226 70'], tint(h.c, 0.35), 3, 0.42);
  },

  receding: h => {
    h.front.mass(
      'M136 154C131 94 158 52 200 52C242 52 269 94 264 154C262 151 259 148 257 142C257 116 254 98 241 83C232 90 226 94 218 98C206 102 194 102 182 98C174 94 168 90 159 83C146 98 143 116 143 142C141 148 138 151 136 154Z',
      h.c,
    );
    h.front.ink('M176 74C184 66 196 62 210 63', tint(h.c, 0.3), { stroke: 5, opacity: 0.3 });
  },

  tonsure: h => {
    h.front.mass(both('M135 188C124 160 122 126 137 105C141 100 147 98 150 99C151 118 146 136 146 154C146 169 144 181 135 188Z'), mix(h.skin, h.c, 0.72));
    h.front.ink('M166 88C174 76 188 71 202 71', tint(h.skin, 0.5), { stroke: 7, opacity: 0.4 });
  },

  /** Long on the sides, nothing on top. */
  skullet: h => {
    h.back.mass('M128 130C112 160 108 220 114 270L148 262L148 130Z' + mirror('M128 130C112 160 108 220 114 270L148 262L148 130Z'), h.c);
    HAIR_STYLES.tonsure(h);
  },

  /** Slicked, tied, and a tail over the shoulder. */
  highPony: h => {
    h.back.mass('M196 44C236 6 292 30 296 96C298 150 316 200 296 256C286 214 262 180 262 130C262 90 240 60 200 60Z', h.c);
    lines(h.back, ['M232 38C264 44 278 84 282 128C286 164 296 196 294 226'], tint(h.c, 0.35), 3, 0.45);
    HAIR_STYLES.slick(h);
  },
} satisfies Record<string, HairStyle>;

export type HairStyleName = keyof typeof HAIR_STYLES;
