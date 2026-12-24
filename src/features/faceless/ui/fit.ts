/**
 * Fit-to-width type.
 *
 * Anybody has a width axis from 50 to 150. A word is set at one height and its
 * *width* is varied until it fills the line, so SON and GILGEOUS-ALEXANDER both
 * span the same tile. The glyph widths are known up front, so nothing has to be
 * measured in the page.
 */

/** Advance widths in em at weight 900, for width 50, 100 and 150. */
const ADVANCE: Record<string, readonly [number, number, number]> = {
  A: [.38, .787, 1.195], B: [.372, .734, 1.097], C: [.37, .727, 1.084], D: [.37, .728, 1.085], E: [.251, .607, .962],
  F: [.25, .564, .877], G: [.372, .753, 1.134], H: [.371, .75, 1.128], I: [.187, .35, .513], J: [.368, .728, 1.087],
  K: [.383, .704, 1.025], L: [.254, .553, .853], M: [.605, 1.006, 1.408], N: [.48, .869, 1.258],
  O: [.368, .749, 1.13], P: [.372, .703, 1.033], Q: [.368, .749, 1.13], R: [.376, .725, 1.073], S: [.375, .737, 1.1],
  T: [.31, .69, 1.069], U: [.372, .754, 1.137], V: [.386, .751, 1.116], W: [.609, 1.109, 1.61],
  X: [.404, .753, 1.102], Y: [.399, .77, 1.143], Z: [.255, .626, .998], "0": [.372, .671, .971],
  "1": [.328, .634, .941], "2": [.371, .688, 1.005], "3": [.366, .683, 1.001], "4": [.402, .678, .955],
  "5": [.366, .677, .989], "6": [.365, .684, 1.003], "7": [.322, .613, .903], "8": [.366, .675, .984],
  "9": [.365, .687, 1.009], " ": [.1, .263, .425], "-": [.235, .494, .754], ".": [.19, .281, .371],
  ",": [.206, .35, .494], "'": [.146, .212, .278], "’": [.136, .231, .326], "?": [.391, .7, 1.009],
  "!": [.221, .307, .394], ":": [.191, .286, .382], "+": [.243, .33, .416], "$": [.379, .701, 1.023],
  "&": [.483, .879, 1.275], "/": [.278, .558, .84], "#": [.545, .851, 1.157], "%": [.47, .824, 1.179],
  "×": [.271, .349, .429], "–": [.269, .555, .843], '"': [.249, .344, .438], "“": [.273, .415, .558],
  "”": [.273, .415, .558], Á: [.38, .787, 1.195], Ã: [.38, .787, 1.195], Ç: [.37, .727, 1.084],
  È: [.251, .607, .962], É: [.251, .607, .962], Ê: [.251, .607, .962], Í: [.187, .35, .513], Î: [.187, .35, .513],
  Ó: [.368, .749, 1.13], Ö: [.368, .749, 1.13], Ø: [.368, .734, 1.099], Ü: [.372, .754, 1.137], Š: [.375, .737, 1.1],
  Ž: [.255, .626, .998], Ć: [.37, .727, 1.084], Č: [.37, .727, 1.084], Ě: [.251, .607, .962], Ģ: [.372, .753, 1.134],
  Ń: [.48, .869, 1.258], Ņ: [.48, .869, 1.258], À: [.38, .787, 1.195], Ä: [.38, .787, 1.195], Ë: [.251, .607, .962],
  Ï: [.187, .35, .513], Ô: [.368, .749, 1.13], Û: [.372, .754, 1.137], Ñ: [.48, .869, 1.258],
};

/** A rough guess for anything set in a fallback font. */
const UNKNOWN = [0.8, 0.8, 0.8] as const;

const MIN = 50;
const MAX = 150;
/** Kept free so rounding in the browser can never clip a letter. */
const SAFETY = 0.985;

/** Width of `text` in em at a given setting of the width axis. */
export function advance(text: string, wdth: number): number {
  let sum = 0;
  for (const c of text) {
    const [narrow, normal, wide] = ADVANCE[c] ?? UNKNOWN;
    sum += wdth <= 100 ? narrow + ((normal - narrow) * (wdth - MIN)) / 50 : normal + ((wide - normal) * (wdth - 100)) / 50;
  }
  return sum;
}

export interface Fit {
  /** Font size in px. */
  size: number;
  /** Width axis, for `font-stretch`. */
  wdth: number;
}

/**
 * The setting of `text` that fills `width` px at `maxSize`. Long words shrink
 * once they are as narrow as they go; short ones may grow by up to `grow`.
 */
export function fitText(text: string, width: number, maxSize: number, grow = 1): Fit {
  const target = Math.max(1, width) * SAFETY;
  const narrowest = advance(text, MIN);
  if (narrowest * maxSize >= target) return { size: target / narrowest, wdth: MIN };
  const widest = advance(text, MAX);
  if (widest * maxSize <= target) return { size: Math.min(maxSize * grow, target / widest), wdth: MAX };
  let lo = MIN;
  let hi = MAX;
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) / 2;
    if (advance(text, mid) * maxSize > target) hi = mid;
    else lo = mid;
  }
  return { size: maxSize, wdth: Math.floor(lo * 10) / 10 };
}
