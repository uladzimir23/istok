import { forwardRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { NavLink } from 'react-router';
import { HiChevronRight } from '../../../icons/hugeicons.tsx';
import { SidebarAccordion } from '../_shared/SidebarAccordion';
import type { NavItemConfig } from '../types.ts';
import styles from './NavItem.module.scss';

export interface NavItemProps {
  item: NavItemConfig;
}

/**
 * NavItem — single nav link OR accordion group (ADR-055 Phase B+C).
 *
 * item.children ? accordion : plain link.
 *
 * Accordion:
 *   - Row = <button> (no navigation on click, only toggle)
 *   - Children render as nested NavItems with indent + left-rail
 *   - aria-expanded + chevron rotate 90°
 *
 * Rail-mode (parent AppSidebar [data-collapsed]:not([data-peek])):
 *   - Children hidden (accordion collapsed in rail — hover-peek opens full sidebar)
 *   - Label hidden; CSS tooltip (::after) shows label on hover/focus-visible to the right
 *
 * data-nohover opts out of global [data-hover='scale'].
 */
export const NavItem = forwardRef<HTMLAnchorElement | HTMLButtonElement, NavItemProps>(
  ({ item }, _ref) => {
    const style = item.color
      ? ({ '--nav-icon-color': item.color } as CSSProperties)
      : undefined;
    const hasChildren = !!item.children && item.children.length > 0;
    const [expanded, setExpanded] = useState(false);

    const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setExpanded((v) => !v);
      }
    };

    if (hasChildren) {
      return (
        <div className={styles.group}>
          <button
            type="button"
            style={style}
            data-nohover
            aria-expanded={expanded}
            aria-controls={`nav-group-${item.to}`}
            className={styles.link}
            data-label={item.label}
            onClick={() => setExpanded((v) => !v)}
            onKeyDown={onKey}
          >
            <span className={styles.iconTile} aria-hidden>
              {item.icon}
            </span>
            <span className={styles.label}>{item.label}</span>
            <span className={styles.chevron} aria-hidden data-expanded={expanded || undefined}>
              <HiChevronRight size={12} />
            </span>
          </button>
          <SidebarAccordion expanded={expanded} id={`nav-group-${item.to}`}>
            {item.children!.map((child) => (
              <NavItem key={child.to} item={{ ...child, color: child.color ?? item.color }} />
            ))}
          </SidebarAccordion>
        </div>
      );
    }

    return (
      <NavLink
        to={item.to}
        end={item.end}
        style={style}
        data-nohover
        data-label={item.label}
        data-dim={item.dim || undefined}
        className={({ isActive }) =>
          [styles.link, isActive && styles.active, item.dim && styles.dim].filter(Boolean).join(' ')
        }
      >
        <span className={styles.iconTile} aria-hidden>
          {item.icon}
        </span>
        <span className={styles.label}>{item.label}</span>
        {item.count && <span className={styles.count}>{item.count}</span>}
      </NavLink>
    );
  },
);
NavItem.displayName = 'NavItem';
