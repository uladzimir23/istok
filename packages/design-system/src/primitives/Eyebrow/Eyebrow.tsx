import type { ReactNode } from 'react';
import styles from './Eyebrow.module.scss';

interface EyebrowProps {
  tone?: 'faint' | 'muted' | 'accent';
  rule?: boolean;
  children: ReactNode;
}

export function Eyebrow({ tone = 'faint', rule = false, children }: EyebrowProps) {
  const cls = [
    styles.eyebrow,
    styles[tone],
    rule && styles.rule,
  ]
    .filter(Boolean)
    .join(' ');
  return <span className={cls}>{children}</span>;
}
