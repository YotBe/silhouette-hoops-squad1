import type { CSSProperties } from 'react';
import { FIELDS } from '../art/field';
import { type Duel, duelScore } from '../game/duel';
import { formatScore } from '../game/format';
import { rating } from '../game/scoring';
import { useBox } from '../hooks/useBox';
import { useKeys } from '../hooks/useKeys';
import { Court } from './Court';
import { FitLine } from './FitText';
import { Lineup } from './Lineup';

interface Props {
  duel: Duel;
  /** `own`: opened on the phone that sent it. `played`: already settled here. */
  state: 'open' | 'own' | 'played' | 'handover';
  result?: { mine: number; theirs: number };
  onAccept: () => void;
  onNewRun: () => void;
  onHome: () => void;
}

const SPORT_LINE = { both: 'NBA and football', nba: 'NBA only', football: 'Football only' };

function seriesLine({ name, wins, losses }: Duel): string {
  if (wins + losses === 0) return '';
  if (wins === losses) return `Tied at ${wins}–${losses}.`;
  return wins > losses ? `${name} leads ${wins}–${losses}.` : `You lead ${losses}–${wins}.`;
}

/** What a friend sees when they open a challenge. */
export function DuelIntro({ duel, state, result, onAccept, onNewRun, onHome }: Props) {
  const [ref, box] = useBox<HTMLDivElement>();
  const score = duelScore(duel);
  const { name } = duel;
  const max = Math.min(130, box.h * 0.18);
  const series = seriesLine(duel);

  const headline: Record<Props['state'], [string, string]> = {
    open: [name, series ? 'wants more.' : 'says you don’t know ball.'],
    handover: ['Your turn', `Beat ${name}. No helping.`],
    own: ['Your link', 'This one is for someone else. Send it to whoever talks the most.'],
    played: ['Settled', result ? `You already played this one: ${formatScore(result.mine)} to ${formatScore(result.theirs)}.` : ''],
  };
  const [title, line] = headline[state];
  const canPlay = state === 'open' || state === 'handover';

  useKeys(key => {
    if (key === 'Escape') onHome();
    else if (key === 'Enter') (canPlay ? onAccept : onNewRun)();
    else return false;
    return true;
  });

  return (
    <main className="duel" style={{ '--field': FIELDS.cobalt } as CSSProperties}>
      <section ref={ref} className="duel-poster">
        <Court sport={duel.sport === 'football' ? 'football' : 'nba'} />
        <Lineup sport={duel.sport} />
        <div className="duel-text">
          <h1 aria-label={title}>
            <FitLine text={title} max={max} />
          </h1>
          <p>{line}</p>
          <div className="duel-score">
            <FitLine text={formatScore(score)} max={max * 1.5} />
          </div>
          <p>
            Rated {rating(score)}. {SPORT_LINE[duel.sport]}.
            {series && <br />}
            {series}
          </p>
        </div>
      </section>
      <footer className="result-actions">
        {canPlay ? (
          <>
            <button type="button" className="slab big" onClick={onAccept} aria-label="Accept">
              <FitLine text="Bring it" max={60} />
              <small>Same players, same 60 seconds</small>
            </button>
          </>
        ) : (
          <>
            <button type="button" className="slab big" onClick={onNewRun} aria-label="Play a new one">
              <FitLine text="Play" max={60} />
              <small>Set a new score and send that one</small>
            </button>
            <div className="result-links">
              <button type="button" onClick={onHome}>
                Home
              </button>
            </div>
          </>
        )}
      </footer>
    </main>
  );
}
