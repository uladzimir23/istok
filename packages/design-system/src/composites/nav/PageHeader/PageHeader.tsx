import type { ReactNode } from 'react';
import styles from './PageHeader.module.scss';

export interface PageHeaderProps {
 /** Основной заголовок (H1). */
  title: ReactNode;
 /** Опциональный подзаголовок / пояснение под H1. */
  subtitle?: ReactNode;
 /** Опциональный eyebrow над title (напр., breadcrumbs / категория / trace). */
  eyebrow?: ReactNode;
 /** Правая колонка — actions (Buttons, Segmented, badges). */
  actions?: ReactNode;
 /** Дополнительная нижняя строка под подзаголовком (напр., meta-stats, чипы). */
  meta?: ReactNode;
  className?: string;
}

/**
 * Стандартный header страницы: eyebrow → h1 → subtitle → meta слева,
 * actions справа. Выравнивание: title и actions на одной baseline'е.
 *
 * Используется в admin как первый child <main> в каждом Page-компоненте.
 * Гарантирует единый ритм по всем страницам.
 */
export function PageHeader(props: PageHeaderProps) {
  const { title, subtitle, eyebrow, actions, meta, className } = props;
  return (
    <header className={[styles.root, className].filter(Boolean).join(' ')}>
      <div className={styles.textCol}>
        {eyebrow && <div className={styles.eyebrow}>{eyebrow}</div>}
        <h1 className={styles.title}>{title}</h1>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        {meta && <div className={styles.meta}>{meta}</div>}
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}
