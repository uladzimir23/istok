import { useEffect, useRef, useState } from 'react';

/**
 * useTicker — плавный переход числа к target через rAF-loop.
 * Использует ease-out-cubic для естественного затухания.
 *
 *   const calls = useTicker(callCount);
 *   <div>{calls.toLocaleString()}</div>
 *
 * Каждое изменение target запускает новую анимацию от текущего значения.
 * Если prefers-reduced-motion — переключаемся мгновенно.
 */
export function useTicker(target: number, durationMs = 600): number {
  const [value, setValue] = useState(target);
  const rafRef = useRef<number | null>(null);
  const fromRef = useRef(target);

  useEffect(() => {
    // Prefers reduced motion → мгновенно.
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setValue(target);
      return;
    }
    if (target === value) return;

    fromRef.current = value;
    const from = fromRef.current;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      // ease-out-cubic
      const eased = 1 - Math.pow(1 - t, 3);
      const next = from + (target - from) * eased;
      setValue(target - from >= 0 ? Math.min(target, next) : Math.max(target, next));
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setValue(target);
        rafRef.current = null;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, durationMs]);

  return value;
}
