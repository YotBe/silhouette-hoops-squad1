import { useEffect, useRef, useState } from 'react';
import { hapticError, hapticSuccess } from '@/utils/haptics';
import { sfx } from '../audio/sound';
import { fullName } from '../data';
import type { Played } from '../game/blitz';
import { BLITZ, FOIL_AT, GOLD_AT } from '../game/config';
import { type Duel, ghostScorer } from '../game/duel';
import { formatScore } from '../game/format';
import type { SportFilter } from '../game/questions';
import { blitzPoints, multiplier } from '../game/scoring';
import { useBlitz } from '../hooks/useBlitz';
import { useKeys } from '../hooks/useKeys';
import { AnswerGrid } from './AnswerGrid';
import { Combo } from './Combo';
import { FitText } from './FitText';
import { Scorebug } from './Scorebug';
import { Stage } from './Stage';

interface Props {
  seed: string;
  sport: SportFilter;
  /** The run to race against. */
  duel?: Duel;
  /** Right answers per player before this run. */
  album: Record<string, number>;
  onOver: (played: Played[]) => void;
  onQuit: () => void;
}

const INTRO_MS = 850;
const TIME_UP_MS = 1_300;

const tagFor = (count: number): string | null =>
  count === 1 ? 'New sticker' : count === FOIL_AT ? 'Foil!' : count === GOLD_AT ? 'Gold!' : null;

/** One 60-second run. */
export function PlayScreen({ seed, sport, duel, album, onOver, onQuit }: Props) {
  const game = useBlitz(seed, sport);
  const { state, question, field, shown, begin } = game;
  const { phase, played, index } = state;
  const [ghost] = useState(() => duel && { name: duel.name, scoreAt: ghostScorer(duel) });
  const finish = useRef(onOver);
  finish.current = onOver;

  const last = played[played.length - 1];
  const streak = last?.result.streak ?? 0;
  const right = shown?.result.right;

  useEffect(() => {
    if (phase !== 'ready') return;
    sfx.whistle();
    const id = setTimeout(begin, INTRO_MS);
    return () => clearTimeout(id);
  }, [phase, begin]);

  useEffect(() => {
    if (!last || last.choice < 0) return;
    if (!last.result.right) {
      sfx.wrong();
      hapticError();
      return;
    }
    const s = last.result.streak;
    sfx.right(s);
    hapticSuccess();
    if (multiplier(s) > multiplier(s - 1)) sfx.heat(multiplier(s));
  }, [last]);

  useEffect(() => {
    if (phase !== 'over') return;
    sfx.buzzer();
    const id = setTimeout(() => finish.current(played), TIME_UP_MS);
    return () => clearTimeout(id);
  }, [phase, played]);

  useKeys(key => {
    if (key === 'Escape') onQuit();
    else if (phase === 'paused' && (key === 'Enter' || key === ' ')) game.resume();
    else return false;
    return true;
  });

  const count = shown?.result.right
    ? (album[question.player.id] ?? 0) + played.filter(p => p.result.right && p.question.player.id === question.player.id).length
    : 0;

  return (
    <main className="play" data-phase={phase} data-heat={multiplier(streak)}>
      <Scorebug score={last?.result.total ?? 0} clockAt={game.clockAt} running={phase === 'asking'} penalty={right === false} ghost={ghost} onQuit={onQuit} />
      {phase === 'ready' ? (
        <Intro duel={duel} />
      ) : (
        <Stage
          question={question}
          turn={index}
          field={field}
          state={shown ? (right ? 'right' : 'wrong') : phase === 'over' ? 'wrong' : 'asking'}
          askedAt={state.askedAt}
          revealMs={BLITZ.revealMs}
          pointsAt={t => blitzPoints(t) * multiplier(streak)}
          earned={shown?.result.points}
          tag={tagFor(count)}
          onTap={game.skip}
        >
          <Combo streak={streak} />
        </Stage>
      )}
      <AnswerGrid
        key={index}
        choices={question.choices}
        picked={shown ? shown.choice : phase === 'over' ? -1 : null}
        answer={question.player.id}
        onPick={game.answer}
        onSkip={game.skip}
        disabled={phase === 'ready' || phase === 'paused' || phase === 'over'}
      />
      {phase === 'paused' && (
        <div className="curtain">
          <h2>Paused</h2>
          <p>You left, so that one counts as a miss. No looking it up.</p>
          <button type="button" className="slab" onClick={game.resume} autoFocus>
            Keep going
          </button>
        </div>
      )}
      {phase === 'over' && (
        <div className="time-up" aria-hidden="true">
          <b>Time!</b>
        </div>
      )}
      <p className="sr-only" aria-live="assertive">
        {shown && `${right ? `Right, plus ${formatScore(shown.result.points)}` : 'Wrong'}. ${fullName(question.player)}.`}
      </p>
    </main>
  );
}

function Intro({ duel }: { duel?: Duel }) {
  const width = Math.min(window.innerWidth, 1100) - 40;
  return (
    <section className="stage intro">
      <div className="intro-type">
        <FitText text={duel ? `Beat ${duel.name}` : '60 seconds'} width={width} max={150} />
        <FitText text={duel ? 'Same players' : 'Name them all'} width={width} max={150} />
      </div>
    </section>
  );
}
