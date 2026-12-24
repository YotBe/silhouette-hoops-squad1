import { type CSSProperties, type ReactNode, useRef, useState } from 'react';
import { INK, onField } from '../art/field';
import { fullName } from '../data';
import { formatScore } from '../game/format';
import type { Question } from '../game/questions';
import { toTenths } from '../game/scoring';
import { useBox } from '../hooks/useBox';
import { useFrame } from '../hooks/useFrame';
import { Burst, Court } from './Court';
import { FitText } from './FitText';
import { describeClue, PROMPT } from './prompt';
import { Puzzle } from './Puzzle';
import { Sticker } from './Sticker';

export type StageState = 'asking' | 'right' | 'wrong';

interface Props {
  question: Question;
  /** Changes with every question: drives the wipe. */
  turn: number;
  field: string;
  state: StageState;
  askedAt: number;
  revealMs: number;
  /** Points on offer after this many tenths of a second. */
  pointsAt: (tenths: number) => number;
  /** Points just earned. */
  earned?: number;
  /** Tag on the sticker, e.g. "New". */
  tag?: string | null;
  onTap?: () => void;
  children?: ReactNode;
}

/** What a new field wipes over: the colour that was showing before it. */
function useUnderlay(turn: number, showing: string): string {
  const [seen, setSeen] = useState({ turn, showing, under: showing });
  if (seen.turn !== turn) setSeen({ turn, showing, under: seen.showing });
  else if (seen.showing !== showing) setSeen({ ...seen, showing });
  return seen.under;
}

/** The colour field a question plays out on. Shared by blitz and daily. */
export function Stage({ question, turn, field, state, askedAt, revealMs, pointsAt, earned = 0, tag, onTap, children }: Props) {
  const root = useRef<HTMLElement>(null);
  const price = useRef<HTMLSpanElement>(null);
  const [body, box] = useBox<HTMLDivElement>();
  const asking = state === 'asking';
  const { player, type, shirt } = question;
  const showing = state === 'wrong' ? INK : field;
  const colors = onField(showing);
  const under = useUnderlay(turn, showing);

  useFrame(asking, now => {
    const elapsed = Math.max(0, now - askedAt);
    const p = Math.min(1, elapsed / revealMs).toFixed(4);
    root.current?.querySelectorAll<HTMLElement>('[data-p]').forEach(el => el.style.setProperty('--p', p));
    if (price.current) price.current.textContent = String(pointsAt(toTenths(elapsed)));
  });

  const lineWidth = box.w - 28;
  const lineMax = Math.min(104, Math.max(56, box.h * 0.26));

  return (
    <section
      ref={root}
      className="stage"
      data-state={state}
      style={{ '--under': under, '--field': field, '--type': colors.type, '--on-type': colors.onType, '--tone': colors.tone, '--ask': colors.ask } as CSSProperties}
      onPointerDown={onTap}
    >
      <div key={`field-${turn}`} className="stage-field">
        <Court sport={player.sport} />
      </div>
      {children}
      <div ref={body} className="stage-body" role="img" aria-label={asking ? describeClue(question) : fullName(player)}>
        <div key={turn} className="stage-art" data-type={type}>
          {state === 'right' && <Burst />}
          {asking || type === 'face' ? (
            <div className="clue">
              <Puzzle question={question} box={box} revealMs={revealMs} />
            </div>
          ) : (
            <div className="clue landed">
              <Sticker player={player} shirt={shirt} />
            </div>
          )}
          {!asking && tag && <b className="sticker-tag">{tag}</b>}
        </div>
        <div key={`meter-${turn}`} className="meter" data-p data-fixed={type === 'face' || type === 'shirt' ? undefined : ''}>
          <span ref={price} className="price">
            {formatScore(asking ? pointsAt(0) : earned)}
          </span>
        </div>
      </div>
      <div className="stage-type" style={{ height: lineMax * 0.72 + 30 }}>
        {asking ? (
          <div key={`ask-${turn}`} className="prompt">
            <FitText text={PROMPT[type]} width={lineWidth} max={lineMax} />
          </div>
        ) : (
          <div key={`name-${turn}`} className="name">
            {player.first && <span className="name-first">{player.first}</span>}
            <FitText text={player.last} width={lineWidth} max={lineMax} />
          </div>
        )}
      </div>
    </section>
  );
}
