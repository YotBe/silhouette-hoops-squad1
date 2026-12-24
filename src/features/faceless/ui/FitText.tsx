import { useBox } from '../hooks/useBox';
import { fitText } from './fit';

interface Props {
  text: string;
  /** Space to fill, in px. */
  width: number;
  /** Tallest the type may get, in px. */
  max: number;
  /** How much taller a very short word may get to reach the edge. */
  grow?: number;
  className?: string;
}

/** One line of capitals stretched to fill `width`. */
export function FitText({ text, width, max, grow, className = '' }: Props) {
  const caps = text.toLocaleUpperCase('en');
  const { size, wdth } = fitText(caps, width, max, grow);
  return (
    <span className={`fit ${className}`} style={{ fontSize: `${size.toFixed(2)}px`, fontStretch: `${wdth}%` }}>
      {caps}
    </span>
  );
}

/** The same, filling whatever width its container has. */
export function FitLine(props: Omit<Props, 'width'>) {
  const [ref, box] = useBox<HTMLSpanElement>();
  return (
    <span ref={ref} className="fit-line">
      {box.w > 0 && <FitText {...props} width={box.w} />}
    </span>
  );
}
