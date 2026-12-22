import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useOutsideClick } from '../../hooks/useOutsideClick.ts';
import { useEscapeKey } from '../../hooks/useEscapeKey.ts';
import { usePortalPosition } from '../../hooks/usePortalPosition.ts';
import { IconX } from '../../icons/library.tsx';
import { useTimeSlots } from './useTimeSlots.ts';
import styles from './TimePicker.module.scss';

export interface TimePickerProps {
  value?: string | null;
  onChange?: (time: string | null) => void;
  step?: number;
  placeholder?: string;
  disabled?: boolean;
  clearable?: boolean;
  id?: string;
}

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));

function splitHM(hm: string | null | undefined): { h: string | null; m: string | null } {
  if (!hm) return { h: null, m: null };
  const [h, m] = hm.split(':');
  return { h: h ?? null, m: m ?? null };
}

export function TimePicker({
  value = null,
  onChange,
  step = 15,
  placeholder = 'ЧЧ:ММ',
  disabled,
  clearable = true,
  id,
}: TimePickerProps) {
  const [open, setOpen] = useState(false);
  const [pendingHour, setPendingHour] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const hourColRef = useRef<HTMLDivElement>(null);
  const minColRef = useRef<HTMLDivElement>(null);

  useOutsideClick([rootRef, panelRef], () => setOpen(false), open);
  useEscapeKey(open, () => setOpen(false));

  const panelStyle = usePortalPosition({
    anchorRef,
    popupRef: panelRef,
    open,
    offset: 4,
    estimatedHeight: 240,
    matchAnchorWidth: false,
  });

  const allSlots = useTimeSlots(step);
  const { hours, minutes } = useMemo(() => {
    const hSet = new Set<string>();
    const mSet = new Set<string>();
    for (const slot of allSlots) {
      const [hh, mm] = slot.split(':');
      if (hh) hSet.add(hh);
      if (mm) mSet.add(mm);
    }
    return { hours: Array.from(hSet).sort(), minutes: Array.from(mSet).sort() };
  }, [allSlots]);

  const { h: currentH, m: currentM } = splitHM(value);
  const highlightH = pendingHour ?? currentH;

  function commit(hh: string, mm: string) {
    onChange?.(`${hh}:${mm}`);
    setPendingHour(null);
    setOpen(false);
  }

  function pickHour(hh: string) {
    if (currentM) commit(hh, currentM);
    else setPendingHour(hh);
  }

  function pickMinute(mm: string) {
    const hh = highlightH ?? hours[0];
    if (!hh) return;
    commit(hh, mm);
  }

  function clear(e: React.MouseEvent) {
    e.stopPropagation();
    onChange?.(null);
    setPendingHour(null);
  }

  useEffect(() => {
    if (!open) return;
    const scrollToActive = (col: HTMLDivElement | null) => {
      if (!col) return;
      const active = col.querySelector<HTMLElement>('[data-active]');
      if (!active) return;
      col.scrollTop = active.offsetTop - col.clientHeight / 2 + active.clientHeight / 2;
    };
    // Portal renders into body — setTimeout 0 ensures DOM is painted
    const tid = setTimeout(() => {
      scrollToActive(hourColRef.current);
      scrollToActive(minColRef.current);
    }, 0);
    return () => clearTimeout(tid);
  }, [open]);

  function handleOpen() {
    if (disabled) return;
    setOpen((o: boolean) => !o);
  }

  return (
    <div ref={rootRef} className={styles.root}>
      <div
        ref={anchorRef}
        className={`${styles.inputWrap} ${open ? styles.inputFocused : ''} ${disabled ? styles.inputDisabled : ''}`}
        onClick={handleOpen}
        role="button"
        tabIndex={disabled ? -1 : 0}
        id={id}
        onKeyDown={(e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleOpen(); } }}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <span className={`${styles.inputText} ${value ? '' : styles.placeholder}`}>
          {value ?? placeholder}
        </span>
        {clearable && !disabled && value ? (
          <button type="button" className={styles.iconBtn} onClick={clear} tabIndex={-1} aria-label="Clear time">
            <IconX size={14} />
          </button>
        ) : null}
      </div>

      {open && createPortal(
        <div ref={panelRef} className={styles.panel} style={panelStyle ?? undefined} role="dialog" aria-label="Time picker">
          <div className={styles.columns}>
            <div ref={hourColRef} className={styles.column} aria-label="Часы">
              {(hours.length > 0 ? hours : HOURS).map((hh: string) => {
                const active = hh === highlightH;
                return (
                  <button
                    key={hh}
                    type="button"
                    className={styles.cell}
                    data-active={active || undefined}
                    aria-pressed={active}
                    onClick={() => pickHour(hh)}
                  >
                    {hh}
                  </button>
                );
              })}
            </div>
            <div ref={minColRef} className={styles.column} aria-label="Минуты">
              {minutes.map((mm: string) => {
                const active = mm === currentM;
                return (
                  <button
                    key={mm}
                    type="button"
                    className={styles.cell}
                    data-active={active || undefined}
                    aria-pressed={active}
                    onClick={() => pickMinute(mm)}
                  >
                    {mm}
                  </button>
                );
              })}
            </div>
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
