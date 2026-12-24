import { type CSSProperties, memo, type ReactNode, useId, useMemo } from 'react';
import { shirtMarkup } from '../art/shirt';
import { TEAMS } from '../data';
import type { TeamId } from '../data/teams';
import { splitEmoji } from '../game/format';
import type { Question } from '../game/questions';
import type { Box } from '../hooks/useBox';
import { FitText } from './FitText';
import { ShirtSticker, Sticker } from './Sticker';

/** Kept free at the top of the stage for the streak and the price. */
const HUD = 62;

const delay = (i: number, step: number) => ({ '--delay': `${Math.round(i * step)}ms` }) as CSSProperties;

/** Colour washing down over a silhouette. The stage moves it via `--p`. */
export function Scan({ base, top }: { base: ReactNode; top: ReactNode }) {
  return (
    <div className="scan">
      {base}
      <div className="scan-top" data-p>
        <div className="scan-hold" data-p>
          {top}
        </div>
      </div>
      <i className="scan-line" data-p />
    </div>
  );
}

/** Cropped tight so shirts can sit close together: [viewBox, width ÷ height]. */
const CLUB_BOX = { nba: ['62 6 276 414', 276 / 414], football: ['-14 26 428 390', 428 / 390] } as const;

const ClubShirt = memo(function ClubShirt({ team, size }: { team: TeamId; size: number }) {
  const uid = useId().replace(/:/g, '');
  const { sport, kit } = TEAMS[team];
  const html = useMemo(() => shirtMarkup(sport, kit, { uid, border: 12 }), [sport, kit, uid]);
  return <svg viewBox={CLUB_BOX[sport][0]} height={size} aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />;
});

const GAP = 10;
const LABEL = 22;

/** As few rows as possible without making the shirts noticeably smaller. */
function layoutPath(count: number, aspect: number, w: number, h: number): { columns: number; cell: number; shirt: number } {
  const options = [2, 3, 4, 5, 6, 7, 8]
    .filter(columns => columns <= Math.max(2, count))
    .map(columns => {
      const rows = Math.ceil(count / columns);
      const cell = Math.min(170, (w - (columns - 1) * GAP) / columns);
      const shirt = Math.min(150, (cell * 0.92) / aspect, (h - (rows - 1) * GAP) / rows - LABEL);
      return { columns, cell, shirt: Math.max(24, shirt) };
    });
  const largest = Math.max(...options.map(o => o.shirt));
  return options.reverse().find(o => o.shirt >= largest * 0.9)!;
}

function Path({ teams, box, step }: { teams: TeamId[]; box: Box; step: number }) {
  const { columns, cell, shirt } = layoutPath(teams.length, CLUB_BOX[TEAMS[teams[0]].sport][1], box.w - 28, box.h - HUD);
  return (
    <ol className="path" style={{ gridTemplateColumns: `repeat(${columns}, ${cell}px)`, gap: GAP }}>
      {teams.map((team, i) => (
        <li key={i} className="pop" style={delay(i, step)}>
          <ClubShirt team={team} size={shirt} />
          <FitText text={TEAMS[team].name} width={cell - 4} max={15} />
        </li>
      ))}
    </ol>
  );
}

function Emoji({ text, step }: { text: string; step: number }) {
  return (
    <div className="emoji">
      {splitEmoji(text).map((mark, i) => (
        <span key={i} className="pop" style={delay(i, step)}>
          {mark}
        </span>
      ))}
    </div>
  );
}

function BigNumber({ value, caption, box }: { value: string; caption: string; box: Box }) {
  return (
    <div className="number">
      <FitText text={value} width={Math.min(box.w, 720) - 32} max={Math.min(190, (box.h - HUD) * 0.62)} />
      <p>{caption}</p>
    </div>
  );
}

interface Props {
  question: Question;
  box: Box;
  revealMs: number;
}

/** The clue itself. Faces and shirts are drawn; the rest is type and shape. */
export function Puzzle({ question: { type, player, shirt }, box, revealMs }: Props) {
  switch (type) {
    case 'face':
      return <Scan base={<Sticker player={player} shirt={shirt} layer="base" />} top={<Sticker player={player} shirt={shirt} layer="top" />} />;
    case 'shirt':
      return (
        <Scan
          base={<ShirtSticker player={player} shirt={shirt} layer="base" />}
          top={<ShirtSticker player={player} shirt={shirt} layer="top" />}
        />
      );
    case 'path':
      return <Path teams={player.path} box={box} step={(revealMs * 0.7) / player.path.length} />;
    case 'emoji':
      return <Emoji text={player.emoji ?? ''} step={revealMs * 0.2} />;
    case 'number':
      return <BigNumber value={player.stat?.value ?? ''} caption={player.stat?.caption ?? ''} box={box} />;
  }
}
