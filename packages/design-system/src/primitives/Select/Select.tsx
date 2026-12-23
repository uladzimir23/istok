import { forwardRef, type ReactNode } from 'react';
import { Dropdown, DropdownItem } from '../../composites/feedback/Dropdown/Dropdown.tsx';
import styles from './Select.module.scss';

type Size = 'sm' | 'md' | 'lg';

export type SelectOption<V extends string = string> = {
  value: V;
  label: ReactNode;
  hint?: ReactNode;
  disabled?: boolean;
};

export interface SelectProps<V extends string = string> {
  value: V | '';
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
  name?: string;
  placeholder?: string;
  'aria-label'?: string;
}

function Chev() {
  return (
    <span className={styles.chev} aria-hidden>
      <svg viewBox="0 0 24 24" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={2}>
        <path d="m6 9 6 6 6-6" />
      </svg>
    </span>
  );
}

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
  _ref: React.ForwardedRef<HTMLButtonElement>,
) {
  const selected = options.find((o) => o.value === value) ?? null;
  const triggerText = selected ? selected.label : placeholder ?? '—';
  const isError = !!error;
  const errorText = typeof error === 'boolean' ? null : error;

  const control = (
    <Dropdown
      variant="field"
      className={`${styles.dropdown} ${isError ? styles.dropdownError : ''}`}
      trigger={
        <button
          type="button"
          className={styles.trigger}
          data-size={selectSize}
          data-empty={!selected || undefined}
          disabled={disabled}
          aria-label={ariaLabel}
          id={id}
        >
          <span className={styles.value}>{triggerText}</span>
          <Chev />
        </button>
      }
    >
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
      {options.map((opt) => (
        <DropdownItem
          key={opt.value}
          active={opt.value === value}
          disabled={opt.disabled}
          onClick={() => !opt.disabled && onChange(opt.value)}
        >
          {opt.label}
        </DropdownItem>
      ))}
    </Dropdown>
  );

  if (!label && !hint && !errorText) return control;

  return (
    <div className={`${styles.field} ${className}`}>
      {label && (
        <label
          htmlFor={id}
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
