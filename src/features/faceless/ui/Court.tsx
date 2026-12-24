import { memo } from 'react';
import type { Sport } from '../data/types';

/** Half a floor seen from above, basket or goal at the bottom. */
const LINES: Record<Sport, string> = {
  nba:
    'M130 620V330H270V620M148 330A52 52 0 0 1 252 330M148 330A52 52 0 0 0 252 330' +
    'M8 620V480C24 300 110 262 200 262C290 262 376 300 392 480V620' +
    'M172 566H228M200 566V556M192 548A8 8 0 1 0 208 548A8 8 0 1 0 192 548' +
    'M-40 60H440M148 60A52 52 0 1 0 252 60A52 52 0 1 0 148 60',
  football:
    'M45 620V470H355V620M130 620V566H270V620M146 470A70 70 0 0 1 254 470' +
    'M-40 176H440M118 176A82 82 0 1 0 282 176A82 82 0 1 0 118 176M196 176A4 4 0 1 0 204 176A4 4 0 1 0 196 176M196 520A4 4 0 1 0 204 520A4 4 0 1 0 196 520',
};

export const Court = memo(function Court({ sport }: { sport: Sport }) {
  return (
    <svg className="court" viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path d={LINES[sport]} fill="none" stroke="var(--tone)" strokeWidth="5" />
    </svg>
  );
});

const RAYS = Array.from({ length: 18 }, (_, i) => {
  const a = (i / 18) * Math.PI * 2;
  const w = i % 2 ? 0.05 : 0.09;
  const at = (r: number, t: number) => `${(Math.cos(t) * r).toFixed(1)} ${(Math.sin(t) * r).toFixed(1)}`;
  return `M${at(110, a)}L${at(i % 2 ? 260 : 320, a - w)}L${at(i % 2 ? 260 : 320, a + w)}Z`;
}).join('');

/** Comic-book lines behind a sticker that just landed. */
export const Burst = () => (
  <svg className="burst" viewBox="-320 -320 640 640" aria-hidden="true">
    <path d={RAYS} fill="var(--type)" />
  </svg>
);
