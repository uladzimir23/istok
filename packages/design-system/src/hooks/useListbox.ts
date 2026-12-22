import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';

export interface ListboxOption<V extends string = string> {
  value: V;
  label: ReactNode;
  /** Optional secondary text (правая колонка в item). Combobox filter ищет по label только. */
  hint?: ReactNode;
  disabled?: boolean;
}

export type ListboxMode = 'single' | 'multi';

export interface UseListboxOptions<V extends string> {
  options: ListboxOption<V>[];
  /** Single: current value (string) или null. Multi: массив выбранных. */
  value: V | V[] | null | undefined;
  mode?: ListboxMode;
  /** Enable text-filter (для Combobox / MultiCombobox). Default false. */
  filter?: boolean;
  disabled?: boolean;
  /** Called with value to add. Single: replaces. Multi: toggles. */
  onCommit: (next: V) => void;
  /** Called on Backspace-в-пустом-query (single: clear, multi: pop last chip). */
  onBackspacePop?: () => void;
}

export interface UseListboxResult<V extends string> {
  // state
  open: boolean;
  query: string;
  activeIdx: number;
  hoverIdx: number | null;
  filtered: ListboxOption<V>[];
  isSelected: (v: V) => boolean;

  // actions
  openList: () => void;
  closeList: () => void;
  setActiveIdx: (i: number) => void;
  setHoverIdx: (i: number | null) => void;
  setQuery: (q: string) => void;
  handleItemCommit: (v: V, disabled?: boolean) => void;
  onKeyDown: (e: ReactKeyboardEvent<HTMLElement>) => void;
}

/**
 * useListbox — общий state + keyboard nav + filter для custom listbox
 * (Select / Combobox / MultiCombobox).
 *
 * Не рендерит DOM — только держит состояние и handlers. Позиционирование
 * popup — usePortalPosition. Sliding thumb — useSlidingThumb.
 *
 * Клавиатура:
 *   ArrowDown/Up — двигают activeIdx (открывают list если закрыт)
 *   Home/End     — первый/последний
 *   Enter/Space  — commit активной опции
 *   Escape       — close
 *   Backspace    — при пустом query → onBackspacePop (multi: pop chip)
 *
 * Single mode: commit закрывает list. Multi mode: остаётся open.
 */
export function useListbox<V extends string>({
  options,
  value,
  mode = 'single',
  filter = false,
  disabled = false,
  onCommit,
  onBackspacePop,
}: UseListboxOptions<V>): UseListboxResult<V> {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState<number>(-1);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const isSelected = useCallback(
    (v: V) => (Array.isArray(value) ? value.includes(v) : value === v),
    [value],
  );

  const filtered = useMemo(() => {
    if (!filter) return options;
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => {
      const label = typeof o.label === 'string' ? o.label : String(o.value);
      return label.toLowerCase().includes(q);
    });
  }, [options, filter, query]);

  const openList = useCallback(() => {
    if (disabled) return;
    setOpen(true);
    // Для single — активируем текущий выбор; для multi — просто первый.
    const startIdx = Array.isArray(value)
      ? filtered.length > 0
        ? 0
        : -1
      : (() => {
          const i = filtered.findIndex((o) => o.value === value);
          return i >= 0 ? i : filtered.length > 0 ? 0 : -1;
        })();
    setActiveIdx(startIdx);
  }, [disabled, filtered, value]);

  const closeList = useCallback(() => {
    setOpen(false);
    setQuery('');
    setActiveIdx(-1);
    setHoverIdx(null);
  }, []);

  const handleItemCommit = useCallback(
    (v: V, itemDisabled?: boolean) => {
      if (itemDisabled) return;
      onCommit(v);
      if (mode === 'single') {
        setOpen(false);
        setQuery('');
        setActiveIdx(-1);
      } else {
        // Multi: остаёмся open. Query сбрасываем чтобы filter не оставался «прилипшим».
        setQuery('');
      }
    },
    [onCommit, mode],
  );

  const onKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLElement>) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!open) {
          openList();
          return;
        }
        setActiveIdx((i) => Math.min(i + 1, filtered.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!open) {
          openList();
          return;
        }
        setActiveIdx((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Home') {
        if (open) {
          e.preventDefault();
          setActiveIdx(0);
        }
      } else if (e.key === 'End') {
        if (open) {
          e.preventDefault();
          setActiveIdx(filtered.length - 1);
        }
      } else if (e.key === 'Enter' || (e.key === ' ' && !filter)) {
        // Space коммитит только для button-trigger (без filter). Для input-trigger
        // Space — обычный пробел в query.
        e.preventDefault();
        if (!open) {
          openList();
          return;
        }
        const target = filtered[hoverIdx ?? activeIdx];
        if (target) handleItemCommit(target.value, target.disabled);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeList();
      } else if (e.key === 'Backspace' && filter && !query && onBackspacePop) {
        onBackspacePop();
      } else if (e.key === 'Tab' && open) {
        closeList();
      }
    },
    [open, filter, query, filtered, activeIdx, hoverIdx, onBackspacePop, openList, closeList, handleItemCommit],
  );

  // Reset activeIdx на filter change если out-of-bounds
  useEffect(() => {
    if (activeIdx >= filtered.length) {
      setActiveIdx(filtered.length > 0 ? 0 : -1);
    }
  }, [filtered.length, activeIdx]);

  return {
    open,
    query,
    activeIdx,
    hoverIdx,
    filtered,
    isSelected,
    openList,
    closeList,
    setActiveIdx,
    setHoverIdx,
    setQuery,
    handleItemCommit,
    onKeyDown,
  };
}

// Re-use containerRef pattern через useRef в consumer — hook не диктует ref shape.
// Для outside-click: consumer оборачивает listRef + rootRef в useOutsideClick.
export const _listboxKeyboardHint = 'ArrowDown/Up · Home/End · Enter · Escape · Backspace';
