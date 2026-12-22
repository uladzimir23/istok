import { useEffect, useLayoutEffect, useRef, useState } from 'react';

export interface ThumbRect {
  top: number;
  height: number;
}

/**
 * useSlidingThumb — универсальный hook для «двух-thumb'ов» (active + hover)
 * относительно вертикального контейнера.
 *
 * Использование:
 *   const { containerRef, itemRefs, activeThumb, hoverThumb, ready, onLeave, setHover } = useSlidingThumb(activeKey);
 *   ...
 *   <div ref={containerRef} onMouseLeave={onLeave}>
 *     <span style={{ transform: `translateY(${activeThumb?.top}px)`, height: activeThumb?.height }} />
 *     ...
 *     <button ref={(el) => itemRefs.current.set(key, el)} onMouseEnter={() => setHover(key)} />
 *   </div>
 */
export function useSlidingThumb<K extends string>(activeKey: K | null | undefined) {
  const containerRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Map<K, HTMLElement | null>>(new Map());
  const [activeThumb, setActiveThumb] = useState<ThumbRect | null>(null);
  const [hoverThumb, setHoverThumb] = useState<ThumbRect | null>(null);
  const [hoverKey, setHoverKey] = useState<K | null>(null);
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    const measure = (key: K | null | undefined): ThumbRect | null => {
      if (!key) return null;
      const container = containerRef.current;
      const item = itemRefs.current.get(key);
      if (!container || !item) return null;
      const c = container.getBoundingClientRect();
      const r = item.getBoundingClientRect();
      return {
        top: r.top - c.top + (container.scrollTop ?? 0),
        height: r.height,
      };
    };
    const compute = () => {
      setActiveThumb(measure(activeKey));
      setHoverThumb(measure(hoverKey));
    };
    // rAF даёт время на layout после смены content'а.
    const raf = requestAnimationFrame(compute);
    const ro = new ResizeObserver(compute);
    if (containerRef.current) ro.observe(containerRef.current);
    for (const el of itemRefs.current.values()) if (el) ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [activeKey, hoverKey]);

  useEffect(() => {
    if (activeThumb && !ready) {
      const t = requestAnimationFrame(() => setReady(true));
      return () => cancelAnimationFrame(t);
    }
  }, [activeThumb, ready]);

  return {
    containerRef,
    itemRefs,
    activeThumb,
    hoverThumb,
    ready,
    setHover: setHoverKey,
    onLeave: () => setHoverKey(null),
  };
}
