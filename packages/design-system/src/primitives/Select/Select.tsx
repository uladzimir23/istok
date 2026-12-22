import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';
import { useListbox, type ListboxOption } from '../../hooks/useListbox.ts';
import { useOutsideClick } from '../../hooks/useOutsideClick.ts';
import { usePortalPosition } from '../../hooks/usePortalPosition.ts';
import { ListboxDropdown, useListboxThumbs, ListboxItem } from '../Listbox/index.ts';
import styles from './Select.module.scss';

type Size = 'sm' | 'md' | 'lg';

export type SelectOption<V extends string = string> = ListboxOption<V>;

export interface SelectProps<V extends string = string> {
  value: V | '';
  /** Value-based callback (не ChangeEvent). Мигрировано из ChangeEvent-based в 2026-09-28. */
  onChange: (next: V) => void;
  options: SelectOption<V>[];
  error?: boolean | ReactNode;
  selectSize?: Size;
  label?: ReactNode;
  hint?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
  /** name — рендерит hidden native <select> для form submissions. */
  name?: string;
  placeholder?: string;
  'aria-label'?: string;
}

/**
 * Select — enum-picker с custom listbox (не native <select>).
 *
 * Использовать для форменных полей с фиксированным набором опций (2-6 вариантов).
 * Для длинных / dynamic списков — Combobox. Для multi-select — MultiCombobox.
 *
 * Список рендерится в document.body через Portal — обходит stacking контексты
 * (например DataTable rows или scroll containers).
 */
function SelectInner<V extends string>(
  {
    value,
    onChange,
    options,
    error,
    selectSize = 'md',
    className = '',
    label,
    hint,
    required,
    disabled = false,
    id,
    name,
    placeholder,
    'aria-label': ariaLabel,
  }: SelectProps<V>,
  ref: React.ForwardedRef<HTMLButtonElement>,
) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const listboxId = `${selectId}-listbox`;
  const errorText = typeof error === 'boolean' ? null : error;
  const isError = !!error;

  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Map<string, HTMLDivElement | null>>(new Map());
  useImperativeHandle(ref, () => buttonRef.current as HTMLButtonElement, []);

  const listbox = useListbox<V>({
    options,
    value: value || null,
    mode: 'single',
    filter: false,
    disabled,
    onCommit: (v) => onChange(v),
  });

  useOutsideClick([rootRef, listRef], () => listbox.closeList(), listbox.open);

  const popupStyle = usePortalPosition({
    anchorRef: buttonRef,
    popupRef: listRef,
    open: listbox.open,
  });

  const itemKeys = useMemo(() => listbox.filtered.map((o) => o.value), [listbox.filtered]);
  const thumbs = useListboxThumbs({
    open: listbox.open,
    activeIdx: listbox.activeIdx,
    hoverIdx: listbox.hoverIdx,
    itemKeys,
    listRef: listRef as React.MutableRefObject<HTMLElement | null>,
    itemRefs: itemRefs as unknown as React.MutableRefObject<Map<string, HTMLElement | null>>,
  });

  const selected = useMemo(
    () => options.find((o) => o.value === value) ?? null,
    [options, value],
  );

  const triggerText = selected ? selected.label : placeholder ?? '—';

  // scroll active option в view при keyboard navigation
  useEffect(() => {
    if (!listbox.open || listbox.activeIdx < 0) return;
    const key = itemKeys[listbox.activeIdx];
    const el = key ? itemRefs.current.get(key) : null;
    el?.scrollIntoView({ block: 'nearest' });
  }, [listbox.open, listbox.activeIdx, itemKeys]);

  const control = (
    <div ref={rootRef} className={styles.select} data-open={listbox.open}>
      <button
        ref={buttonRef}
        type="button"
        id={selectId}
        className={styles.trigger}
        data-size={selectSize}
        data-error={isError || undefined}
        data-empty={!selected || undefined}
        disabled={disabled}
        onClick={() => (listbox.open ? listbox.closeList() : listbox.openList())}
        onKeyDown={listbox.onKeyDown}
        aria-haspopup="listbox"
        aria-expanded={listbox.open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        aria-invalid={isError || undefined}
        aria-required={required || undefined}
      >
        <span className={styles.value}>{triggerText}</span>
        <span className={styles.chev} aria-hidden>
          <svg viewBox="0 0 24 24" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="m6 9 6 6 6-6" />
          </svg>
        </span>
      </button>

      {/* Hidden native <select> — только когда есть name, для form submissions. */}
      {name && (
        <select
          name={name}
          value={value}
          onChange={() => {}}
          tabIndex={-1}
          aria-hidden="true"
          className={styles.hidden}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {typeof opt.label === 'string' ? opt.label : opt.value}
            </option>
          ))}
        </select>
      )}

      <ListboxDropdown
        id={listboxId}
        open={listbox.open}
        portal
        style={popupStyle ?? undefined}
        containerRef={listRef}
        activeThumb={thumbs.active}
        hoverThumb={thumbs.hover}
        thumbReady={thumbs.ready}
        onMouseLeave={() => listbox.setHoverIdx(null)}
      >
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
  );

  if (!label && !hint && !errorText) return control;

  return (
    <div className={`${styles.field} ${className}`}>
      {label && (
        <label
          htmlFor={selectId}
          className={`${styles.label} ${required ? styles.required : ''}`}
        >
          {label}
        </label>
      )}
      {control}
      {errorText && <span className={`${styles.hint} ${styles.errorText}`}>{errorText}</span>}
      {!errorText && hint && <span className={styles.hint}>{hint}</span>}
    </div>
  );
}

export const Select = forwardRef(SelectInner) as <V extends string = string>(
  props: SelectProps<V> & { ref?: React.ForwardedRef<HTMLButtonElement> },
) => ReturnType<typeof SelectInner>;

(Select as { displayName?: string }).displayName = 'Select';
