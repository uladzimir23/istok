import type { ComponentPropsWithoutRef } from "react"
import styles from "./Spinner.module.scss"
import clsx from "clsx"

type Size = "xs" | "sm" | "md" | "lg" | "xl"

export interface SpinnerProps extends ComponentPropsWithoutRef<"div"> {
  size?: Size
  label?: string
}

export function Spinner({ size = "md", label = "Загрузка...", className, ...rest }: SpinnerProps) {
  return <div className={clsx(styles.spinner, className)} data-size={size} role="status" aria-label={label} {...rest} />
}
