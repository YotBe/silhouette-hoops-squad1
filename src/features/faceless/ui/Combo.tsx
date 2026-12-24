import { BLITZ } from '../game/config';
import { multiplier } from '../game/scoring';

const HEAT = ['', '', 'Heating up', 'On fire', 'Unguardable', 'Generational'];

/** True for the answer that just raised the multiplier. */
const steppedUp = (streak: number): boolean => streak > 0 && multiplier(streak) > multiplier(streak - 1);

/** The multiplier, how close the next one is, and a shout when it goes up. */
export function Combo({ streak }: { streak: number }) {
  const level = multiplier(streak);
  const maxed = level === BLITZ.maxMultiplier;
  const filled = maxed ? BLITZ.comboStep : streak % BLITZ.comboStep;
  return (
    <div className="combo" data-level={level} aria-label={`${streak} in a row, times ${level}`}>
      <b key={level}>
        <small>x</small>
        {level}
      </b>
      {steppedUp(streak) && (
        <em key={`heat-${level}`} aria-hidden="true">
          {HEAT[level]}
        </em>
      )}
      <span className="pips" aria-hidden="true">
        {Array.from({ length: BLITZ.comboStep }, (_, i) => (
          <i key={i} data-on={i < filled || undefined} />
        ))}
      </span>
    </div>
  );
}
