/**
 * AppSidebar — slot-based shell для админ-навигации.
 *
 * Паттерн (ADR-055 из uamcp):
 *   topSlot      — CollapseToggle + optional user/account component
 *   quickSearch  — pill-кнопка, открывает ⌘K palette (или custom action)
 *   nav          — scrollable list of NavSections (+ optional RecentsAccordion)
 *   footerSlot   — bottom-pinned user info / build / status (слот под consumer)
 *
 * DS не знает про auth/tenant — всё передаётся пропсами или через slot'ы.
 */

import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { AppSidebarContext } from './AppSidebarContext.ts';
import { CollapseToggle } from './CollapseToggle/CollapseToggle.tsx';
import { NavSection } from './NavSection/NavSection.tsx';
import { QuickSearch } from './QuickSearch/QuickSearch.tsx';
import { RecentsAccordion } from './RecentsAccordion/RecentsAccordion.tsx';
import type { NavGroupConfig } from './types.ts';
import styles from './AppSidebar.module.scss';

export interface AppSidebarProps {
  /** Nav структура: массив групп с items (link или accordion). */
  navGroups: NavGroupConfig[];
  /** Collapsed state (rail mode 72px → expanded ~280px). */
  collapsed: boolean;
  /** Mobile drawer open (< 1024px). */
  mobileOpen?: boolean;
  /** Toggle collapse/expand. */
  onToggleCollapse: () => void;
  /** ⌘K palette открытие (QuickSearch pill click). Если не передано — QuickSearch скрыт. */
  onCmdkOpen?: () => void;
  /** Optional top slot справа от CollapseToggle (AccountPicker, user avatar, etc.). */
  topSlot?: ReactNode;
  /** Optional footer slot (UserPill, version info, SystemStatus). */
  footerSlot?: ReactNode;
  /** Показывать ли RecentsAccordion между 1-й группой и остальными (default: true). */
  showRecents?: boolean;
  /** Custom className для root <aside>. */
  className?: string;
}

export function AppSidebar({
  navGroups,
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCmdkOpen,
  topSlot,
  footerSlot,
  showRecents = true,
  className,
}: AppSidebarProps) {
  const ctxValue = useMemo(() => ({ navGroups }), [navGroups]);

  return (
    <AppSidebarContext.Provider value={ctxValue}>
    <aside
      className={[styles.sidebar, className].filter(Boolean).join(' ')}
      data-collapsed={collapsed || undefined}
      data-mobile-open={mobileOpen || undefined}
    >
      <div className={styles.inner}>
        <div className={styles.topRow}>
          <CollapseToggle collapsed={collapsed} onToggle={onToggleCollapse} />
          {topSlot}
        </div>

        {onCmdkOpen && <QuickSearch onCmdkOpen={onCmdkOpen} />}

        <div className={styles.nav}>
          {/* Home-группа первая — keeps NavSection:first-of-type heading-hide rule. */}
          {navGroups[0] && <NavSection key={navGroups[0].heading} group={navGroups[0]} />}
          {showRecents && <RecentsAccordion />}
          {navGroups.slice(1).map((group) => (
            <NavSection key={group.heading} group={group} />
          ))}
        </div>

        {footerSlot && <div className={styles.footer}>{footerSlot}</div>}
      </div>
    </aside>
    </AppSidebarContext.Provider>
  );
}
