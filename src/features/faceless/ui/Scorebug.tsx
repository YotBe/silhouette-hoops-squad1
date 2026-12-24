import { useRef } from 'react';
import { sfx } from '../audio/sound';
import { BLITZ } from '../game/config';
import { formatScore } from '../game/format';
import { useFrame } from '../hooks/useFrame';
import { CountUp } from './CountUp';
import { CloseIcon } from './Icons';

interface Props {
  score: number;
  /** Clock at a moment in time. */
  clockAt: (t: number) => number;
  running: boolean;
  /** A miss just took time off. */
  penalty: boolean;
  /** Who you are racing. */
  ghost?: { name: string; scoreAt: (elapsedMs: number) => number };
  onQuit: () => void;
}

const formatClock = (ms: number): string => (ms > BLITZ.finalMs ? String(Math.ceil(ms / 1000)) : (ms / 1000).toFixed(1));

/** The strip along the top of a broadcast: score, opponent, clock. */
export function Scorebug({ score, clockAt, running, penalty, ghost, onQuit }: Props) {
  const root = useRef<HTMLElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLElement>(null);
  const theirs = useRef<HTMLSpanElement>(null);
  const lastSecond = useRef(99);

  const paint = (now: number) => {
    const left = clockAt(now);
    if (clock.current) clock.current.textContent = formatClock(left);
    if (bar.current) bar.current.style.transform = `scaleX(${left / BLITZ.clockMs})`;
    root.current?.toggleAttribute('data-final', left <= BLITZ.finalMs);
    if (ghost && theirs.current) {
      const g = ghost.scoreAt(BLITZ.clockMs - left);
      theirs.current.textContent = formatScore(g);
      if (root.current) root.current.dataset.lead = score >= g ? 'me' : 'them';
    }
    const second = Math.ceil(left / 1000);
    if (running && second < lastSecond.current && second <= 10 && second > 0) sfx.tick();
    lastSecond.current = second;
  };
  useFrame(running, paint);

  return (
    <header ref={root} className="bug" data-lead="me" data-penalty={penalty || undefined}>
      <button type="button" className="bug-quit" onClick={onQuit} aria-label="Quit">
        <CloseIcon />
      </button>
      <div className="bug-side bug-me">
        {ghost && <small>You</small>}
        <CountUp className="bug-score" value={score} />
      </div>
      {ghost && (
        <div className="bug-side bug-them">
          <small dir="auto">{ghost.name}</small>
          <span ref={theirs} className="bug-score">
            0
          </span>
        </div>
      )}
      <div className="bug-clock" role="timer" aria-label="Time left">
        <span ref={clock}>{formatClock(BLITZ.clockMs)}</span>
        {penalty && <em>−{BLITZ.penaltyMs / 1000}s</em>}
      </div>
      <i ref={bar} className="bug-bar" />
    </header>
  );
}
