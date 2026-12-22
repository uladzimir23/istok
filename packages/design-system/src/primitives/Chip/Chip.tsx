// Chip — control-plane local primitive (Wave 2).
// Filter/tab pill with dot-to-pill morph on activate. Ported from the shpory
// catalog pattern — same transitions, re-tokenized to our DS vars.

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import styles from './Chip.module.scss';

export interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  active?: boolean;
  disabled?: boolean;
  block?: boolean;
  row?: boolean;
  count?: number | string;
  children: ReactNode;
  className?: string;
}

/**
 * @example
 * <Chip active count={12}>Все</Chip>
 * <Chip count={5}>Networks</Chip>
 */
export function Chip({ active, disabled, block, row, count, children, className, ...rest }: ChipProps) {
  return (
    <button
      type="button"
      className={[styles.chip, className].filter(Boolean).join(' ')}
      data-active={active || undefined}
      data-disabled={disabled || undefined}
      data-block={block || undefined}
      data-row={row || undefined}
      disabled={disabled}
      data-nohover
      {...rest}
    >
      <span>{children}</span>
      {count !== undefined && <span className={styles.count}>{count}</span>}
    </button>
  );
}
