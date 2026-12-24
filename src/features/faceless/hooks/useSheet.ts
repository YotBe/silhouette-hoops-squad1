import { useEffect, useState } from 'react';
import { useKeys } from './useKeys';

/** For anything that opens on top of a screen: Escape closes it, Tab stays inside, and the focus goes back where it was. */
export function useSheet(onClose: () => void): void {
  const [before] = useState(() => document.activeElement);
  useKeys(key => key === 'Escape' && (onClose(), true), true);
  useEffect(() => {
    const screen = document.querySelector('.faceless > main');
    screen?.setAttribute('inert', '');
    return () => {
      screen?.removeAttribute('inert');
      if (before instanceof HTMLElement) before.focus({ preventScroll: true });
    };
  }, [before]);
}
