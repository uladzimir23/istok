import {
  useLayoutEffect,
  useState,
  type CSSProperties,
  type RefObject,
} from 'react';

export interface UsePortalPositionOptions {
  /** Trigger element — измеряем от него bounding rect */
  anchorRef: RefObject<HTMLElement | null>;
  /** Popup element — нужен для решения flip-up (сравнение с window.innerHeight) */
  popupRef: RefObject<HTMLElement | null>;
  /** Только когда open — иначе useLayoutEffect no-op */
  open: boolean;
  /** Отступ между anchor и popup (px). Default 4. */
  offset?: number;
  /** Fallback высота popup для решения flip до measurement. Default 280. */
  estimatedHeight?: number;
  /** min-width для popup. Default = anchor width (matchAnchorWidth=true). */
  matchAnchorWidth?: boolean;
}

/**
 * usePortalPosition — вычисляет `position: fixed` style для popup, привязанного
 * к anchor'у. Flip-up если внизу мало места. Sync на scroll/resize.
 *
 * Возвращаемый style кладётся на popup element:
 *   <div style={style} ref={popupRef}>...</div>
 *
 * Popup должен рендериться через createPortal(..., document.body) чтобы
 * position: fixed относился к viewport, а не к parent'у со scroll.
 */
export function usePortalPosition({
  anchorRef,
  popupRef,
  open,
  offset = 4,
  estimatedHeight = 280,
  matchAnchorWidth = true,
}: UsePortalPositionOptions): CSSProperties | null {
  const [style, setStyle] = useState<CSSProperties | null>(null);

  useLayoutEffect(() => {
    if (!open) {
      setStyle(null);
      return;
    }
    const update = () => {
      const anchor = anchorRef.current;
      if (!anchor) return;
      const rect = anchor.getBoundingClientRect();
      const popup = popupRef.current;
      const popupH = popup?.offsetHeight ?? estimatedHeight;
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUp = spaceBelow < popupH + offset && rect.top > popupH + offset;
      setStyle({
        position: 'fixed',
        left: Math.round(rect.left),
        top: openUp
          ? Math.round(rect.top - offset)
          : Math.round(rect.bottom + offset),
        ...(matchAnchorWidth ? { width: Math.round(rect.width) } : null),
        transform: openUp ? 'translateY(-100%)' : undefined,
        zIndex: 1000,
      });
    };
    update();
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [open, anchorRef, popupRef, offset, estimatedHeight, matchAnchorWidth]);

  return style;
}
