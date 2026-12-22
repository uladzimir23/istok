import {
  useEffect,
  useId,
  useRef,
  type ReactNode,
  type ComponentPropsWithoutRef,
} from 'react';
import { createPortal } from 'react-dom';
import styles from './Sheet.module.scss';
import type { SizeXL } from '../../../types/index.ts';
import { useEscapeKey } from '../../../hooks/useEscapeKey.ts';
import { useScrollLock } from '../../../hooks/useScrollLock.ts';
import { useFocusRestore } from '../../../hooks/useFocusRestore.ts';
import { IconX } from '../../../icons/library.tsx';

type Side = 'left' | 'right';

export interface SheetProps extends Omit<ComponentPropsWithoutRef<'div'>, 'title'> {
  open: boolean;
  onClose: () => void;
  side?: Side;
  size?: SizeXL;
  title?: ReactNode;
  subtitle?: ReactNode;
  headerBadge?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}

export function Sheet({
  open,
  onClose,
  side = 'right',
  size = 'md',
  title,
  subtitle,
  headerBadge,
  footer,
  children,
  className = '',
  ...rest
}: SheetProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEscapeKey(open, onClose);
  useScrollLock(open);
  useFocusRestore(open);

  useEffect(() => {
    if (open) panelRef.current?.focus();
  }, [open]);

  if (!open) return null;

  return createPortal(
    <>
      <div className={styles.backdrop} onClick={onClose} />
      <div
        ref={panelRef}
        className={`${styles.panel} ${className}`}
        data-side={side}
        data-size={size}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
        {...rest}
      >
        {(title || headerBadge) && (
          <div className={styles.header}>
            <div className={styles.headerMain}>
              {title && (
                <h3 className={styles.title} id={titleId}>
                  {title}
                </h3>
              )}
              {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
            </div>
            {headerBadge}
            <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
              <IconX />
            </button>
          </div>
        )}
        <div className={styles.body}>{children}</div>
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
    </>,
    document.body,
  );
}
