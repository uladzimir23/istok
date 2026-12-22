// Callout — control-plane local fork (Wave 2).
// DS Callout stays for landing/onerto; here we iterate visuals + API.
// Keeps the same variant surface (note/ok/warn/danger) + adds className/style
// pass-through and a default top/bottom margin so flow usage doesn't need
// per-site margin hacks.

import type { ReactNode, CSSProperties } from 'react';
import styles from './Callout.module.scss';

export type CalloutVariant = 'note' | 'ok' | 'warn' | 'danger';

export interface CalloutProps {
  variant?: CalloutVariant;
  /** Short bold label before the body (e.g. "Heads up", "Saved"). Omit for a plain tint. */
  label?: ReactNode;
  /** Hide the leading icon tile. */
  hideIcon?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

const defaultLabel: Record<CalloutVariant, string> = {
  note:   'Note',
  ok:     'Done',
  warn:   'Heads up',
  danger: 'Danger',
};

const InfoIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8.5v4M12 16h.01" />
  </svg>
);
const OkIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 6L9 17l-5-5" />
  </svg>
);
const WarnIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3L2 20h20L12 3z" />
    <path d="M12 10v4M12 17h.01" />
  </svg>
);
const DangerIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M15 9l-6 6M9 9l6 6" />
  </svg>
);
const ICON: Record<CalloutVariant, ReactNode> = {
  note:   <InfoIcon />,
  ok:     <OkIcon />,
  warn:   <WarnIcon />,
  danger: <DangerIcon />,
};

export function Callout({ variant = 'note', label, hideIcon = false, className = '', style, children }: CalloutProps) {
  return (
    <div className={`${styles.callout} ${styles[variant]} ${className}`} style={style} data-variant={variant}>
      {!hideIcon && (
        <span className={styles.iconTile}>{ICON[variant]}</span>
      )}
      <div className={styles.body}>
        {label !== undefined && <span className={styles.label}>{label ?? defaultLabel[variant]}</span>}
        <div className={styles.content}>{children}</div>
      </div>
    </div>
  );
}
