// PageHeader — sticky top bar with breadcrumb trail, home icon, meta, actions.
// Layout: [home] [leading] [crumb›…›title] [meta] [actions]
// Ported from clariva-spa PageHeader widget, adapted for react-router v7 + @istok/design-system.

import type { ReactNode } from "react";
import { Link } from "react-router";
import { IconHome } from "@istok/design-system";
import styles from "./PageHeader.module.scss";

export type CrumbInput = ReactNode | { label: ReactNode; to?: string };

export interface PageHeaderProps {
  title: ReactNode;
  /** Mid-crumbs between home and title: string | {label, to} | array */
  eyebrow?: CrumbInput | CrumbInput[];
  /** Compact mono meta chip (e.g. "32 позиции") */
  meta?: ReactNode;
  /** Left of crumbs — back-buttons, toggles */
  leading?: ReactNode;
  /** Right-aligned CTAs */
  actions?: ReactNode;
}

function toCrumbs(raw: CrumbInput | CrumbInput[] | undefined) {
  if (!raw) return [];
  const arr = Array.isArray(raw) ? raw : [raw];
  return arr.map((item) => {
    if (item && typeof item === "object" && "label" in (item as object)) {
      return item as { label: ReactNode; to?: string };
    }
    return { label: item as ReactNode };
  });
}

function Sep() {
  return (
    <span className={styles.sep} aria-hidden>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <path d="M9 18l6-6-6-6" />
      </svg>
    </span>
  );
}

export function PageHeader({ title, eyebrow, meta, leading, actions }: PageHeaderProps) {
  const crumbs = toCrumbs(eyebrow);

  return (
    <header className={styles.pageHeader}>
      <Link to="/" className={styles.home} aria-label="Главная">
        <IconHome size={16} />
      </Link>

      {leading && <div className={styles.leading}>{leading}</div>}

      <nav className={styles.trail} aria-label="Breadcrumb">
        {crumbs.map((c, i) => (
          <span key={i} className={styles.crumbSlot}>
            <Sep />
            {c.to ? (
              <Link to={c.to} className={styles.crumb}>{c.label}</Link>
            ) : (
              <span className={styles.crumb}>{c.label}</span>
            )}
          </span>
        ))}
        <Sep />
        <span className={styles.current}>{title}</span>
      </nav>

      {meta && <span className={styles.meta}>{meta}</span>}
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}
