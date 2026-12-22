import type { ReactNode } from 'react';
import styles from './Kbd.module.scss';

interface KbdProps {
  children: ReactNode;
  className?: string;
}

// brand-lab .kbd — маленький keyboard-key indicator (⌘K, ⌥⇧, Esc).
export function Kbd({ children, className = '' }: KbdProps) {
  return <span className={`${styles.kbd} ${className}`}>{children}</span>;
}
