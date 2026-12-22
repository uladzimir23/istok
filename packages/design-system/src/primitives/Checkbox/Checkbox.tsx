import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import styles from './Checkbox.module.scss';

// brand-lab .check pattern: hidden native input + custom .box с svg-галочкой.

export interface CheckboxProps extends Omit<ComponentPropsWithoutRef<'input'>, 'type'> {
  label?: string;
}

const CheckGlyph = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} aria-hidden="true">
    <path d="M20 6L9 17l-5-5" />
  </svg>
);

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, className = '', id, ...rest }, ref) => {
    const inputId = id || (label ? `cb-${label.replace(/\s+/g, '-').toLowerCase()}` : undefined);

    return (
      <label className={`${styles.check} ${className}`}>
        <input ref={ref} type="checkbox" id={inputId} {...rest} />
        <span className={styles.box}>
          <CheckGlyph />
        </span>
        {label && <span className={styles.label}>{label}</span>}
      </label>
    );
  },
);

Checkbox.displayName = 'Checkbox';
