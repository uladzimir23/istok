// SettingsCard family — Krea-style primitives for Settings/Workspace widgets.
// Three pieces: SettingsSection (eyebrow + body), SettingsCard (rounded hairline
// container around rows), SettingsRow (label-left + control-right with internal
// hairlines between siblings). Composed by every widget rendered inside
// /settings and /workspace/settings tabs.

import type { ReactNode } from 'react';
import styles from './SettingsCard.module.scss';

export interface SettingsSectionProps {
  head: ReactNode;
  /** Small mono uppercase label above the heading */
  eyebrow?: ReactNode;
  /** Optional supporting text under the heading */
  dek?: ReactNode;
  children: ReactNode;
}
export function SettingsSection({ head, eyebrow, dek, children }: SettingsSectionProps) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
        <h4 className={styles.head}>{head}</h4>
        {dek && <p className={styles.dek}>{dek}</p>}
      </div>
      {children}
    </section>
  );
}

export interface SettingsCardProps {
  children: ReactNode;
  className?: string;
}
export function SettingsCard({ children, className = '' }: SettingsCardProps) {
  return <div className={`${styles.card} ${className}`}>{children}</div>;
}

export function SettingsCardSectionHead({ children }: { children: ReactNode }) {
  return <div className={styles.cardSectionHead}>{children}</div>;
}

export interface SettingsRowProps {
  label: ReactNode;
  /** Optional 2nd-line description, muted */
  desc?: ReactNode;
  /** Right-side control (input/button/switch/etc). */
  children: ReactNode;
  /** Stack label above control (full-width). Use for long inputs/textareas. */
  stacked?: boolean;
}
export function SettingsRow({ label, desc, children, stacked = false }: SettingsRowProps) {
  return (
    <div className={styles.row} data-stacked={stacked || undefined}>
      <div className={styles.rowLabel}>
        <span className={styles.labelText}>{label}</span>
        {desc && <span className={styles.labelDesc}>{desc}</span>}
      </div>
      <div className={styles.rowControl}>{children}</div>
    </div>
  );
}

/**
 * SettingsReadonly — standard muted-pill display for non-editable values
 * (user email, tenant ID, plan name). Matches readonly fields across widgets.
 */
export function SettingsReadonly({ children }: { children: ReactNode }) {
  return <span className={styles.readonlyValue}>{children}</span>;
}

/**
 * SettingsActions — bottom action bar (Discard · Save). Pass dirty=true to show.
 * Sticky-ish; appears only when needed to avoid a permanent empty row.
 */
export interface SettingsActionsProps {
  dirty: boolean;
  children: ReactNode;
}
export function SettingsActions({ dirty, children }: SettingsActionsProps) {
  if (!dirty) return null;
  return <div className={styles.formActions}>{children}</div>;
}
