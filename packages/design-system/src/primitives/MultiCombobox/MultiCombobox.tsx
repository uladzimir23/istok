import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useListbox, type ListboxOption } from '../../hooks/useListbox.ts';
import { useOutsideClick } from '../../hooks/useOutsideClick.ts';
import { usePortalPosition } from '../../hooks/usePortalPosition.ts';
import { ListboxDropdown, useListboxThumbs, ListboxItem, ListboxEmpty } from '../Listbox/index.ts';
import styles from './MultiCombobox.module.scss';

export interface MultiComboboxOption<V extends string = string> extends ListboxOption<V> {
  label: string;
}

export interface MultiComboboxProps<V extends string = string> {
  /** Массив выбранных значений. */
  value: V[];
  onChange: (next: V[]) => void;
  options: MultiComboboxOption<V>[];
  label?: ReactNode;
  hint?: ReactNode;
  placeholder?: string;
  emptyLabel?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
  /** Portal-mount popup в document.body. Default false. */
  portal?: boolean;
  /** Показать «Clear all» кнопку когда есть выбранные. Default true. */
  showClearAll?: boolean;
  clearAllLabel?: string;
  /** Максимум чипов до collapse. При переполнении показывается «+N more». Default 3. */
  maxChips?: number;
}

function IconChevron() {
  return (
    <svg viewBox="0 0 24 24" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function IconChipRemove() {
  return (
    <svg viewBox="0 0 24 24" width={10} height={10} fill="none" stroke="currentColor" strokeWidth={2.5}>
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}

function CheckSquare({ checked }: { checked: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={1.5}>
      <rect x="1" y="1" width="14" height="14" rx="3" />
      {checked && <path d="M4 8.5l3 3 5-6" strokeWidth={2} />}
    </svg>
  );
}

/**
 * MultiCombobox — multi-select с filter и чипами.
 *
 * Clickable option toggles (не закрывает list). Backspace на пустом query
 * снимает last chip. Chip × снимает конкретный. Показывает «+N more» когда
 * `value.length > maxChips`.
 *
 * Использовать для многозначных фильтров (tools: [a, b], networks: [x, y]).
 * Single-select — Combobox.
 */
export function MultiCombobox<V extends string = string>({
  value,
  onChange,
  options,
  label,
  hint,
  placeholder = 'Search…',
  emptyLabel = 'Ничего не найдено',
  disabled = false,
  id,
  className = '',
  portal = false,
  showClearAll = true,
  clearAllLabel = '— clear all —',
  maxChips = 3,
}: MultiComboboxProps<V>) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const listboxId = `${inputId}-listbox`;

  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Map<string, HTMLDivElement | null>>(new Map());
  const [displayQuery, setDisplayQuery] = useState('');

  const toggle = (v: V) => {
    if (value.includes(v)) {
      onChange(value.filter((x) => x !== v));
    } else {
      onChange([...value, v]);
    }
  };

  const popLast = () => {
    if (value.length > 0) onChange(value.slice(0, -1));
  };

  const listbox = useListbox<V>({
    options: options as ListboxOption<V>[],
    value,
    mode: 'multi',
    filter: true,
    disabled,
    onCommit: (v) => {
      toggle(v);
      setDisplayQuery('');
    },
    onBackspacePop: popLast,
  });

  useEffect(() => {
    if (listbox.query !== displayQuery) setDisplayQuery(listbox.query);
  }, [listbox.query, displayQuery]);

  useOutsideClick([rootRef, listRef], () => listbox.closeList(), listbox.open);

  const popupStyle = usePortalPosition({
    anchorRef: rootRef as unknown as React.RefObject<HTMLElement | null>,
    popupRef: listRef,
    open: listbox.open && portal,
  });

  const filteredKeys = useMemo(() => listbox.filtered.map((o) => o.value), [listbox.filtered]);
  const thumbs = useListboxThumbs({
    open: listbox.open,
    activeIdx: listbox.activeIdx,
    hoverIdx: listbox.hoverIdx,
    itemKeys: filteredKeys,
    listRef: listRef as React.MutableRefObject<HTMLElement | null>,
    itemRefs: itemRefs as unknown as React.MutableRefObject<Map<string, HTMLElement | null>>,
  });

  useEffect(() => {
    if (!listbox.open || listbox.activeIdx < 0) return;
    const key = filteredKeys[listbox.activeIdx];
    const el = key ? itemRefs.current.get(key) : null;
    el?.scrollIntoView({ block: 'nearest' });
  }, [listbox.open, listbox.activeIdx, filteredKeys]);

  // Selected chips по option order (не по selection order — стабильнее для UI).
  const selectedOptions = useMemo(
    () => options.filter((o) => value.includes(o.value)),
    [options, value],
  );

  const visibleChips = selectedOptions.slice(0, maxChips);
  const overflow = selectedOptions.length - visibleChips.length;

  const isEmpty = !listbox.open && selectedOptions.length === 0 && !displayQuery;

  return (
    <div className={`${styles.field} ${className}`}>
      {label && (
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>
      )}

      <div ref={rootRef} className={styles.combobox} data-open={listbox.open}>
        <div
          className={styles.trigger}
          onClick={() => {
            if (!listbox.open) listbox.openList();
            inputRef.current?.focus();
          }}
        >
          {visibleChips.map((opt) => (
            <span key={opt.value} className={styles.chip}>
              <span className={styles.chipLabel}>{opt.label}</span>
              <button
                type="button"
                className={styles.chipRemove}
                aria-label={`Remove ${opt.label}`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  toggle(opt.value);
                }}
              >
                <IconChipRemove />
              </button>
            </span>
          ))}
          {overflow > 0 && (
            <span className={styles.chipMore}>+{overflow}</span>
          )}

          <input
            ref={inputRef}
            id={inputId}
            className={styles.input}
            data-empty={isEmpty || undefined}
            role="combobox"
            aria-expanded={listbox.open}
            aria-controls={listboxId}
            aria-autocomplete="list"
            autoComplete="off"
            spellCheck={false}
            disabled={disabled}
            placeholder={isEmpty ? placeholder : selectedOptions.length > 0 ? '' : placeholder}
            value={displayQuery}
            onFocus={listbox.openList}
            onChange={(e) => {
              const q = e.target.value;
              setDisplayQuery(q);
              listbox.setQuery(q);
              if (!listbox.open) listbox.openList();
              listbox.setActiveIdx(0);
            }}
            onKeyDown={listbox.onKeyDown}
          />

          <span className={styles.chev}>
            <IconChevron />
          </span>
        </div>

        <ListboxDropdown
          id={listboxId}
          open={listbox.open}
          portal={portal}
          style={portal ? popupStyle ?? undefined : undefined}
          containerRef={listRef}
          activeThumb={thumbs.active}
          hoverThumb={thumbs.hover}
          thumbReady={thumbs.ready}
          onMouseLeave={() => listbox.setHoverIdx(null)}
          emptyContent={
            listbox.filtered.length === 0 ? (
              <ListboxEmpty label={emptyLabel} query={displayQuery || undefined} />
            ) : undefined
          }
        >
          {showClearAll && selectedOptions.length > 0 && !displayQuery && (
            <ListboxItem
              value="__clear-all"
              label={clearAllLabel}
              muted
              registerRef={(el) => {
                if (el) itemRefs.current.set('__clear-all', el);
                else itemRefs.current.delete('__clear-all');
              }}
              onMouseEnter={() => listbox.setHoverIdx(-1)}
              onClick={() => onChange([])}
            />
          )}
          {listbox.filtered.map((opt, i) => {
            const isSel = value.includes(opt.value);
            return (
              <ListboxItem
                key={opt.value}
                value={opt.value}
                label={opt.label}
                hint={opt.hint}
                active={i === listbox.activeIdx}
                selected={isSel}
                disabled={opt.disabled}
                checkIcon={<CheckSquare checked={isSel} />}
                registerRef={(el) => {
                  if (el) itemRefs.current.set(opt.value, el);
                  else itemRefs.current.delete(opt.value);
                }}
                onMouseEnter={() => !opt.disabled && listbox.setHoverIdx(i)}
                onClick={() => listbox.handleItemCommit(opt.value, opt.disabled)}
              />
            );
          })}
        </ListboxDropdown>
      </div>

      {hint && <span className={styles.hint}>{hint}</span>}
    </div>
  );
}
