import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import styles from './Segmented.module.scss';

interface SegmentOption<V extends string = string> {
  value: V;
  label: ReactNode;
}

interface SegmentedProps<V extends string = string> {
  value: V;
  onChange: (v: V) => void;
  options: SegmentOption<V>[];
  className?: string;
  ariaLabel?: string;
}

interface Rect {
  x: number;
  w: number;
}

// brand-lab .segmented — 3+ options в pill-стрипе.
// Внутри — 2 скользящих thumb'а: active (persistent) и hover (транзиентный).
// Оба позиционируются через inline transform+width, JS измеряет ширины кнопок.
export function Segmented<V extends string = string>({
  value,
  onChange,
  options,
  className = '',
  ariaLabel,
}: SegmentedProps<V>) {
  const containerRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [activeRect, setActiveRect] = useState<Rect | null>(null);
  const [hoverRect, setHoverRect] = useState<Rect | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  // justShown: thumb перешёл из invisible → visible. Один frame без transform
  // transition — пилюля появляется ПОД курсором, не слайдится от active'а.
  // Между уже видимыми hover'ами slide остаётся.
  const [justShown, setJustShown] = useState(false);
  const wasAwayRef = useRef(false);

  const activeIdx = options.findIndex((o) => o.value === value);

  useLayoutEffect(() => {
    const compute = () => {
      const c = containerRef.current?.getBoundingClientRect();
      if (!c) return;
      const measure = (idx: number): Rect | null => {
        if (idx < 0 || idx >= btnRefs.current.length) return null;
        const b = btnRefs.current[idx]?.getBoundingClientRect();
        if (!b) return null;
        return { x: b.left - c.left, w: b.width };
      };
      setActiveRect(measure(activeIdx));
      setHoverRect(hoverIdx != null ? measure(hoverIdx) : null);
    };
    compute();
    const ro = new ResizeObserver(compute);
    if (containerRef.current) ro.observe(containerRef.current);
    for (const el of btnRefs.current) {
      if (el) ro.observe(el);
    }
    window.addEventListener('resize', compute);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', compute);
    };
  }, [activeIdx, hoverIdx, options.length]);

  // Enable transitions только после первого измерения — избегаем "прыжка" thumb'а из (0,0).
  useEffect(() => {
    if (activeRect && !ready) {
      const t = requestAnimationFrame(() => setReady(true));
      return () => cancelAnimationFrame(t);
    }
  }, [activeRect, ready]);

  // Hover thumb: при hover → уезжает на цель; на leave → остаётся на последнем
  // hover-положении и просто fade'ится out (НЕ слайдится обратно к active).
  const lastHoverRectRef = useRef<Rect | null>(null);
  useEffect(() => {
    if (hoverRect) lastHoverRectRef.current = hoverRect;
  }, [hoverRect]);
  const hoverTargetRect = hoverRect ?? lastHoverRectRef.current ?? activeRect;
  const hoverAway = hoverIdx != null && hoverIdx !== activeIdx;

  // Выставляем justShown=true только на переходе false→true (idle → hover).
  // Через RAF снимаем — следующий hover-move будет уже со slide'ом.
  useEffect(() => {
    if (hoverAway && !wasAwayRef.current) {
      setJustShown(true);
      const t = requestAnimationFrame(() => {
        requestAnimationFrame(() => setJustShown(false));
      });
      wasAwayRef.current = hoverAway;
      return () => cancelAnimationFrame(t);
    }
    wasAwayRef.current = hoverAway;
  }, [hoverAway]);

  return (
    <div
      ref={containerRef}
      className={`${styles.segmented} ${className}`}
      role="group"
      aria-label={ariaLabel}
      data-ready={ready || undefined}
      onMouseLeave={() => setHoverIdx(null)}
    >
      {activeRect && (
        <span
          className={styles.thumbActive}
          aria-hidden
          style={{
            transform: `translateX(${activeRect.x}px)`,
            width: activeRect.w,
          }}
        />
      )}
      <span
        className={styles.thumbHover}
        aria-hidden
        data-away={hoverAway || undefined}
        data-just-shown={justShown || undefined}
        style={
          hoverTargetRect
            ? { transform: `translateX(${hoverTargetRect.x}px)`, width: hoverTargetRect.w }
            : undefined
        }
      />
      {options.map((opt, i) => (
        <button
          key={opt.value}
          ref={(el) => {
            btnRefs.current[i] = el;
          }}
          type="button"
          data-nohover
          aria-pressed={opt.value === value}
          onClick={() => onChange(opt.value)}
          onMouseEnter={() => setHoverIdx(i)}
          onFocus={() => setHoverIdx(i)}
          onBlur={() => setHoverIdx((cur) => (cur === i ? null : cur))}
          className={styles.seg}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
