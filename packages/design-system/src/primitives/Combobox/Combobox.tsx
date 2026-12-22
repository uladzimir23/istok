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
import styles from './Combobox.module.scss';

export interface ComboboxOption<V extends string = string> extends ListboxOption<V> {
  /** override для type — Combobox filter'ит по label и требует чтобы label был string. */
  label: string;
}

export interface ComboboxProps<V extends string = string> {
  value: V | '';
  onChange: (next: V | '') => void;
  options: ComboboxOption<V>[];
  label?: ReactNode;
  hint?: ReactNode;
  placeholder?: string;
  /** Empty-string value допустим (для 'any' фильтра). Default true. */
  clearable?: boolean;
  clearLabel?: string;
  emptyLabel?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
  /** Portal-mount popup в document.body (обходит stacking контексты, scroll-containers). Default false. */
  portal?: boolean;
}

function IconChevron() {
  return (
    <svg viewBox="0 0 24 24" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function IconClear() {
  return (
    <svg viewBox="0 0 24 24" width={12} height={12} fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}

/**
 * Combobox — single-select с filter (searchable dropdown).
 *
 * Использовать для long dynamic lists (assignee picker, filter chip над table)
 * или fixed enum где ценен поиск (10+ options).
 * Для форменных фиксированных enum'ов — Select. Для multi-select — MultiCombobox.
 */
export function Combobox<V extends string = string>({
  value,
  onChange,
  options,
  label,
  hint,
  placeholder = 'Search…',
  clearable = true,
  clearLabel = '— any —',
  emptyLabel = 'Ничего не найдено',
  disabled = false,
  id,
  className = '',
  portal = false,
}: ComboboxProps<V>) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const listboxId = `${inputId}-listbox`;

  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Map<string, HTMLDivElement | null>>(new Map());
  const [displayQuery, setDisplayQuery] = useState('');

  const listbox = useListbox<V>({
    options: options as ListboxOption<V>[],
    value: value || null,
    mode: 'single',
    filter: true,
    disabled,
    onCommit: (v) => {
      onChange(v);
      setDisplayQuery('');
    },
    onBackspacePop: clearable ? () => onChange('' as V) : undefined,
  });

  // Sync display query ↔ listbox internal query
  useEffect(() => {
    if (listbox.query !== displayQuery) {
      // useListbox сбрасывает query при commit → синхронизируем.
      setDisplayQuery(listbox.query);
    }
  }, [listbox.query, displayQuery]);

  const selected = useMemo(
    () => options.find((o) => o.value === value) ?? null,
    [options, value],
  );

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

  const inputValue = listbox.open ? displayQuery : selected?.label ?? '';
  const isEmpty = !listbox.open && !selected;

  const clear = () => {
    onChange('' as V);
    setDisplayQuery('');
    inputRef.current?.focus();
  };

  return (
    <div className={`${styles.field} ${className}`}>
      {label && (
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>
      )}

      <div ref={rootRef} className={styles.combobox} data-open={listbox.open}>
        <div className={styles.trigger}>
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
            placeholder={isEmpty ? clearLabel : placeholder}
            value={inputValue}
            onFocus={listbox.openList}
            onClick={listbox.openList}
            onChange={(e) => {
              const q = e.target.value;
              setDisplayQuery(q);
              listbox.setQuery(q);
              if (!listbox.open) listbox.openList();
              listbox.setActiveIdx(0);
            }}
            onKeyDown={listbox.onKeyDown}
          />

          {clearable && selected && !listbox.open && (
            <button
              type="button"
              className={styles.clear}
              aria-label="Clear"
              onMouseDown={(e) => {
                e.preventDefault();
                clear();
              }}
            >
              <IconClear />
            </button>
          )}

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
          {clearable && !displayQuery && (
            <ListboxItem
              value="__clear"
              label={clearLabel}
              muted
              selected={!value}
              active={listbox.activeIdx === -1 && !displayQuery}
              registerRef={(el) => {
                if (el) itemRefs.current.set('__clear', el);
                else itemRefs.current.delete('__clear');
              }}
              onMouseEnter={() => listbox.setHoverIdx(-1)}
              onClick={() => {
                onChange('' as V);
                setDisplayQuery('');
                listbox.closeList();
              }}
            />
          )}
          {listbox.filtered.map((opt, i) => (
            <ListboxItem
              key={opt.value}
              value={opt.value}
              label={opt.label}
              hint={opt.hint}
              active={i === listbox.activeIdx}
              selected={opt.value === value}
              disabled={opt.disabled}
              registerRef={(el) => {
                if (el) itemRefs.current.set(opt.value, el);
                else itemRefs.current.delete(opt.value);
              }}
              onMouseEnter={() => !opt.disabled && listbox.setHoverIdx(i)}
              onClick={() => listbox.handleItemCommit(opt.value, opt.disabled)}
            />
          ))}
        </ListboxDropdown>
      </div>

      {hint && <span className={styles.hint}>{hint}</span>}
    </div>
  );
}
