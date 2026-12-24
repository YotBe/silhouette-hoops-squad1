import type { Player } from '../data/types';
import { useBox } from '../hooks/useBox';
import { useKeys } from '../hooks/useKeys';
import { FitText } from './FitText';
import { CheckIcon, CloseIcon } from './Icons';

interface Props {
  choices: Player[];
  /** Index tapped, -1 for none; null while the question is open. */
  picked: number | null;
  answer: string;
  onPick: (index: number) => void;
  /** Tapping again after answering. */
  onSkip: () => void;
  disabled?: boolean;
}

/** Four names in the thumb zone. Keys 1–4 work too. */
export function AnswerGrid({ choices, picked, answer, onPick, onSkip, disabled }: Props) {
  const [ref, box] = useBox<HTMLDivElement>();
  const open = picked === null;
  const columns = box.w >= 720 ? 4 : 2;
  const inner = (box.w - 16 - (columns - 1) * 8) / columns - 26;

  const press = (i: number) => {
    if (disabled) return;
    if (open) onPick(i);
    else onSkip();
  };

  useKeys(key => {
    if (disabled) return false;
    const i = ['1', '2', '3', '4'].indexOf(key);
    if (i >= 0) press(i);
    else if (!open && (key === 'Enter' || key === ' ')) onSkip();
    else return false;
    return true;
  });

  const stateOf = (p: Player, i: number) => (open ? 'open' : p.id === answer ? 'right' : i === picked ? 'wrong' : 'rest');

  return (
    <div ref={ref} className="answers" data-columns={columns}>
      {choices.map((p, i) => {
        const state = stateOf(p, i);
        return (
          <button key={p.id} type="button" className="answer" data-state={state} disabled={disabled} onPointerDown={() => press(i)} onClick={e => e.detail === 0 && press(i)}>
            {p.first && <small>{p.first}</small>}
            <FitText text={p.last} width={inner} max={Math.min(46, 30 + inner * 0.06)} grow={1.2} />
            {state === 'right' && <CheckIcon />}
            {state === 'wrong' && <CloseIcon />}
            <kbd>{i + 1}</kbd>
          </button>
        );
      })}
    </div>
  );
}
