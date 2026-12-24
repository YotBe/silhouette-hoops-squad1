import { useCallback, useEffect, useMemo, useState } from 'react';
import { type DailyAnswer, dailyQuestions, gradeDaily } from '../game/daily';
import type { Question, SportFilter } from '../game/questions';
import { toTenths } from '../game/scoring';
import { fieldsFor } from './useBlitz';

export type DailyPhase = 'asking' | 'showing' | 'done';

export interface DailyGame {
  phase: DailyPhase;
  questions: Question[];
  index: number;
  question: Question;
  field: string;
  askedAt: number;
  /** Tile tapped in this round. */
  picked: number | null;
  answer: (choice: number) => void;
  next: () => void;
}

/**
 * Today's five rounds. Answers are saved one by one, so leaving and coming
 * back picks up at the next round instead of starting over.
 */
export function useDaily(key: string, sport: SportFilter, saved: DailyAnswer[], onAnswer: (all: DailyAnswer[]) => void): DailyGame {
  const questions = useMemo(() => dailyQuestions(key, sport), [key, sport]);
  const fields = useMemo(() => fieldsFor(questions), [questions]);
  const [index, setIndex] = useState(Math.min(saved.length, questions.length - 1));
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(saved.length >= questions.length);
  const [askedAt, setAskedAt] = useState(() => performance.now());
  const phase: DailyPhase = done ? 'done' : picked === null ? 'asking' : 'showing';

  useEffect(() => setAskedAt(performance.now()), [index]);

  const answer = useCallback(
    (choice: number) => {
      if (phase !== 'asking') return;
      const q = questions[index];
      const right = q.choices[choice]?.id === q.player.id;
      setPicked(choice);
      onAnswer([...saved.slice(0, index), gradeDaily(right, toTenths(performance.now() - askedAt))]);
    },
    [phase, questions, index, saved, askedAt, onAnswer],
  );

  const next = useCallback(() => {
    if (phase !== 'showing') return;
    if (index + 1 >= questions.length) {
      setDone(true);
      return;
    }
    setPicked(null);
    setIndex(index + 1);
  }, [phase, index, questions.length]);

  return { phase, questions, index, question: questions[index], field: fields[index], askedAt, picked, answer, next };
}
