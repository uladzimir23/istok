import type { ReactNode } from 'react';
import styles from './PageHeading.module.scss';

export interface PageHeadingProps {
  title: ReactNode;
  subtitle?: ReactNode;
}

export function PageHeading({ title, subtitle }: PageHeadingProps) {
  return (
    <div className={styles.heading}>
      <h1 className={styles.title}>{title}</h1>
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
    </div>
  );
}
