import type { ReactNode } from 'react';
import styles from './ListboxItem.module.scss';

export interface ListboxItemProps {
  value: string;
  label: ReactNode;
  hint?: ReactNode;
  active?: boolean;
  selected?: boolean;
  disabled?: boolean;
  muted?: boolean;
  registerRef?: (el: HTMLDivElement | null) => void;
  onMouseEnter?: () => void;
  onClick?: () => void;
  checkIcon?: ReactNode;
}

function DefaultCheck() {
  return (
    <svg viewBox="0 0 24 24" width={12} height={12} fill="none" stroke="currentColor" strokeWidth={2.5}>
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

export function ListboxItem({ value, label, hint, active, selected, disabled, muted, registerRef, onMouseEnter, onClick, checkIcon }: ListboxItemProps) {
  return (
    <div
      key={value}
      ref={registerRef}
      role="option"
      aria-selected={!!selected}
      aria-disabled={disabled || undefined}
      data-active={active ? 'true' : undefined}
      data-selected={selected ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      className={`${styles.item} ${muted ? styles.itemMuted : ''}`}
      onMouseEnter={onMouseEnter}
      onMouseDown={(e) => { e.preventDefault(); if (!disabled) onClick?.(); }}
    >
      <span className={styles.itemCheck} aria-hidden>
        {selected && (checkIcon ?? <DefaultCheck />)}
      </span>
      <span className={styles.itemLabel}>{label}</span>
      {hint && <span className={styles.itemHint}>{hint}</span>}
    </div>
  );
}

export function ListboxEmpty({ label, query }: { label: string; query?: string }) {
  return (
    <div className={styles.empty}>
      {label}
      {query && <small>под запрос «{query}»</small>}
    </div>
  );
}
