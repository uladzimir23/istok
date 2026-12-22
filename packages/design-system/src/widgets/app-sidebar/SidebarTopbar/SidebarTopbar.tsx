import { HiArrowLeft } from '../../../icons/hugeicons.tsx';
import { Kbd } from '../../../primitives/Kbd/Kbd.tsx';
import styles from './SidebarTopbar.module.scss';

const APP_VERSION = '0.1.0';

export interface SidebarTopbarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onCmdkOpen: () => void;
}

/**
 * SidebarTopbar — row at the top of sidebar (ADR-055 Phase C+).
 *
 * Layout: [< collapse] [v{version}] [⌘K]
 *
 * Replaces Brand (moved out — AppHeader now spans full width) and
 * Footer.metaRow (moved up). In rail-mode only the collapse-chevron
 * remains visible (hides version + ⌘K).
 */
export function SidebarTopbar({ collapsed, onToggleCollapse, onCmdkOpen }: SidebarTopbarProps) {
  return (
    <div className={styles.topbar}>
      <button
        type="button"
        className={styles.collapseBtn}
        onClick={onToggleCollapse}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        title={`${collapsed ? 'Expand' : 'Collapse'} sidebar · ⌘B`}
        data-flipped={collapsed || undefined}
        data-nohover
      >
        <HiArrowLeft />
      </button>
      <span className={styles.version}>v{APP_VERSION}</span>
      <button
        type="button"
        className={styles.kbdBtn}
        onClick={onCmdkOpen}
        aria-label="Open command palette"
        title="Command palette"
      >
        <Kbd>⌘K</Kbd>
      </button>
    </div>
  );
}
