import { useEffect, useRef } from 'react';

const MARK = 'faceless';

/** While `away` from home, the phone's back button returns home instead of leaving. */
export function useBackButton(away: boolean, goHome: () => void): void {
  const latest = useRef(goHome);
  useEffect(() => {
    latest.current = goHome;
  });
  useEffect(() => {
    if (!away) return;
    const onPop = () => latest.current();
    try {
      window.history.pushState(MARK, '');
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
