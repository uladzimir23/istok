import { HiPanelLeft } from '../../../icons/hugeicons.tsx';
import styles from './CollapseToggle.module.scss';

export interface CollapseToggleProps {
  collapsed: boolean;
  onToggle: () => void;
}

/**
 * CollapseToggle — bottom-left square button (CF-pattern).
 * Icon: panel-left from hugeicons; data-flipped mirrors horizontally when collapsed.
 */
export function CollapseToggle({ collapsed, onToggle }: CollapseToggleProps) {
  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={onToggle}
      aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      title={`${collapsed ? 'Expand' : 'Collapse'} sidebar · ⌘B`}
      data-nohover
      data-flipped={collapsed || undefined}
    >
      <HiPanelLeft size={16} />
    </button>
  );
}
