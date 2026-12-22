import type { ReactNode } from 'react';
import styles from './Empty.module.scss';

interface EmptyProps {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  variant?: 'default' | 'accent' | 'danger';
  className?: string;
}

// brand-lab .empty-variant canon — карточка с icon + title + p + action.
export function Empty({
  icon,
  title,
  description,
  action,
  variant = 'default',
  className = '',
}: EmptyProps) {
  return (
    <div className={`${styles.empty} ${styles[variant]} ${className}`}>
      {icon && <div className={styles.icon}>{icon}</div>}
      <h4 className={styles.title}>{title}</h4>
      {description && <p className={styles.description}>{description}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );
}
