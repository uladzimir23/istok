import {
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  forwardRef,
  type CSSProperties,
  type ReactNode,
  type MutableRefObject,
} from 'react';
import { createPortal } from 'react-dom';
import styles from './ListboxDropdown.module.scss';

export interface ListboxDropdownProps {
  id: string;
  open: boolean;
  children: ReactNode;
  emptyContent?: ReactNode;
  portal?: boolean;
  style?: CSSProperties;
  containerRef?: MutableRefObject<HTMLElement | null>;
  activeThumb?: { top: number; height: number } | null;
  hoverThumb?: { top: number; height: number } | null;
  thumbReady?: boolean;
  onMouseLeave?: () => void;
}

export const ListboxDropdown = forwardRef<HTMLDivElement, ListboxDropdownProps>(
  ({ id, open, children, emptyContent, portal = true, style, containerRef, activeThumb, hoverThumb, thumbReady, onMouseLeave }, ref) => {
    const localRef = useRef<HTMLDivElement | null>(null);
    useImperativeHandle(ref, () => localRef.current as HTMLDivElement, []);

    if (!open) return null;

    const away =
      hoverThumb != null &&
      activeThumb != null &&
      (hoverThumb.top !== activeThumb.top || hoverThumb.height !== activeThumb.height);

    const content = (
      <div
        id={id}
        role="listbox"
        ref={(el) => {
          localRef.current = el;
          if (containerRef) containerRef.current = el;
        }}
        className={styles.list}
        data-portal={portal ? undefined : 'false'}
        data-thumb-ready={thumbReady ? 'true' : undefined}
        onMouseDown={(e) => e.preventDefault()}
        onMouseLeave={onMouseLeave}
        tabIndex={-1}
        style={style}
      >
        {activeThumb && (
          <span
            className={styles.thumb}
            aria-hidden
            style={{ transform: `translateY(${activeThumb.top}px)`, height: activeThumb.height }}
          />
        )}
        {(hoverThumb ?? activeThumb) && (
          <span
            className={styles.thumbHover}
            aria-hidden
            data-away={away ? 'true' : undefined}
            style={{
              transform: `translateY(${(hoverThumb ?? activeThumb!).top}px)`,
              height: (hoverThumb ?? activeThumb!).height,
            }}
          />
        )}
        {emptyContent ?? children}
      </div>
    );

    return portal ? createPortal(content, document.body) : content;
  },
);

ListboxDropdown.displayName = 'ListboxDropdown';

// ── Thumb measurement hook ────────────────────────────────────────────

export interface UseListboxThumbsArgs {
  open: boolean;
  activeIdx: number;
  hoverIdx: number | null;
  itemKeys: string[];
  listRef: MutableRefObject<HTMLElement | null>;
  itemRefs: MutableRefObject<Map<string, HTMLElement | null>>;
}

interface Rect { top: number; height: number }

export function useListboxThumbs({ open, activeIdx, hoverIdx, itemKeys, listRef, itemRefs }: UseListboxThumbsArgs): {
  active: Rect | null;
  hover: Rect | null;
  ready: boolean;
} {
  const [active, setActive] = useState<Rect | null>(null);
  const [hover, setHover] = useState<Rect | null>(null);
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    if (!open) { setActive(null); setHover(null); setReady(false); return; }
    const list = listRef.current;
    if (!list) return;
    const listRect = list.getBoundingClientRect();
    const measure = (idx: number): Rect | null => {
      const key = itemKeys[idx];
      if (!key) return null;
      const el = itemRefs.current.get(key);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { top: r.top - listRect.top + list.scrollTop, height: r.height };
    };
    setActive(measure(activeIdx));
    setHover(hoverIdx != null ? measure(hoverIdx) : null);
  }, [open, activeIdx, hoverIdx, itemKeys, listRef, itemRefs]);

  useEffect(() => {
    if (active && !ready) {
      const raf = requestAnimationFrame(() => setReady(true));
      return () => cancelAnimationFrame(raf);
    }
  }, [active, ready]);

  return { active, hover, ready };
}
