import { useEffect, useRef, useState } from 'react';
import { formatScore } from '../game/format';

interface Props {
  value: number;
  /** Start here instead of at `value`. */
  from?: number;
  ms?: number;
  format?: (n: number) => string;
  className?: string;
}

/** A number that rolls to its new value. */
export function CountUp({ value, from, ms = 380, format = formatScore, className }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const current = useRef(from ?? value);
  // Written once; after that the element is updated directly.
  const [initial] = useState(() => format(current.current));

  useEffect(() => {
    const start = performance.now();
    const origin = current.current;
    let id = 0;
    const step = () => {
      const t = Math.min(1, (performance.now() - start) / ms);
      current.current = origin + (value - origin) * (1 - (1 - t) ** 3);
      if (ref.current) ref.current.textContent = format(current.current);
      if (t < 1) id = requestAnimationFrame(step);
    };
    step();
    return () => cancelAnimationFrame(id);
  }, [value, ms, format]);

  return (
    <span ref={ref} className={className}>
      {initial}
    </span>
  );
}
