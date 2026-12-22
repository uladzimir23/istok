import type { HTMLAttributes } from "react";
import styles from "./Divider.module.scss";
import clsx from "clsx";

type Orientation = "horizontal" | "vertical";
type Weight = "hairline" | "hairline-soft";

interface DividerProps extends HTMLAttributes<HTMLHRElement> {
  orientation?: Orientation;
  weight?: Weight;
  spacing?: "sm" | "md" | "lg";
}

export function Divider({
  orientation = "horizontal",
  weight = "hairline",
  spacing = "md",
  className,
  ...rest
}: DividerProps) {
  return (
    <hr
      role="separator"
      aria-orientation={orientation}
      className={clsx(
        styles.divider,
        styles[orientation],
        styles[`weight-${weight}`],
        styles[`spacing-${spacing}`],
        className,
      )}
      {...rest}
    />
  );
}
