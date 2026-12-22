import { useRef, type ReactNode, type ComponentPropsWithoutRef } from 'react';
import styles from './Popover.module.scss';
import type { Align } from '../../../types/index.ts';
import { useDisclosure } from '../../../hooks/useDisclosure.ts';
import { useOutsideClick } from '../../../hooks/useOutsideClick.ts';
import { useEscapeKey } from '../../../hooks/useEscapeKey.ts';

export interface PopoverProps extends ComponentPropsWithoutRef<'div'> {
  trigger: ReactNode;
  align?: Align;
  children: ReactNode;
}

export function Popover({ trigger, align = 'start', children, className = '', ...rest }: PopoverProps) {
  const { isOpen, toggle, close } = useDisclosure();
  const ref = useRef<HTMLDivElement>(null);

  useOutsideClick(ref, close, isOpen);
  useEscapeKey(isOpen, close);

  return (
    <div ref={ref} className={`${styles.wrapper} ${className}`} {...rest}>
      <div
        onClick={toggle}
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggle();
          }
        }}
      >
        {trigger}
      </div>
      <div className={styles.content} data-open={isOpen || undefined} data-align={align}>
        {children}
      </div>
    </div>
  );
}
