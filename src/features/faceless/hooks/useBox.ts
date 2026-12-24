import { type RefObject, useLayoutEffect, useRef, useState } from 'react';

export interface Box {
  w: number;
  h: number;
}

/** The size of an element, measured before first paint and kept up to date. */
export function useBox<T extends HTMLElement>(): [RefObject<T>, Box] {
  const ref = useRef<T>(null);
  const [box, setBox] = useState<Box>({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setBox(b => (b.w === el.clientWidth && b.h === el.clientHeight ? b : { w: el.clientWidth, h: el.clientHeight }));
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(read);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, box];
}
