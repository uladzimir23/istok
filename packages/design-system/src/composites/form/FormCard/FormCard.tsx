import type { ReactNode } from 'react';
import styles from './FormCard.module.scss';

export interface FormCardProps {
  title?: string;
  children: ReactNode;
}
export function FormCard({ title, children }: FormCardProps) {
  return (
    <div className={styles.card}>
      {title && <div className={styles.cardTitle}>{title}</div>}
      <div className={styles.cardFields}>{children}</div>
    </div>
  );
}

export interface FormFieldProps {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  children: ReactNode;
}
export function FormField({ label, hint, error, children }: FormFieldProps) {
  return (
    <div className={styles.field}>
      <div className={styles.fieldLabel}>{label}</div>
      {children}
      {error && <div className={styles.fieldError}>{error}</div>}
      {hint && <div className={styles.fieldHint}>{hint}</div>}
    </div>
  );
}

export interface FormNoteProps {
  children: ReactNode;
  variant?: 'note' | 'warn';
}
export function FormNote({ children, variant = 'note' }: FormNoteProps) {
  return (
    <div className={`${styles.note}${variant === 'warn' ? ` ${styles.noteWarn}` : ''}`}>
      {children}
    </div>
  );
}
