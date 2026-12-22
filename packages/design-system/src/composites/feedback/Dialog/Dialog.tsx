import type { ReactNode } from 'react';
import { useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import styles from './Dialog.module.scss';
import type { SizeXL } from '../../../types/index.ts';
import { useEscapeKey } from '../../../hooks/useEscapeKey.ts';
import { useScrollLock } from '../../../hooks/useScrollLock.ts';
import { useFocusRestore } from '../../../hooks/useFocusRestore.ts';
import { IconX } from '../../../icons/library.tsx';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  eyebrow?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
  /** Скрыть close-btn (X) в правом верхнем углу */
  hideClose?: boolean;
  size?: SizeXL;
  /** Не закрывать по клику на backdrop */
  disableBackdropClose?: boolean;
}

const sizeClass: Record<SizeXL, string> = {
  sm: styles.sizeSm,
  md: styles.sizeMd,
  lg: styles.sizeLg,
  xl: styles.sizeXl,
};

export function Dialog({
  open,
  onClose,
  eyebrow,
  title,
  subtitle,
  footer,
  children,
  hideClose = false,
  size = 'md',
  disableBackdropClose = false,
}: DialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEscapeKey(open, onClose);
  useScrollLock(open);
  useFocusRestore(open);

  // Focus dialog panel сразу после mount (для screen readers + keyboard).
  useEffect(() => {
    if (open) dialogRef.current?.focus();
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      className={styles.backdrop}
      onClick={(e) => {
        if (disableBackdropClose) return;
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div
        ref={dialogRef}
        className={`${styles.dialog} ${sizeClass[size]}`}
        tabIndex={-1}
      >
        {!hideClose && (
          <button
            type="button"
            className={styles.close}
            onClick={onClose}
            aria-label="Close"
            data-nohover
          >
            <IconX />
          </button>
        )}
        <header className={styles.header}>
          {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
          <h2 className={styles.title}>{title}</h2>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </header>
        {children && <div className={styles.body}>{children}</div>}
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
