import type { ReactNode } from 'react';
import styles from './Badge.module.scss';

// Variants из brand-lab .chip-*. Legacy `neutral` = `muted`, `accent` = `info`.
type Variant =
  | 'neutral' | 'muted'
  | 'accent'  | 'info'
  | 'ok'
  | 'warn'
  | 'danger'
  | 'outline'
  | 'solid';

interface BadgeProps {
  variant?: Variant;
  noDot?: boolean;
  children: ReactNode;
  className?: string;
}

const variantClass: Record<Variant, string> = {
  neutral: styles.neutral,
  muted:   styles.muted,
  accent:  styles.accent,
  info:    styles.info,
  ok:      styles.ok,
  warn:    styles.warn,
  danger:  styles.danger,
  outline: styles.outline,
  solid:   styles.solid,
};

export function Badge({ variant = 'neutral', noDot = false, className = '', children }: BadgeProps) {
  const cls = [styles.badge, variantClass[variant], noDot && styles.noDot, className]
    .filter(Boolean)
    .join(' ');
  return <span className={cls}>{children}</span>;
}
