import type { ReactNode, CSSProperties } from 'react';
import styles from './SideNavShell.module.scss';

interface Props {
  nav: ReactNode;
  children: ReactNode;
  navWidth?: number | string;
  className?: string;
}

export function SideNavShell({ nav, children, navWidth, className }: Props) {
  const style = navWidth
    ? ({ '--side-nav-width': typeof navWidth === 'number' ? `${navWidth}px` : navWidth } as CSSProperties)
    : undefined;

  return (
    <div className={`${styles.shell}${className ? ` ${className}` : ''}`} style={style}>
      {nav}
      {children}
    </div>
  );
}
