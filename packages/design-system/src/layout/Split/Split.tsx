import type { HTMLAttributes, ElementType, ReactElement } from "react";
import clsx from "clsx";
import styles from "./Split.module.scss";

type GapToken = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

interface SplitProps extends HTMLAttributes<HTMLElement> {
  /** Полиморфизм. Default: `div`. */
  as?: ElementType;
  /** Gap-токен. Default: `4` (20px). */
  gap?: GapToken;
  /**
   * Fraction левой (или верхней) колонки. Правая — оставшееся.
   * Примеры: `"1fr 2fr"`, `"280px 1fr"`, `"minmax(0, 320px) 1fr"`.
   * Default: `"1fr 1fr"` (равные).
   */
  template?: string;
  /** Vertical split (rows вместо columns). Default: false. */
  vertical?: boolean;
  /** Breakpoint при котором split схлопывается в stack. Default: `sm` (640px). */
  collapseBelow?: "sm" | "md" | "lg" | "xl" | "never";
}

/**
 * Split — 2-column (или n-column если template с N значениями) layout.
 * По умолчанию collapse'ится в vertical stack ниже breakpoint.
 */
export function Split({
  as: Component = "div",
  gap = 4,
  template = "1fr 1fr",
  vertical = false,
  collapseBelow = "sm",
  className,
  style,
  children,
  ...rest
}: SplitProps): ReactElement {
  return (
    <Component
      className={clsx(
        styles.split,
        vertical && styles.vertical,
        collapseBelow !== "never" && styles[`collapse-${collapseBelow}`],
        className,
      )}
      style={{
        "--split-gap": `var(--space-${gap})`,
        "--split-template": template,
        ...style,
      } as React.CSSProperties}
      {...rest}
    >
      {children}
    </Component>
  );
}
