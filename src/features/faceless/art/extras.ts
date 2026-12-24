import { both, circle, mirror, mix, Pen, shade, tint } from './pen';

/** Things worn on the head or face. Drawn last. */
export type Extra =
  | { k: 'headband'; c: string; thin?: boolean }
  | { k: 'hairband'; c: string }
  | { k: 'goggles'; frame: string; lens: string }
  | { k: 'mask'; c: string }
  | { k: 'clearmask' }
  | { k: 'helmet'; c: string; line: string }
  | { k: 'cap'; c: string }
  | { k: 'unibrow' }
  | { k: 'brows' }
  | { k: 'earring'; c?: string }
  | { k: 'nosering' }
  | { k: 'bandaid' };

export function drawExtra(pen: Pen, e: Extra, skin: string, hair: string): void {
  switch (e.k) {
    case 'headband': {
      const top = e.thin ? 94 : 84;
      pen.mass(
        `M136 138C138 114 160 102 200 102C240 102 262 114 264 138L265 ${top + 32}C258 ${top + 8} 236 ${top} 200 ${top}C164 ${top} 142 ${top + 8} 135 ${top + 32}Z`,
        e.c,
      );
      pen.ink(`M140 ${top + 26}C150 ${top + 11} 172 ${top + 6} 200 ${top + 6}`, tint(e.c, 0.6), { stroke: 3, opacity: 0.35 });
      break;
    }
    case 'hairband':
      pen.ink('M139 116C150 84 250 84 261 116', e.c, { stroke: 7 });
      break;
    case 'goggles':
      pen.ink(both('M136 150L158 154L156 164L137 166Z'), e.frame);
      pen.ink(both('M152 146H190Q197 146 196 155L192 178Q190 186 180 186H166Q156 186 153 178L147 155Q146 146 152 146Z'), e.lens);
      pen.ink(both('M152 146H190Q197 146 196 155L192 178Q190 186 180 186H166Q156 186 153 178L147 155Q146 146 152 146Z'), e.frame, { stroke: 6, join: 'round' });
      pen.ink('M160 172L174 154M226 172L240 154', '#ffffff', { stroke: 4, opacity: 0.55 });
      pen.ink('M194 160H206', e.frame, { stroke: 7, cap: 'butt' });
      break;
    case 'mask':
      pen.mass('M137 132C162 126 186 134 200 134C214 134 238 126 263 132C266 158 258 184 236 188C222 190 214 204 200 204C186 204 178 190 164 188C142 184 134 158 137 132Z', e.c);
      pen.ink(both('M156 156C166 149 180 151 186 161C178 168 164 167 156 156Z'), skin);
      pen.ink('M146 140C164 136 184 140 198 142', tint(e.c, 0.5), { stroke: 3, opacity: 0.4 });
      break;
    case 'clearmask':
      pen.ink('M142 122C160 112 240 112 258 122C264 160 256 196 236 214C222 200 178 200 164 214C144 196 136 160 142 122Z', '#ffffff', { opacity: 0.42 });
      pen.ink('M142 122C160 112 240 112 258 122C264 160 256 196 236 214C222 200 178 200 164 214C144 196 136 160 142 122Z', '#ffffff', { stroke: 4, opacity: 0.9 });
      pen.ink('M156 134L170 176', '#ffffff', { stroke: 6, opacity: 0.6 });
      break;
    case 'helmet':
      pen.mass('M127 196C110 104 142 42 200 42C258 42 290 104 273 196C267 204 257 202 255 192C256 146 249 122 237 114C214 106 186 106 163 114C151 122 144 146 145 192C143 202 133 204 127 196Z', e.c);
      pen.ink('M200 46V108', e.line, { stroke: 8, cap: 'butt' });
      pen.ink(both('M168 52C158 72 154 92 156 114'), e.line, { stroke: 5 });
      pen.ink(both('M134 128C142 124 150 124 154 126'), e.line, { stroke: 5 });
      pen.ink(both('M138 200C146 226 162 246 184 256'), e.c, { stroke: 7 });
      break;
    case 'cap':
      pen.mass('M132 122C122 70 156 38 206 38C256 38 284 74 268 122Z', e.c);
      pen.mass('M126 120C152 98 248 98 274 120C262 136 138 136 126 120Z', shade(e.c, 0.35));
      pen.ink('M154 84C168 62 188 54 212 54', tint(e.c, 0.5), { stroke: 4, opacity: 0.3 });
      break;
    case 'unibrow':
      pen.ink('M153 156C165 140 186 141 200 149C214 141 235 140 247 156C232 149 215 151 200 158C185 151 168 149 153 156Z', hair);
      break;
    case 'brows':
      pen.ink(both('M156 154C164 145 180 144 188 150C178 150 166 151 156 154Z'), hair);
      break;
    case 'earring':
      pen.ink(circle(133, 191, 5) + circle(267, 191, 5), e.c ?? '#f7f3e8');
      break;
    case 'nosering':
      pen.ink('M206 192C206 199 214 199 214 192', '#d9d5cf', { stroke: 2.6 });
      break;
    case 'bandaid':
      pen.ink('M150 176L168 186L164 193L146 183Z', mix(skin, '#ffffff', 0.55));
      break;
  }
}

/** Ink on the arms, chest or both: loose marks, not anyone's actual artwork. */
export function drawTattoos(pen: Pen, clip: string, amount: 1 | 2 | 3, skin: string): void {
  const ink = mix(skin, '#0d1b2a', 0.6);
  const star = 'M70 342L74 354L86 354L76 361L80 373L70 366L60 373L64 361L54 354L66 354Z';
  const band = 'M40 386C58 377 82 380 98 389L98 396C82 387 58 385 39 394Z';
  const band2 = 'M37 436C56 428 82 430 98 438L98 449C82 440 56 439 36 447Z';
  const script = 'M48 404L46 422M55 402L53 420M62 401L61 419M70 401L70 419M78 402L79 420M86 404L88 421';
  const chest = 'M112 322C124 314 140 314 150 322C140 322 134 328 131 336C128 328 122 323 112 322Z';
  const left = amount === 1 ? [star, band] : [star, band, band2];
  left.forEach(d => pen.ink(d, ink, { opacity: 0.62, clip }));
  pen.ink(script, ink, { stroke: 3.4, opacity: 0.62, clip });
  if (amount > 1) {
    left.forEach(d => pen.ink(mirror(d), ink, { opacity: 0.62, clip }));
    pen.ink(mirror(script), ink, { stroke: 3.4, opacity: 0.62, clip });
  }
  if (amount === 3) {
    pen.ink(chest + mirror(chest), ink, { opacity: 0.6, clip });
    pen.ink('M92 324C100 334 100 350 92 362M308 324C300 334 300 350 308 362', ink, { stroke: 4, opacity: 0.5, clip });
  }
}
