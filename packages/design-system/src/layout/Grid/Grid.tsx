import type { HTMLAttributes, ElementType, ReactElement } from "react";
import clsx from "clsx";
import styles from "./Grid.module.scss";

type GapToken = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

interface GridProps extends HTMLAttributes<HTMLElement> {
  /** Полиморфизм. Default: `div`. */
  as?: ElementType;
  /** Gap-токен. Default: `3` (12px). */
  gap?: GapToken;
  /**
   * Минимальная ширина ячейки. Grid auto-fill'ит колонки по формуле
   * `repeat(auto-fill, minmax(min(<minCellWidth>, 100%), 1fr))`.
   * Default: `240px`.
   */
  minCellWidth?: string;
  /** Фиксированное число колонок. Если задано — override auto-fill. */
  columns?: number;
}

/**
 * Grid — responsive N-column grid via CSS Grid `auto-fill` + `minmax`.
 * По умолчанию раскладывает столько колонок, сколько влезает по `minCellWidth`.
 */
export function Grid({
  as: Component = "div",
  gap = 3,
  minCellWidth = "240px",
  columns,
  className,
  style,
  children,
  ...rest
}: GridProps): ReactElement {
  return (
    <Component
      className={clsx(styles.grid, className)}
      style={{
        "--grid-gap": `var(--space-${gap})`,
        "--grid-min-cell": minCellWidth,
        ...(columns != null ? { "--grid-columns": String(columns) } : {}),
        gridTemplateColumns:
          columns != null
            ? `repeat(${columns}, minmax(0, 1fr))`
            : `repeat(auto-fill, minmax(min(${minCellWidth}, 100%), 1fr))`,
        ...style,
      } as React.CSSProperties}
      {...rest}
    >
      {children}
    </Component>
  );
}
