import type { HTMLAttributes, ElementType, ReactNode, ReactElement } from "react";
import clsx from "clsx";
import styles from "./Sidebar.module.scss";

type GapToken = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

interface SidebarProps extends HTMLAttributes<HTMLElement> {
  /** Полиморфизм. Default: `div`. */
  as?: ElementType;
  /** Содержимое боковой панели. */
  side: ReactNode;
  /** Основное содержимое (main). */
  children: ReactNode;
  /** Ширина боковой панели. Default: `280px`. */
  sideWidth?: string;
  /** Позиция side: left или right. Default: `left`. */
  sidePosition?: "left" | "right";
  /** Gap между side и main. Default: `4` (20px). */
  gap?: GapToken;
  /** Breakpoint при котором sidebar схлопывается в stack (side сверху). Default: `md`. */
  collapseBelow?: "sm" | "md" | "lg" | "xl" | "never";
}

/**
 * Sidebar — content-level layout: fixed-width side + fluid main.
 * НЕ для admin nav shell (для этого есть `AppShell` composite).
 *
 * Примеры: form с annotations слева, doc-page с TOC справа.
 */
export function Sidebar({
  as: Component = "div",
  side,
  children,
  sideWidth = "280px",
  sidePosition = "left",
  gap = 4,
  collapseBelow = "md",
  className,
  style,
  ...rest
}: SidebarProps): ReactElement {
  return (
    <Component
      className={clsx(
        styles.sidebar,
        styles[`pos-${sidePosition}`],
        collapseBelow !== "never" && styles[`collapse-${collapseBelow}`],
        className,
      )}
      style={{
        "--sidebar-width": sideWidth,
        "--sidebar-gap": `var(--space-${gap})`,
        ...style,
      } as React.CSSProperties}
      {...rest}
    >
      <aside className={styles.side}>{side}</aside>
      <main className={styles.main}>{children}</main>
    </Component>
  );
}
