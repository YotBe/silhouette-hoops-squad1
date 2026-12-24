import { useCallback, useEffect, useMemo, useReducer } from 'react';
import { fieldFor } from '../art/field';
import { kitOf } from '../data';
import { blitzReducer, type BlitzState, createBlitz, type Played } from '../game/blitz';
import { BLITZ } from '../game/config';
import type { Question, SportFilter } from '../game/questions';

/** Taps closer than this to the last answer are part of the same tap. */
const SKIP_AFTER_MS = 320;

const now = () => performance.now();

/** A field colour per question, each different from the one before it. */
export function fieldsFor(deck: readonly Question[]): string[] {
  const out: string[] = [];
  deck.forEach((q, i) => out.push(fieldFor(kitOf(q.player.shirts[q.shirt]), i, out[i - 1])));
  return out;
}

export interface BlitzGame {
  state: BlitzState;
  question: Question;
  field: string;
  /** The answer on screen, if one is being shown. */
  shown: Played | null;
  begin: () => void;
  answer: (choice: number) => void;
  /** Move on early. */
  skip: () => void;
  resume: () => void;
  /** Time left at `t` (performance.now). */
  clockAt: (t: number) => number;
}

/** Runs the blitz state machine against the real clock. */
export function useBlitz(seed: string, sport: SportFilter): BlitzGame {
  const [state, dispatch] = useReducer(blitzReducer, null, () => createBlitz(seed, sport));
  const fields = useMemo(() => fieldsFor(state.deck), [state.deck]);
  const { phase, index, clockMs, askedAt, played } = state;
  const last = played[played.length - 1] ?? null;
  const shown = last && last.question === state.deck[index] ? last : null;

  useEffect(() => {
    if (phase === 'asking') {
      const id = setTimeout(() => dispatch({ type: 'timeout' }), Math.max(0, clockMs - (now() - askedAt)));
      return () => clearTimeout(id);
    }
    if (phase === 'showing' && last) {
      const id = setTimeout(() => dispatch({ type: 'next', now: now() }), last.result.right ? BLITZ.showRightMs : BLITZ.showWrongMs);
      return () => clearTimeout(id);
    }
  }, [phase, clockMs, askedAt, last]);

  useEffect(() => {
    const onHide = () => document.hidden && dispatch({ type: 'pause', now: now() });
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, []);

  const begin = useCallback(() => dispatch({ type: 'begin', now: now() }), []);
  const answer = useCallback((choice: number) => dispatch({ type: 'answer', choice, now: now() }), []);
  const resume = useCallback(() => dispatch({ type: 'next', now: now() }), []);
  const answeredAt = last ? askedAt + last.result.tenths * 100 : 0;
  const skip = useCallback(() => {
    if (phase === 'showing' && now() - answeredAt > SKIP_AFTER_MS) dispatch({ type: 'next', now: now() });
  }, [phase, answeredAt]);
  const clockAt = useCallback((t: number) => (phase === 'asking' ? Math.max(0, clockMs - (t - askedAt)) : clockMs), [phase, clockMs, askedAt]);

  return { state, question: state.deck[index], field: fields[index], shown, begin, answer, skip, resume, clockAt };
}
