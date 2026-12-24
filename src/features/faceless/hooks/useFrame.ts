import { useEffect, useRef } from 'react';

/** Run `onFrame` once per animation frame while `active`. */
export function useFrame(active: boolean, onFrame: (now: number) => void): void {
  const latest = useRef(onFrame);
  useEffect(() => {
    latest.current = onFrame;
  });
  useEffect(() => {
    if (!active) return;
    let id = 0;
    const loop = () => {
      latest.current(performance.now());
      id = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(id);
  }, [active]);
}
