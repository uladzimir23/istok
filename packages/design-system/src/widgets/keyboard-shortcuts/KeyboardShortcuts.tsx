import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { HiX } from '../../icons/hugeicons.tsx';
import { Kbd } from '../../primitives/Kbd/Kbd.tsx';
import styles from './KeyboardShortcuts.module.scss';

export interface KeyboardShortcut {
  label: string;
  keys: string[];
}

export interface KeyboardShortcutGroup {
  heading: string;
  rows: KeyboardShortcut[];
}

export interface KeyboardShortcutsProps {
  open: boolean;
  onClose: () => void;
  /** Группы шорткатов. Если не передано — показывается дефолтный набор. */
  groups?: KeyboardShortcutGroup[];
  /** Заголовок диалога. Default: "Keyboard shortcuts". */
  title?: string;
}

const DEFAULT_GROUPS: KeyboardShortcutGroup[] = [
  {
    heading: 'General',
    rows: [
      { label: 'Open command palette', keys: ['⌘', 'K'] },
      { label: 'Show this help', keys: ['?'] },
      { label: 'Toggle sidebar', keys: ['⌘', 'B'] },
      { label: 'Close overlay', keys: ['Esc'] },
    ],
  },
  {
    heading: 'Navigation',
    rows: [
      { label: 'Go to Dashboard', keys: ['G', 'D'] },
      { label: 'Go to Bookings', keys: ['G', 'B'] },
      { label: 'Go to Clients', keys: ['G', 'C'] },
      { label: 'Go to Settings', keys: ['G', 'S'] },
    ],
  },
  {
    heading: 'Lists',
    rows: [
      { label: 'Move down / up', keys: ['J', 'K'] },
      { label: 'Select item', keys: ['↵'] },
      { label: 'Multi-select', keys: ['X'] },
    ],
  },
];

export function KeyboardShortcuts({
  open,
  onClose,
  groups = DEFAULT_GROUPS,
  title = 'Keyboard shortcuts',
}: KeyboardShortcutsProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      className={styles.overlay}
      data-open="true"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.panel}>
        <div className={styles.head}>
          <h3>{title}</h3>
          <button
            type="button"
            className={styles.close}
            onClick={onClose}
            aria-label="Close"
            data-nohover
          >
            <HiX size={18} />
          </button>
        </div>
        <div className={styles.body}>
          {groups.map((g) => (
            <div key={g.heading} className={styles.group}>
              <h4>{g.heading}</h4>
              {g.rows.map((r) => (
                <div key={r.label} className={styles.row}>
                  <span>{r.label}</span>
                  <span className={styles.keys}>
                    {r.keys.map((k, i) => (
                      <Kbd key={i}>{k}</Kbd>
                    ))}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** Хук: биндит `?` на open — игнорирует input/textarea фокус. */
export function useShortcutsHotkey(open: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '?') return;
      const el = document.activeElement;
      if (
        el instanceof HTMLInputElement ||
        el instanceof HTMLTextAreaElement ||
        (el instanceof HTMLElement && el.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      open();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
}
