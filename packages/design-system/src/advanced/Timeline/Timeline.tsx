import type { ReactNode } from 'react';
import styles from './Timeline.module.scss';

export interface TimelineItem {
  title: ReactNode;
  description?: ReactNode;
  time?: ReactNode;
  status?: 'default' | 'ok' | 'warn' | 'danger' | 'info';
}

interface TimelineProps {
  items: TimelineItem[];
  className?: string;
}

// brand-lab .timeline canon — vertical activity feed с dot + connector line.
export function Timeline({ items, className = '' }: TimelineProps) {
  return (
    <ol className={`${styles.timeline} ${className}`}>
      {items.map((item, i) => (
        <li key={i} className={`${styles.item} ${styles[item.status ?? 'default']}`}>
          <span className={styles.dot} />
          <div className={styles.body}>
            <b>{item.title}</b>
            {item.description && <p>{item.description}</p>}
          </div>
          {item.time && <span className={styles.time}>{item.time}</span>}
        </li>
      ))}
    </ol>
  );
}
