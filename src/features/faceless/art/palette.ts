/** Skin, hair and fabric colours. Named so player data stays readable. */

export const SKIN = {
  s1: '#f3cdb0',
  s2: '#e6b48e',
  s3: '#d39a6d',
  s4: '#bb7f52',
  s5: '#9c6239',
  s6: '#7f4a2a',
  s7: '#633720',
  s8: '#4a2817',
} as const;

export type SkinTone = keyof typeof SKIN;

export const HAIR = {
  black: '#1c1411',
  dark: '#2f1f17',
  brown: '#553622',
  light: '#8a5d38',
  sand: '#b98a50',
  blond: '#e2b557',
  platinum: '#f4e2ac',
  ginger: '#b3562a',
  grey: '#8f8b88',
  white: '#e9e6e1',
  red: '#d8262c',
  green: '#2fae4a',
  blue: '#2b6fe0',
  pink: '#f078b4',
  orange: '#ee8b2c',
} as const;

export type HairColor = keyof typeof HAIR;
