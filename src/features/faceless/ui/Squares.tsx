import { DAILY } from '../game/config';
import type { DailyAnswer } from '../game/daily';

const grade = (a?: DailyAnswer): string => (!a ? 'open' : !a.right ? 'miss' : a.points >= DAILY.fastPoints ? 'fast' : 'slow');

/** The five rounds of a daily. */
export function Squares({ answers, current }: { answers: DailyAnswer[]; current?: number }) {
  const right = answers.filter(a => a.right).length;
  return (
    <span className="squares" role="img" aria-label={`${right} right out of ${answers.length} played`}>
      {DAILY.order.map((type, i) => (
        <i key={type} data-grade={grade(answers[i])} data-current={i === current || undefined} />
      ))}
    </span>
  );
}
