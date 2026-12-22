import type { HTMLAttributes, ElementType, ReactNode, ReactElement } from "react";
import clsx from "clsx";
import styles from "./Section.module.scss";

type PadToken = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
type GapToken = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

interface SectionProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** Полиморфизм. Default: `section`. */
  as?: ElementType;
  /** Заголовок секции (rendered в h2). */
  title?: ReactNode;
  /** Description под заголовком. */
  description?: ReactNode;
  /** Actions справа от заголовка (кнопки, ссылки). */
  actions?: ReactNode;
  /** Vertical padding токен. Default: `5` (28px). */
  padY?: PadToken;
  /** Gap между title-block и content. Default: `4` (20px). */
  gap?: GapToken;
  /** Border-bottom между секциями. Default: false. */
  divided?: boolean;
}

/**
 * Section — page-level секция с опц. заголовком + description + actions.
 * Используется как обёртка для content-block'ов на странице.
 * Не задаёт max-width — оборачивай в `Container` при необходимости.
 */
export function Section({
  as: Component = "section",
  title,
  description,
  actions,
  padY = 5,
  gap = 4,
  divided = false,
  className,
  style,
  children,
  ...rest
}: SectionProps): ReactElement {
  const hasHeader = title != null || description != null || actions != null;
  return (
    <Component
      className={clsx(styles.section, divided && styles.divided, className)}
      style={{
        "--section-pad-y": `var(--space-${padY})`,
        "--section-gap": `var(--space-${gap})`,
        ...style,
      } as React.CSSProperties}
      {...rest}
    >
      {hasHeader && (
        <header className={styles.header}>
          <div className={styles.headerText}>
            {title != null && <h2 className={styles.title}>{title}</h2>}
            {description != null && <p className={styles.description}>{description}</p>}
          </div>
          {actions != null && <div className={styles.actions}>{actions}</div>}
        </header>
      )}
      {children}
    </Component>
  );
}
