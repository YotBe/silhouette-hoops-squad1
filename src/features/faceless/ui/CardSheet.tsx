import { useEffect, useState } from 'react';
import type { Run } from '../game/run';
import { useKeys } from '../hooks/useKeys';
import { drawCard } from '../share/card';
import { canShareFiles, shareImage, siteOrigin } from '../share/links';
import { CloseIcon } from './Icons';

/** The run as a picture. Drawn first, so sharing it is a single tap. */
export function CardSheet({ run, onClose }: { run: Run; onClose: () => void }) {
  const [card, setCard] = useState<{ blob: Blob; url: string } | null>(null);
  const [failed, setFailed] = useState(false);
  useKeys(key => key === 'Escape' && (onClose(), true), true);

  useEffect(() => {
    let url = '';
    let gone = false;
    drawCard(run, new URL(siteOrigin()).host)
      .then(blob => {
        if (gone) return;
        url = URL.createObjectURL(blob);
        setCard({ blob, url });
      })
      .catch(() => setFailed(true));
    return () => {
      gone = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [run]);

  return (
    <div className="sheet-back" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="sheet card-sheet" role="dialog" aria-modal="true" aria-label="Share card">
        <button type="button" className="sheet-close" onClick={onClose} aria-label="Close">
          <CloseIcon />
        </button>
        <div className="card-frame">{card && <img src={card.url} alt="Your result as a picture" width="1080" height="1350" />}</div>
        {failed ? (
          <p role="alert">Couldn’t draw the card on this browser.</p>
        ) : (
          <button type="button" className="slab" disabled={!card} onClick={() => card && shareImage(card.blob, siteOrigin())} autoFocus>
            {canShareFiles() ? 'Share' : 'Save picture'}
          </button>
        )}
      </div>
    </div>
  );
}
