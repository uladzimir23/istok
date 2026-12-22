// Dropdown — control-plane local fork of DS composite.
// Keeps DS hooks (pure logic) but owns visual layer here for faster iteration.
// Modern styles baked in: frosted-glass menu, scale-in blue-tint pill on items,
// --ease-io timing, scale-in menu entrance from trigger corner.

import {
  useState,
  useRef,
  useLayoutEffect,
  useCallback,
  type ReactNode,
  type ComponentPropsWithoutRef,
} from 'react';
import { createPortal } from 'react-dom';
import { useDisclosure } from '../../../hooks/useDisclosure.ts';
import { useOutsideClick } from '../../../hooks/useOutsideClick.ts';
import { useEscapeKey } from '../../../hooks/useEscapeKey.ts';
import styles from './Dropdown.module.scss';

type Align = 'start' | 'end';
type Side = 'bottom' | 'top';

export interface DropdownProps extends ComponentPropsWithoutRef<'div'> {
  trigger: ReactNode;
  align?: Align;
  side?: Side;
  children: ReactNode;
  /** 'field' — input-like border/shadow (form selects). 'nav' — hairline border only (sidebar). Default: bare. */
  variant?: 'field' | 'nav';
}

export function Dropdown({
  trigger,
  align = 'start',
  side = 'bottom',
  variant,
  children,
  className = '',
  ...rest
}: DropdownProps) {
  const { isOpen: open, toggle, close } = useDisclosure();
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useOutsideClick([ref, menuRef], close, open);
  useEscapeKey(open, close);
  const handleToggle = useCallback(() => toggle(), [toggle]);

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return;
    const compute = () => {
      const r = triggerRef.current!.getBoundingClientRect();
      const menuW = menuRef.current?.offsetWidth ?? 200;
      const menuH = menuRef.current?.offsetHeight ?? 0;
      const rawLeft = align === 'end' ? r.right - menuW : r.left;
      const maxLeft = Math.max(4, window.innerWidth - menuW - 4);
      const left = Math.max(4, Math.min(rawLeft, maxLeft));
      const rawTop = side === 'top' ? r.top - menuH - 4 : r.bottom + 4;
      const maxTop = Math.max(4, window.innerHeight - menuH - 4);
      const top = Math.max(4, Math.min(rawTop, maxTop));
      setPos({ top, left });
    };
    compute();
    window.addEventListener('scroll', compute, true);
    window.addEventListener('resize', compute);
    return () => {
      window.removeEventListener('scroll', compute, true);
      window.removeEventListener('resize', compute);
    };
  }, [open, side, align]);

  return (
    <div ref={ref} className={`${styles.wrapper} ${className}`} {...rest}>
      <div
        ref={triggerRef}
        className={[styles.triggerWrap, variant === 'field' && styles.triggerWrapField, variant === 'nav' && styles.triggerWrapNav].filter(Boolean).join(' ')}
        onClick={() => handleToggle()}
        role="button"
        tabIndex={0}
        aria-haspopup="menu"
        aria-expanded={open}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleToggle();
          }
        }}
      >
        {trigger}
      </div>
      {createPortal(
        <div
          ref={menuRef}
          className={styles.menu}
          data-open={open || undefined}
          data-align={align}
          data-side={side}
          role="menu"
          style={
            pos
              ? { position: 'fixed', top: pos.top, left: pos.left, right: 'auto', bottom: 'auto' }
              : { position: 'fixed', top: -9999, left: -9999, right: 'auto', bottom: 'auto' }
          }
        >
          {children}
        </div>,
        document.body,
      )}
    </div>
  );
}

export interface DropdownItemProps extends ComponentPropsWithoutRef<'button'> {
  danger?: boolean;
  active?: boolean;
  meta?: ReactNode;
  icon?: ReactNode;
}

export function DropdownItem({
  danger,
  active,
  meta,
  icon,
  children,
  className = '',
  ...rest
}: DropdownItemProps) {
  return (
    <button
      type="button"
      className={`${styles.item} ${className}`}
      data-danger={danger || undefined}
      data-active={active || undefined}
      data-nohover
      role="menuitem"
      {...rest}
    >
      {icon}
      <span className={styles.itemLabel}>{children}</span>
      {meta && <span className={styles.itemMeta}>{meta}</span>}
    </button>
  );
}

export function DropdownSeparator() {
  return <div className={styles.separator} role="separator" />;
}

export function DropdownHeading({ children }: { children: ReactNode }) {
  return <div className={styles.heading}>{children}</div>;
}
