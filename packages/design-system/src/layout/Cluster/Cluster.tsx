import type { HTMLAttributes, ElementType, ReactElement } from "react";
import clsx from "clsx";
import styles from "./Cluster.module.scss";

type GapToken = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
type Align = "start" | "center" | "end" | "baseline";
type Justify = "start" | "center" | "end" | "between";

interface ClusterProps extends HTMLAttributes<HTMLElement> {
  /** Полиморфизм. Default: `div`. */
  as?: ElementType;
  /** Gap-токен для row + column gap. Default: `2` (8px). */
  gap?: GapToken;
  /** align-items. Default: `center`. */
  align?: Align;
  /** justify-content. Default: `start`. */
  justify?: Justify;
}

/**
 * Cluster — horizontal wrap layout для tag-рядов, action-групп, chip-групп.
 * Всегда wrap'ает, gap одинаковый row/column.
 */
export function Cluster({
  as: Component = "div",
  gap = 2,
  align = "center",
  justify = "start",
  className,
  style,
  children,
  ...rest
}: ClusterProps): ReactElement {
  return (
    <Component
      className={clsx(
        styles.cluster,
        styles[`align-${align}`],
        styles[`justify-${justify}`],
        className,
      )}
      style={{
        "--cluster-gap": `var(--space-${gap})`,
        ...style,
      } as React.CSSProperties}
      {...rest}
    >
      {children}
    </Component>
  );
}
