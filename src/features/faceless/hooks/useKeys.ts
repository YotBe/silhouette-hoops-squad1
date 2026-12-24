import { type RefObject, useEffect, useRef } from 'react';

type Handler = (key: string) => boolean | void;

/** Everything listening for keys, newest last. The newest gets the first say. */
const layers: Array<{ handler: RefObject<Handler>; modal: boolean }> = [];

/** Typing in a field, and pressing the button or link that has the focus, are not shortcuts. */
function isTaken({ key, target }: KeyboardEvent): boolean {
  if (key === 'Escape' || !(target instanceof Element)) return false;
  return target instanceof HTMLInputElement || ((key === 'Enter' || key === ' ') && !!target.closest('button, a'));
}

function onKeyDown(e: KeyboardEvent): void {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || isTaken(e)) return;
  for (let i = layers.length - 1; i >= 0; i--) {
    const { handler, modal } = layers[i];
    if (handler.current?.(e.key)) {
      e.preventDefault();
      return;
    }
    if (modal) return;
  }
}

/**
 * Keyboard shortcuts for the whole window. Return true to claim a key. A `modal`
 * layer keeps every key from the screens below it.
 */
export function useKeys(onKey: Handler, modal = false): void {
  const handler = useRef(onKey);
  useEffect(() => {
    handler.current = onKey;
  });
  useEffect(() => {
    const layer = { handler, modal };
    if (!layers.length) window.addEventListener('keydown', onKeyDown);
    layers.push(layer);
    return () => {
      layers.splice(layers.indexOf(layer), 1);
      if (!layers.length) window.removeEventListener('keydown', onKeyDown);
    };
  }, [modal]);
}
