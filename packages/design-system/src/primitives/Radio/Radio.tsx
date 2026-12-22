import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import styles from './Radio.module.scss';

// brand-lab .radio pattern: hidden native input + custom .dot с filled circle.

export interface RadioProps extends Omit<ComponentPropsWithoutRef<'input'>, 'type'> {
  label?: string;
}

export const Radio = forwardRef<HTMLInputElement, RadioProps>(
  ({ label, className = '', id, name, ...rest }, ref) => {
    return (
      <label className={`${styles.radio} ${className}`}>
        <input ref={ref} type="radio" name={name} id={id} {...rest} />
        <span className={styles.dot} />
        {label && <span className={styles.label}>{label}</span>}
      </label>
    );
  },
);

Radio.displayName = 'Radio';
