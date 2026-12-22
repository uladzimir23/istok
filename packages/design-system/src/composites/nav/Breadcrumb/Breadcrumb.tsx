import type { ComponentType, ReactNode } from 'react';
import styles from './Breadcrumb.module.scss';

export interface BreadcrumbItem {
  label: ReactNode;
  to?: string;
}

/**
 * Компонент-обёртка ссылки. Дефолт — <a href>. Для SPA-навигации
 * (control-plane использует react-router) — прокидываем react-router's Link.
 * Так пакет не зависит от react-router — Astro / SSG работают из коробки.
 */
export interface LinkComponentProps {
  to: string;
  className?: string;
  'aria-label'?: string;
  children?: ReactNode;
}
type LinkComponent = ComponentType<LinkComponentProps>;

const DefaultLink: LinkComponent = ({ to, children, ...rest }) => (
  <a href={to} {...rest}>{children}</a>
);

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  homeTo?: string;
  className?: string;
  /** Custom Link (e.g. react-router's Link). Default — plain <a href>. */
  LinkComponent?: LinkComponent;
}

const HomeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden="true">
    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const Sep = () => (
  <span className={styles.sep} aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M9 18l6-6-6-6" />
    </svg>
  </span>
);

// brand-lab .breadcrumb — home-icon + items с sep (chevron).
export function Breadcrumb({
  items,
  homeTo = '/',
  className = '',
  LinkComponent = DefaultLink,
}: BreadcrumbProps) {
  return (
    <nav className={`${styles.breadcrumb} ${className}`} aria-label="Breadcrumb">
      <LinkComponent to={homeTo} className={styles.home} aria-label="Home">
        <HomeIcon />
      </LinkComponent>
      {items.map((item, i) => {
        const isLast = i === items.length - 1;
        return (
          <span key={i} className={styles.crumbSegment}>
            <Sep />
            {item.to && !isLast ? (
              <LinkComponent to={item.to}>{item.label}</LinkComponent>
            ) : (
              <span className={styles.current}>{item.label}</span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
