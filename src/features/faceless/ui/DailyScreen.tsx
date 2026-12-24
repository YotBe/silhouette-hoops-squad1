import { useEffect, useRef } from 'react';
import { hapticError, hapticSuccess } from '@/utils/haptics';
import { sfx } from '../audio/sound';
import { fullName } from '../data';
import { DAILY } from '../game/config';
import { type DailyAnswer, dailyNumber, dailyTotal } from '../game/daily';
import type { SportFilter } from '../game/questions';
import { dailyPoints } from '../game/scoring';
import { useDaily } from '../hooks/useDaily';
import { useKeys } from '../hooks/useKeys';
import { AnswerGrid } from './AnswerGrid';
import { CountUp } from './CountUp';
import { DailyResult } from './DailyResult';
import { ArrowIcon, CloseIcon } from './Icons';
import { Squares } from './Squares';
import { Stage } from './Stage';

interface Props {
  day: string;
  sport: SportFilter;
  answers: DailyAnswer[];
  streak: number;
  /** All answers so far, and who was named if the last one was right. */
  onAnswer: (all: DailyAnswer[], named: string | null) => void;
  onPlay: () => void;
  onHome: () => void;
  onOpenSticker: (id: string) => void;
}

/** Five rounds, one of each kind, one shot. The same for everyone today. */
export function DailyScreen({ day, sport, answers, streak, onAnswer, onPlay, onHome, onOpenSticker }: Props) {
  const save = (all: DailyAnswer[]) => onAnswer(all, all[all.length - 1].right ? game.question.player.id : null);
  const game = useDaily(day, sport, answers, save);
  const { phase, question, index, picked } = game;
  const shown = phase === 'showing' ? answers[index] : null;
  const next = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!shown) return;
    next.current?.focus({ preventScroll: true });
    if (shown.right) {
      sfx.right(index + 1);
      hapticSuccess();
    } else {
      sfx.wrong();
      hapticError();
    }
  }, [shown, index]);

  useKeys(key => key === 'Escape' && (onHome(), true));

  if (phase === 'done') {
    return <DailyResult day={day} sport={sport} answers={answers} questions={game.questions} streak={streak} onPlay={onPlay} onHome={onHome} onOpenSticker={onOpenSticker} />;
  }

  return (
    <main className="play daily">
      <header className="bug">
        <button type="button" className="bug-quit" onClick={onHome} aria-label="Back">
          <CloseIcon />
        </button>
        <div className="bug-side bug-me">
          <small>Daily #{dailyNumber(day)}</small>
          <CountUp className="bug-score" value={dailyTotal(answers)} />
        </div>
        <div className="bug-squares">
          <Squares answers={answers} current={index} />
        </div>
      </header>
      <Stage
        question={question}
        turn={index}
        field={game.field}
        state={shown ? (shown.right ? 'right' : 'wrong') : 'asking'}
        askedAt={game.askedAt}
        revealMs={DAILY.revealMs}
        pointsAt={dailyPoints}
        earned={shown?.points}
      />
      <div className="daily-foot">
        <AnswerGrid key={index} choices={question.choices} picked={picked} answer={question.player.id} onPick={game.answer} onSkip={() => undefined} />
        {shown && (
          <button ref={next} type="button" className="daily-next" onClick={game.next}>
            <p>{question.player.fact}</p>
            <span className="slab">
              {index + 1 < DAILY.order.length ? 'Next' : 'See result'} <ArrowIcon />
            </span>
          </button>
        )}
      </div>
      <p className="sr-only" aria-live="assertive">
        {shown && `${shown.right ? `Right, ${shown.points} points` : 'Wrong'}. ${fullName(question.player)}. ${question.player.fact}`}
      </p>
    </main>
  );
}
