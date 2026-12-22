import { useState, type ReactNode } from 'react';
import { Dropdown, DropdownItem } from './Dropdown.tsx';
import styles from './SelectField.module.scss';

// ── Chevron ───────────────────────────────────────────────────────────

function Chev() {
  return (
    <span className={styles.chev} aria-hidden>
      <svg viewBox="0 0 24 24" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={2}>
        <path d="m6 9 6 6 6-6" />
      </svg>
    </span>
  );
}

// ── SelectField ───────────────────────────────────────────────────────

export interface SelectFieldOption {
  value: string;
  label: ReactNode;
  meta?: ReactNode;
}

export interface SelectFieldProps {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  options: SelectFieldOption[];
  clearLabel?: string;
  className?: string;
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  clearLabel = '— select —',
  className = '',
}: SelectFieldProps) {
  const selected = options.find((o) => o.value === value);
  return (
    <div className={`${styles.field} ${className}`}>
      {label && <span className={styles.label}>{label}</span>}
      <Dropdown
        className={styles.dropdown}
        variant="field"
        trigger={
          <button type="button" className={styles.trigger} data-empty={!selected || undefined}>
            <span>{selected?.label ?? clearLabel}</span>
            <Chev />
          </button>
        }
      >
        {clearLabel && (
          <DropdownItem active={!value} onClick={() => onChange('')}>
            {clearLabel}
          </DropdownItem>
        )}
        {options.map((o) => (
          <DropdownItem key={o.value} active={o.value === value} meta={o.meta} onClick={() => onChange(o.value)}>
            {o.label}
          </DropdownItem>
        ))}
      </Dropdown>
    </div>
  );
}

// ── ComboboxField — SelectField + live filter input ───────────────────

export interface ComboboxFieldProps {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  options: SelectFieldOption[];
  clearLabel?: string;
  placeholder?: string;
  className?: string;
}

export function ComboboxField({
  label,
  value,
  onChange,
  options,
  clearLabel = '— select —',
  placeholder = 'Filter…',
  className = '',
}: ComboboxFieldProps) {
  const [query, setQuery] = useState('');
  const selected = options.find((o) => o.value === value);
  const filtered = query
    ? options.filter((o) =>
        typeof o.label === 'string'
          ? o.label.toLowerCase().includes(query.toLowerCase())
          : true,
      )
    : options;

  return (
    <div className={`${styles.field} ${className}`}>
      {label && <span className={styles.label}>{label}</span>}
      <Dropdown
        className={styles.dropdown}
        variant="field"
        trigger={
          <button type="button" className={styles.trigger} data-empty={!selected || undefined}>
            <span>{selected?.label ?? clearLabel}</span>
            <Chev />
          </button>
        }
      >
        <div className={styles.search} onClick={(e) => e.stopPropagation()}>
          <input
            type="text"
            className={styles.searchInput}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            autoFocus
          />
        </div>
        <DropdownItem active={!value} onClick={() => { onChange(''); setQuery(''); }}>
          {clearLabel}
        </DropdownItem>
        {filtered.length === 0 && (
          <div className={styles.empty}>No results</div>
        )}
        {filtered.map((o) => (
          <DropdownItem key={o.value} active={o.value === value} meta={o.meta} onClick={() => { onChange(o.value); setQuery(''); }}>
            {o.label}
          </DropdownItem>
        ))}
      </Dropdown>
    </div>
  );
}
