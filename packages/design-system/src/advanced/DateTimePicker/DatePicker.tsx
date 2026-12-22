import { useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useOutsideClick } from '../../hooks/useOutsideClick.ts';
import { useEscapeKey } from '../../hooks/useEscapeKey.ts';
import { usePortalPosition } from '../../hooks/usePortalPosition.ts';
import { IconChevronLeft, IconChevronRight, IconChevronDown, IconX } from '../../icons/library.tsx';
import { useCalendarGrid } from './useCalendarGrid.ts';
import styles from './DatePicker.module.scss';

export interface DatePickerProps {
  value?: Date | null;
  onChange?: (date: Date | null) => void;
  placeholder?: string;
  disabled?: boolean;
  clearable?: boolean;
  locale?: string;
  id?: string;
}

const FMT: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit', year: 'numeric' };

function isSameDay(a: Date | null | undefined, b: Date | null | undefined): boolean {
  if (!a || !b) return false;
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function addMonths(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}

export function DatePicker({
  value = null,
  onChange,
  placeholder = 'ДД.ММ.ГГГГ',
  disabled,
  clearable = true,
  locale = 'ru-RU',
  id,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState<Date>(() => {
    const base = (value && !isNaN(value.getTime())) ? value : new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });
  const [yearOpen, setYearOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const yearRef = useRef<HTMLDivElement>(null);

  useOutsideClick([rootRef, panelRef], () => { setOpen(false); setYearOpen(false); }, open || yearOpen);
  useEscapeKey(open || yearOpen, () => { setOpen(false); setYearOpen(false); });

  const panelStyle = usePortalPosition({
    anchorRef,
    popupRef: panelRef,
    open,
    offset: 4,
    estimatedHeight: 320,
    matchAnchorWidth: false,
  });

  const dtf = useMemo(() => new Intl.DateTimeFormat(locale, FMT), [locale]);
  const monthFmt = useMemo(() => new Intl.DateTimeFormat(locale, { month: 'long' }), [locale]);
  const weekdayFmt = useMemo(() => new Intl.DateTimeFormat(locale, { weekday: 'short' }), [locale]);

  const grid = useCalendarGrid(viewMonth, 1);

  const weekdayHeaders = useMemo(() => {
    const ref = new Date(2024, 0, 1); // Monday
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(ref);
      d.setDate(ref.getDate() + i);
      return weekdayFmt.format(d);
    });
  }, [weekdayFmt]);

  const yearOptions = useMemo(() => {
    const now = new Date().getFullYear();
    const list: number[] = [];
    for (let y = now - 10; y <= now + 10; y++) list.push(y);
    return list;
  }, []);

  const isValidDate = value != null && !isNaN(value.getTime());
  const displayValue = isValidDate ? dtf.format(value!) : '';
  const monthLabel = monthFmt.format(viewMonth);

  function pick(date: Date) {
    onChange?.(date);
    setOpen(false);
  }

  function pickToday() {
    const t = new Date();
    onChange?.(t);
    setViewMonth(new Date(t.getFullYear(), t.getMonth(), 1));
    setOpen(false);
  }

  function clear(e: React.MouseEvent) {
    e.stopPropagation();
    onChange?.(null);
  }

  const panel = open && (
    <div ref={panelRef} className={styles.panel} style={panelStyle ?? undefined} role="dialog" aria-label="Calendar">
      {/* Header */}
      <div className={styles.header}>
        <button type="button" className={styles.navBtn} onClick={() => setViewMonth((m: Date) => addMonths(m, -1))} aria-label="Previous month">
          <IconChevronLeft size={14} />
        </button>
        <div className={styles.headerLabel}>
          <span className={styles.monthLabel}>{monthLabel}</span>
          {/* Year picker */}
          <div ref={yearRef} style={{ position: 'relative' }}>
            <button
              type="button"
              className={styles.yearTrigger}
              onClick={(e) => { e.stopPropagation(); setYearOpen((o: boolean) => !o); }}
              aria-label="Year"
            >
              {viewMonth.getFullYear()}
              <IconChevronDown size={12} />
            </button>
            {yearOpen && (
              <div className={styles.yearPanel} onClick={(e) => e.stopPropagation()}>
                {yearOptions.map((y: number) => (
                  <button
                    key={y}
                    type="button"
                    className={styles.yearCell}
                    data-active={y === viewMonth.getFullYear() || undefined}
                    onClick={() => { setViewMonth((m: Date) => new Date(y, m.getMonth(), 1)); setYearOpen(false); }}
                  >
                    {y}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <button type="button" className={styles.navBtn} onClick={() => setViewMonth((m: Date) => addMonths(m, 1))} aria-label="Next month">
          <IconChevronRight size={14} />
        </button>
      </div>

      {/* Weekday row */}
      <div className={styles.weekdays}>
        {weekdayHeaders.map((w: string, i: number) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: stable 7 weekday headers
          <div key={i} className={styles.weekday}>{w}</div>
        ))}
      </div>

      {/* Day grid */}
      <div className={styles.grid}>
        {grid.flat().map((cell) => {
          const selected = isSameDay(cell.date, value);
          const key = cell.date.toISOString();
          return (
            <button
              key={key}
              type="button"
              className={styles.cell}
              data-outside={!cell.isCurrentMonth || undefined}
              data-today={cell.isToday || undefined}
              data-selected={selected || undefined}
              onClick={() => pick(cell.date)}
              aria-label={dtf.format(cell.date)}
              aria-current={cell.isToday ? 'date' : undefined}
              aria-pressed={selected}
            >
              {cell.date.getDate()}
            </button>
          );
        })}
      </div>

      {/* Footer */}
      <div className={styles.footer}>
        <button type="button" className={styles.todayBtn} onClick={pickToday}>Сегодня</button>
      </div>
    </div>
  );

  return (
    <div ref={rootRef} className={styles.root}>
      <div
        ref={anchorRef}
        className={`${styles.inputWrap} ${open ? styles.inputFocused : ''} ${disabled ? styles.inputDisabled : ''}`}
        onClick={() => !disabled && setOpen((o: boolean) => !o)}
        role="button"
        tabIndex={disabled ? -1 : 0}
        id={id}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); !disabled && setOpen((o: boolean) => !o); } }}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <span className={`${styles.inputText} ${displayValue ? '' : styles.placeholder}`}>
          {displayValue || placeholder}
        </span>
        {clearable && !disabled && isValidDate ? (
          <button type="button" className={styles.iconBtn} onClick={clear} tabIndex={-1} aria-label="Clear date">
            <IconX size={14} />
          </button>
        ) : null}
      </div>

      {panel && createPortal(panel, document.body)}
    </div>
  );
}
