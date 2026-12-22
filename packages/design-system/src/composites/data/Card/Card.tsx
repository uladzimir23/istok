import type { ReactNode } from 'react';
import styles from './Card.module.scss';

interface CardProps {
  eyebrow?: ReactNode;
  title?: ReactNode;
  subtitle?: ReactNode;
  /** Правый слот header — обычно кнопки/бейджи */
  actions?: ReactNode;
  footer?: ReactNode;
  variant?: 'default' | 'surface' | 'accent';
  /** Убрать padding у body (для нативных таблиц/feed) */
  tight?: boolean;
  children?: ReactNode;
}

export function Card({
  eyebrow,
  title,
  subtitle,
  actions,
  footer,
  variant = 'default',
  tight = false,
  children,
}: CardProps) {
  const cls = [
    styles.card,
    variant === 'surface' && styles.cardSurface,
    variant === 'accent' && styles.cardAccent,
  ]
    .filter(Boolean)
    .join(' ');

  const hasHeader = eyebrow || title || subtitle || actions;

  return (
    <section className={cls}>
      {hasHeader && (
        <header className={styles.header}>
          <div className={styles.headerMain}>
            {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
            {title && <h3 className={styles.title}>{title}</h3>}
            {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          </div>
          {actions && <div>{actions}</div>}
        </header>
      )}
      {children && (
        <div className={`${styles.body} ${tight ? styles.bodyTight : ''}`}>{children}</div>
      )}
      {footer && <div className={styles.footer}>{footer}</div>}
    </section>
  );
}
