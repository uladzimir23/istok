import type { HTMLAttributes, ElementType, ReactElement } from "react";
import clsx from "clsx";
import styles from "./Container.module.scss";

type Size = "sm" | "md" | "lg" | "xl" | "full";
type PadToken = 0 | 1 | 2 | 3 | 4 | 5 | 6;

interface ContainerProps extends HTMLAttributes<HTMLElement> {
  /** Полиморфизм. Default: `div`. */
  as?: ElementType;
  /** Max-width preset. `full` = без ограничения. Default: `lg` (1024px). */
  size?: Size;
  /** Inline padding-токен (по обеим сторонам). Default: `4` (20px). */
  padX?: PadToken;
  /** Центрировать через margin-inline: auto. Default: true. */
  centered?: boolean;
}

const SIZE_TO_PX: Record<Size, string> = {
  sm: "640px",
  md: "768px",
  lg: "1024px",
  xl: "1240px",
  full: "100%",
};

/**
 * Container — max-width + inline padding wrapper. Не задаёт vertical rhythm.
 * Для vertical padding используй `Section` или Stack.
 */
export function Container({
  as: Component = "div",
  size = "lg",
  padX = 4,
  centered = true,
  className,
  style,
  children,
  ...rest
}: ContainerProps): ReactElement {
  return (
    <Component
      className={clsx(styles.container, centered && styles.centered, className)}
      style={{
        "--container-max": SIZE_TO_PX[size],
        "--container-pad-x": `var(--space-${padX})`,
        ...style,
      } as React.CSSProperties}
      {...rest}
    >
      {children}
    </Component>
  );
}
