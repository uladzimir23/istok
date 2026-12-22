import { useState, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { Button } from '../../../primitives/Button/Button.tsx';
import { Dialog } from '../Dialog/Dialog.tsx';
import styles from './ConfirmDialog.module.scss';

export type ConfirmVariant = 'danger' | 'warn' | 'info';

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: ReactNode;
  description?: ReactNode;
  variant?: ConfirmVariant;
  confirmLabel?: string;
  cancelLabel?: string;
  eyebrow?: ReactNode;
  /** Reveal-hint под кнопками (например «действие обратимо в течение 24ч») */
  hint?: ReactNode;
}

function IconAlert({ variant }: { variant: ConfirmVariant }) {
  if (variant === 'danger') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
        <path d="M12 9v4M12 17h.01" />
        <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      </svg>
    );
  }
  if (variant === 'warn') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8v4M12 16h.01" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </svg>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  variant = 'danger',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  eyebrow,
  hint,
}: ConfirmDialogProps) {
  const [pending, setPending] = useState(false);

  const handleConfirm = async () => {
    setPending(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setPending(false);
    }
  };

  const confirmVariant = variant === 'danger' ? 'danger' : variant === 'warn' ? 'accent' : 'primary';

  return (
    <Dialog
      open={open}
      onClose={pending ? () => {} : onClose}
      eyebrow={eyebrow ?? 'Confirm action'}
      title={title}
      size="sm"
      hideClose={pending}
      disableBackdropClose={pending}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={pending}>
            {cancelLabel}
          </Button>
          <Button
            variant={confirmVariant as never}
            onClick={handleConfirm}
            disabled={pending}
            autoFocus
          >
            {pending ? '…' : confirmLabel}
          </Button>
        </>
      }
    >
      <div className={styles.body}>
        <div className={styles.icon} data-variant={variant} aria-hidden="true">
          <IconAlert variant={variant} />
        </div>
        {description && <p className={styles.desc}>{description}</p>}
        {hint && <p className={styles.hint}>{hint}</p>}
      </div>
    </Dialog>
  );
}

// ── Imperative API — confirm({ ... }) → Promise<boolean> ──────────────
interface ConfirmOptions {
  title: ReactNode;
  description?: ReactNode;
  variant?: ConfirmVariant;
  confirmLabel?: string;
  cancelLabel?: string;
  eyebrow?: ReactNode;
  hint?: ReactNode;
  onConfirm?: () => void | Promise<void>;
}

/**
 * Imperative confirm — mount ad-hoc в document.body, unmount после close.
 * Возвращает Promise<boolean>: true если подтвердили, false если отменили.
 * onConfirm может быть async — resolve сработает после await.
 */
export function confirm(options: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root: Root = createRoot(container);

    let resolved = false;
    const cleanup = () => {
      if (resolved) return;
      resolved = true;
      setTimeout(() => {
        root.unmount();
        container.remove();
      }, 100);
    };

    const handleClose = () => {
      if (resolved) return;
      resolve(false);
      renderClosed();
      cleanup();
    };

    const handleConfirm = async () => {
      if (resolved) return;
      if (options.onConfirm) await options.onConfirm();
      resolve(true);
      renderClosed();
      cleanup();
    };

    const renderClosed = () => {
      root.render(
        <ConfirmDialog
          {...options}
          open={false}
          onClose={() => {}}
          onConfirm={() => {}}
        />,
      );
    };

    root.render(
      <ConfirmDialog
        {...options}
        open
        onClose={handleClose}
        onConfirm={handleConfirm}
      />,
    );
  });
}
