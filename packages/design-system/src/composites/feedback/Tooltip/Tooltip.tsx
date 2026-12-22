import type { ReactNode, ComponentPropsWithoutRef } from 'react';
import styles from './Tooltip.module.scss';

type Side = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps extends Omit<ComponentPropsWithoutRef<'div'>, 'content'> {
  content: ReactNode;
  side?: Side;
  children: ReactNode;
}

export function Tooltip({ content, side = 'top', children, className = '', ...rest }: TooltipProps) {
  return (
    <div className={`${styles.wrapper} ${className}`} {...rest}>
      {children}
      <div className={styles.tip} data-side={side} role="tooltip">
        {content}
      </div>
    </div>
  );
}
