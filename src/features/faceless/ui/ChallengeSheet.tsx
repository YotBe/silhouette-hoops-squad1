import { type FormEvent, type MouseEvent, useRef, useState } from 'react';
import { trackEvent } from '@/utils/analytics';
import { cleanName, duelUrl } from '../game/duel';
import { formatScore } from '../game/format';
import { duelFrom, type Run } from '../game/run';
import { rating } from '../game/scoring';
import { canShare, copyText, shareText, siteOrigin, whatsappUrl } from '../share/links';
import { useKeys } from '../hooks/useKeys';
import { CloseIcon } from './Icons';

interface Props {
  run: Run;
  name: string;
  /** Called with the name used, once a link has been made. */
  onSent: (name: string) => void;
  onPassPhone: (name: string) => void;
  onClose: () => void;
}

function messageFor(run: Run, name: string): string {
  const { score } = run.summary;
  const url = duelUrl(siteOrigin(), duelFrom(run, name));
  const { series } = run;
  const standing = series && series.won + series.lost > 0 ? `${series.won}–${series.lost}. Your turn, ${series.rival}.` : "You don't know ball.";
  return `${standing} ${formatScore(score)} points, rated ${rating(score)}. Same players, 60 seconds:\n${url}`;
}

/** Ask for a name once, then hand the run over as a link or the phone itself. */
export function ChallengeSheet({ run, name: saved, onSent, onPassPhone, onClose }: Props) {
  const [name, setName] = useState(saved);
  const [status, setStatus] = useState('');
  const field = useRef<HTMLInputElement>(null);
  const clean = cleanName(name);
  useKeys(key => key === 'Escape' && (onClose(), true), true);

  const named = (): boolean => {
    if (clean) return true;
    setStatus('Put a name on it first.');
    field.current?.focus();
    return false;
  };

  const done = (text: string) => {
    setStatus(text);
    onSent(clean);
    trackEvent('duel_created', { series: !!run.series });
  };

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (!named()) return;
    const outcome = await shareText(messageFor(run, clean), 'duel');
    if (outcome === 'copied') done('Copied. Paste it in the group chat.');
    if (outcome === 'shared') done('Sent. Now wait for the excuses.');
    if (outcome === 'failed') setStatus('That didn’t work. Try WhatsApp.');
  };

  const copy = async () => {
    if (named() && (await copyText(messageFor(run, clean)))) done('Copied. Paste it in the group chat.');
  };

  const whatsapp = (e: MouseEvent) => {
    if (named()) done('Sent. Now wait for the excuses.');
    else e.preventDefault();
  };

  return (
    <div className="sheet-back" onClick={e => e.target === e.currentTarget && onClose()}>
      <form className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title" onSubmit={send}>
        <button type="button" className="sheet-close" onClick={onClose} aria-label="Close">
          <CloseIcon />
        </button>
        <h2 id="sheet-title">{formatScore(run.summary.score)} to beat</h2>
        <p>They get the same players and race you live.</p>
        <label>
          Your name
          <input
            ref={field}
            value={name}
            onChange={e => setName(e.target.value)}
            maxLength={14}
            placeholder="So they know who beat them"
            autoComplete="nickname"
            enterKeyHint="send"
            autoFocus={!saved}
            dir="auto"
          />
        </label>
        <button type="submit" className="slab">
          {canShare() ? 'Send the link' : 'Copy the link'}
        </button>
        <div className="sheet-more">
          <a className="slab line" href={whatsappUrl(messageFor(run, clean))} target="_blank" rel="noreferrer" onClick={whatsapp}>
            WhatsApp
          </a>
          {canShare() ? (
            <button type="button" className="slab line" onClick={copy}>
              Copy
            </button>
          ) : null}
          <button type="button" className="slab line" onClick={() => onPassPhone(clean)}>
            Pass the phone
          </button>
        </div>
        <p role="status">{status}</p>
      </form>
    </div>
  );
}
