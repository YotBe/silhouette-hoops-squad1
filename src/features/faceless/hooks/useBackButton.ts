import { useEffect, useRef } from 'react';

const MARK = 'faceless';

/**
 * While `away` from home, the phone's back button calls `onBack` instead of
 * leaving the game. Return true if there is still something to go back from.
 */
export function useBackButton(away: boolean, onBack: () => boolean): void {
  const latest = useRef(onBack);
  useEffect(() => {
    latest.current = onBack;
  });
  useEffect(() => {
    if (!away) return;
    const mark = () => window.history.pushState(MARK, '');
    const onPop = () => {
      if (latest.current()) mark();
    };
    try {
      mark();
    } catch {
      return; // Sandboxed frames.
    }
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      if (window.history.state === MARK) window.history.back();
    };
  }, [away]);
}
