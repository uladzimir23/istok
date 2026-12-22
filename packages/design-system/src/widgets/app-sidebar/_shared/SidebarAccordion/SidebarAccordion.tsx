// SidebarAccordion — shared collapsible content container for sidebar lists.
// Owns ONLY the body (grid-row 0fr → 1fr transition + per-item staggered reveal).
// Consumer provides the trigger button separately (styling varies: NavItem.link
// vs RecentsAccordion.head). Each immediate child becomes a .childSlot with
// inline --i for staggered fade+slide.

import { Children, type CSSProperties, type ReactNode } from 'react';
import styles from './SidebarAccordion.module.scss';

export interface SidebarAccordionProps {
  expanded: boolean;
  id?: string;
  children: ReactNode;
}

export function SidebarAccordion({ expanded, id, children }: SidebarAccordionProps) {
  return (
    <div
      className={styles.childrenWrap}
      data-expanded={expanded || undefined}
      {...(id ? { id } : {})}
    >
      <div className={styles.children}>
        {Children.map(children, (child, i) => (
          <div className={styles.childSlot} style={{ '--i': i } as CSSProperties}>
            {child}
          </div>
        ))}
      </div>
    </div>
  );
}
