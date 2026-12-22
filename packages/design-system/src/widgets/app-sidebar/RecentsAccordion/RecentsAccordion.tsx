import { useState, type KeyboardEvent } from 'react';
import { NavLink } from 'react-router';
import { HiChevronRight, HiClock } from '../../../icons/hugeicons.tsx';
import { SidebarAccordion } from '../_shared/SidebarAccordion';
import { useRecentPages } from './useRecentPages.ts';
import styles from './RecentsAccordion.module.scss';

/**
 * RecentsAccordion — top-of-nav list of recently visited pages (CF-pattern).
 * Each item: title + subtitle (parent group name). Expands/collapses in-place.
 * Hidden if no recents (first-session or user never navigated).
 */
export function RecentsAccordion() {
  const recents = useRecentPages();
  const [expanded, setExpanded] = useState(true);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setExpanded((v) => !v);
    }
  };

  if (recents.length === 0) return null;

  return (
    <nav className={styles.wrap} aria-label="Recently visited">
      <button
        type="button"
        className={styles.head}
        aria-expanded={expanded}
        aria-controls="recents-list"
        onClick={() => setExpanded((v) => !v)}
        onKeyDown={onKey}
        data-nohover
        data-label="Recents"
      >
        <span className={styles.iconTile} aria-hidden>
          <HiClock />
        </span>
        <span className={styles.label}>Recents</span>
        <span className={styles.chevron} aria-hidden data-expanded={expanded || undefined}>
          <HiChevronRight size={12} />
        </span>
      </button>
      <SidebarAccordion expanded={expanded} id="recents-list">
        {recents.map((r) => (
          <NavLink key={r.to} to={r.to} className={styles.item} data-nohover>
            <span className={styles.itemTitle}>{r.label}</span>
            <span className={styles.itemSubtitle}>{r.parent}</span>
          </NavLink>
        ))}
      </SidebarAccordion>
    </nav>
  );
}
