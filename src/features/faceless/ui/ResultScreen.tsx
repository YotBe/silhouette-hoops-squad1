import { type CSSProperties, useEffect, useMemo, useState } from 'react';
import { sfx } from '../audio/sound';
import { formatScore } from '../game/format';
import type { Run } from '../game/run';
import { nextVerdict, rating, verdict } from '../game/scoring';
import { useBox } from '../hooks/useBox';
import { useKeys } from '../hooks/useKeys';
import { CountUp } from './CountUp';
import { Court } from './Court';
import { FitLine } from './FitText';
import { ShareIcon } from './Icons';
import { Sticker } from './Sticker';
import { Rain } from './Rain';
import { fieldForRating, rowItems, starOf } from './resultParts';
import { StickerRow } from './StickerRow';

interface Props {
  run: Run;
  onAgain: () => void;
  onChallenge: () => void;
  onShareCard: () => void;
  onHome: () => void;
  onOpenSticker: (id: string) => void;
}

/** Lock the buttons briefly: people are still tapping answers when time runs out. */
const LOCK_MS = 450;

const plain = (n: number) => String(Math.round(n));

function bestLine({ summary, previousBest, guest }: Run): string {
  const { score } = summary;
  if (guest || !previousBest) return 'Your rating';
  if (score > previousBest) return `New best. ${formatScore(score - previousBest)} better.`;
  const gap = previousBest - score;
  if (gap === 0) return 'Exactly your best. Spooky.';
  return gap < previousBest * 0.15 ? `${formatScore(gap)} off your best. So close.` : `Your best: ${formatScore(previousBest)}`;
}

/** After a solo run: rating, stickers, straight back in. */
export function ResultScreen({ run, onAgain, onChallenge, onShareCard, onHome, onOpenSticker }: Props) {
  const [ref, box] = useBox<HTMLDivElement>();
  const [open, setOpen] = useState(false);
  const { score, right, total, bestStreak } = run.summary;
  const r = rating(score);
  const isBest = !run.guest && run.previousBest > 0 && score > run.previousBest;
  const next = nextVerdict(score);
  const star = useMemo(() => starOf(run), [run]);
  const items = useMemo(() => rowItems(run), [run]);
  const named = useMemo(() => [...new Set(run.played.filter(p => p.result.right).map(p => p.question.player.id))], [run]);

  useEffect(() => {
    if (isBest) sfx.best();
    const id = setTimeout(() => setOpen(true), LOCK_MS);
    return () => clearTimeout(id);
  }, [isBest]);

  useKeys(key => {
    if (key === 'Escape') onHome();
    else if (open && (key === 'Enter' || key === ' ')) onAgain();
    else return false;
    return true;
  });

  return (
    <main className="result" style={{ '--field': fieldForRating(r) } as CSSProperties}>
      <section ref={ref} className="result-poster">
        <Court sport={star?.player.sport ?? 'nba'} />
        <p className="result-best" data-best={isBest || undefined}>
          {bestLine(run)}
        </p>
        <div className="result-rating" aria-label={`Rated ${r}`}>
          <CountUp value={r} from={0} ms={900} format={plain} />
        </div>
        {star && (
          <div className="result-star">
            <Sticker player={star.player} shirt={star.shirt} />
          </div>
        )}
        <h1 className="result-verdict" aria-label={verdict(score)}>
          <FitLine text={verdict(score)} max={Math.min(110, box.h * 0.27)} />
        </h1>
      </section>
      <dl className="result-stats">
        <div>
          <dt>Score</dt>
          <dd>
            <CountUp value={score} from={0} ms={900} />
          </dd>
        </div>
        <div>
          <dt>Right</dt>
          <dd>
            {right}/{total}
          </dd>
        </div>
        <div>
          <dt>Best streak</dt>
          <dd>{bestStreak}</dd>
        </div>
      </dl>
      {items.length > 0 && <StickerRow items={items} onOpen={onOpenSticker} />}
      <footer className="result-actions">
        <button type="button" className="slab big" onClick={onAgain} disabled={!open} aria-label="Play again">
          <FitLine text="Again" max={60} />
          {next && (
            <small>
              {formatScore(next.points)} more for “{next.title}”
            </small>
          )}
        </button>
        <button type="button" className="slab cream" onClick={onChallenge} disabled={!open}>
          {run.local && run.series ? `Pass it to ${run.series.rival}` : run.series ? `Send to ${run.series.rival}` : 'Challenge a friend'}
        </button>
        <div className="result-links">
          <button type="button" onClick={onHome}>
            Home
          </button>
          <button type="button" onClick={onShareCard}>
            <ShareIcon /> Share card
          </button>
        </div>
      </footer>
      {isBest && <Rain ids={named} />}
    </main>
  );
}
