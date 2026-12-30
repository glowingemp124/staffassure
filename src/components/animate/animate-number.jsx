import { useRef, useEffect } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';

const defaultFormat = (value) => Math.round(value).toLocaleString();

export function AnimateNumber({ value, format = defaultFormat, duration = 1 }) {
  const ref = useRef(null);
  const formatRef = useRef(format);
  const currentRef = useRef(0);
  const isInView = useInView(ref, { once: true });
  const isReduced = useReducedMotion();

  formatRef.current = format;

  useEffect(() => {
    if (!isInView) return undefined;

    const controls = animate(currentRef.current, value, {
      duration: isReduced ? 0 : duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        currentRef.current = latest;
        if (ref.current) ref.current.textContent = formatRef.current(latest);
      },
    });
    return () => controls.stop();
  }, [value, duration, isInView, isReduced]);

  return (
    <>
      <span ref={ref} aria-hidden style={{ fontVariantNumeric: 'tabular-nums' }} />
      <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}>{format(value)}</span>
    </>
  );
}
