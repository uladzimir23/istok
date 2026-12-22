/**
 * AppHeader — mobile-only top bar (burger + brand + optional search action).
 *
 * На desktop рендерится, но скрывается через CSS (max-width:1023px gate в .module.scss).
 * Используется вместе с AppSidebar: burger toggle'ит mobileOpen state.
 */

import type { ReactNode } from 'react';
import { HiMenu, HiSearch, HiX } from '../../icons/hugeicons.tsx';
import styles from './AppHeader.module.scss';

export interface AppHeaderProps {
  mobileOpen: boolean;
  onMobileToggle: () => void;
  /** ⌘K palette открытие (опционально — если не передано, search кнопка скрыта). */
  onCmdkOpen?: () => void;
  /** Brand slot (логотип + имя приложения). */
  brand?: ReactNode;
}

export function AppHeader({ mobileOpen, onMobileToggle, onCmdkOpen, brand }: AppHeaderProps) {
  return (
    <div className={styles.mobileTopBar}>
      <button
        type="button"
        className={styles.mobileBurger}
        onClick={onMobileToggle}
        aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={mobileOpen}
      >
        {mobileOpen ? <HiX size={22} /> : <HiMenu size={22} />}
      </button>
      {brand && <div className={styles.mobileTopBrand}>{brand}</div>}
      <div className={styles.mobileTopActions}>
        {onCmdkOpen && (
          <button
            type="button"
            className={styles.mobileSearchBtn}
            onClick={onCmdkOpen}
            aria-label="Search"
          >
            <HiSearch size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
