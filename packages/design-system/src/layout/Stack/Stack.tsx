import type { HTMLAttributes, ElementType, ReactElement } from "react";
import clsx from "clsx";
import styles from "./Stack.module.scss";

type GapToken = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
type Direction = "vertical" | "horizontal";
type Align = "start" | "center" | "end" | "stretch" | "baseline";
type Justify = "start" | "center" | "end" | "between" | "around";

interface StackProps extends HTMLAttributes<HTMLElement> {
  /** Полиморфизм: `as="section"` или `as="ul"`. Default: `div`. */
  as?: ElementType;
  /** Направление flex-flow. Default: `vertical`. */
  direction?: Direction;
  /** Gap-токен из --space-N. Default: `3` (12px). */
  gap?: GapToken;
  /** align-items. */
  align?: Align;
  /** justify-content. */
  justify?: Justify;
  /** Позволить wrap (только для `horizontal`). */
  wrap?: boolean;
}

/**
 * Stack — v/h flex с gap-токеном.
 *
 * Для "прижать footer к концу" используй `justify="between"` или отдельный
 * `<div style={{ marginTop: 'auto' }}>` на нужном child (CSS `:nth-child()`
 * не поддерживает var(), поэтому dynamic splitAt через CSS невозможен).
 */
export function Stack({
  as: Component = "div",
  direction = "vertical",
  gap = 3,
  align,
  justify,
  wrap = false,
  className,
  style,
  children,
  ...rest
}: StackProps): ReactElement {
  return (
    <Component
      className={clsx(
        styles.stack,
        styles[direction],
        wrap && styles.wrap,
        align && styles[`align-${align}`],
        justify && styles[`justify-${justify}`],
        className,
      )}
      style={{
        "--stack-gap": `var(--space-${gap})`,
        ...style,
      } as React.CSSProperties}
      {...rest}
    >
      {children}
    </Component>
  );
}
