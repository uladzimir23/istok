import { HiSearch } from '../../../icons/hugeicons.tsx';
import { Kbd } from '../../../primitives/Kbd/Kbd.tsx';
import styles from './QuickSearch.module.scss';

export interface QuickSearchProps {
  onCmdkOpen: () => void;
}

/**
 * QuickSearch — pill button inside sidebar that opens the command palette.
 * CF-pattern: [🔍 Quick search… ⌘K].
 *
 * In rail: just the search icon centered.
 */
export function QuickSearch({ onCmdkOpen }: QuickSearchProps) {
  return (
    <div className={styles.wrap}>
      <button
        type="button"
        className={styles.btn}
        onClick={onCmdkOpen}
        aria-label="Quick search"
        data-nohover
      >
        <HiSearch className={styles.icon} />
        <span className={styles.placeholder}>Quick search…</span>
        <span className={styles.kbd}><Kbd>⌘K</Kbd></span>
      </button>
    </div>
  );
}
