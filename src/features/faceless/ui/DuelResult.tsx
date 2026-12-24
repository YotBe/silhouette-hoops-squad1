import { type CSSProperties, useEffect, useMemo, useState } from 'react';
import { FIELDS } from '../art/field';
import { sfx } from '../audio/sound';
import { type Duel, duelScore } from '../game/duel';
import { formatScore } from '../game/format';
import { outcomeOf, type Run } from '../game/run';
import { useBox } from '../hooks/useBox';
import { shareText, siteOrigin } from '../share/links';
import { CountUp } from './CountUp';
import { FitLine } from './FitText';
import { ShareIcon } from './Icons';
import { rowItems } from './resultParts';
import { StickerRow } from './StickerRow';

interface Props {
  run: Run;
  duel: Duel;
  /** Play the run that goes back to them. */
  onNextGame: () => void;
  onShareCard: () => void;
  onHome: () => void;
  onOpenSticker: (id: string) => void;
}

const COPY = {
  win: {
    title: 'You win',
    field: FIELDS.sun,
    line: (rival: string, gap: string) => `${gap} clear. ${rival} will want a word.`,
    tell: 'Rub it in',
    message: (mine: string, theirs: string) => `${mine} to ${theirs}. I know ball. You don’t.`,
  },
  loss: {
    title: 'You lost',
    field: FIELDS.tomato,
    line: (rival: string, gap: string) => `${gap} short. ${rival} was right about you.`,
    tell: 'Own up',
    message: (mine: string, theirs: string) => `${mine} to ${theirs}. Fine, you know ball. Rematch coming.`,
  },
  draw: {
    title: 'Dead level',
    field: FIELDS.sky,
    line: () => 'Nobody is going to believe this.',
    tell: 'Show them',
    message: (mine: string) => `Dead level at ${mine}. Run it back.`,
  },
};

/** Two scores, one winner, and the next game in the series. */
export function DuelResult({ run, duel, onNextGame, onShareCard, onHome, onOpenSticker }: Props) {
  const [ref, box] = useBox<HTMLDivElement>();
  const [open, setOpen] = useState(false);
  const mine = run.summary.score;
  const theirs = duelScore(duel);
  const outcome = outcomeOf(mine, theirs);
  const { title, field, line, tell, message } = COPY[outcome];
  const items = useMemo(() => rowItems(run), [run]);
  const top = Math.max(mine, theirs, 1);
  const { won, lost } = run.series ?? { won: 0, lost: 0 };
  const [told, setTold] = useState(false);

  const tellThem = async () => {
    const text = `${message(formatScore(mine), formatScore(theirs))}\n${siteOrigin()}`;
    if ((await shareText(text, 'duel_result')) === 'copied') setTold(true);
  };

  useEffect(() => {
    if (outcome === 'win') sfx.best();
    const id = setTimeout(() => setOpen(true), 450);
    return () => clearTimeout(id);
  }, [outcome]);

  return (
    <main className="result" style={{ '--field': field } as CSSProperties}>
      <section ref={ref} className="result-poster duel-result">
        <h1 aria-label={title}>
          <FitLine text={title} max={Math.min(150, box.h * 0.34)} />
        </h1>
        <p>{line(duel.name, formatScore(Math.abs(mine - theirs)))}</p>
        <div className="versus">
          {[
            { id: 'me', who: 'You', score: mine, won: mine > theirs },
            { id: 'them', who: duel.name, score: theirs, won: theirs > mine },
          ].map(side => (
            <div key={side.id} className="versus-side" data-won={side.won || undefined}>
              <i style={{ width: `${(side.score / top) * 100}%` }} />
              <span dir="auto">{side.who}</span>
              <CountUp value={side.score} from={0} ms={900} />
            </div>
          ))}
        </div>
      </section>
      <dl className="result-stats">
        <div>
          <dt>Series</dt>
          <dd>
            {won}–{lost}
          </dd>
        </div>
        <div>
          <dt>Right</dt>
          <dd>
            {run.summary.right}/{run.summary.total}
          </dd>
        </div>
        <div>
          <dt>Best streak</dt>
          <dd>{run.summary.bestStreak}</dd>
        </div>
      </dl>
      {items.length > 0 && <StickerRow items={items} onOpen={onOpenSticker} />}
      <footer className="result-actions">
        <button type="button" className="slab big" onClick={onNextGame} disabled={!open} aria-label={`Set game ${won + lost + 1}`}>
          <FitLine text={outcome === 'draw' ? 'Settle it' : `Set game ${won + lost + 1}`} max={60} />
          <small>
            60 seconds, then {run.local ? 'pass it back' : 'send it'} to {duel.name}
          </small>
        </button>
        {!run.local && (
          <button type="button" className="slab cream" onClick={tellThem}>
            {told ? 'Copied' : tell}
          </button>
        )}
        <div className="result-links">
          <button type="button" onClick={onHome}>
            Home
          </button>
          <button type="button" onClick={onShareCard}>
            <ShareIcon /> Share card
          </button>
        </div>
      </footer>
    </main>
  );
}
