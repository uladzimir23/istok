import type { ComponentPropsWithoutRef } from "react"
import styles from "./Skeleton.module.scss"
import clsx from "clsx"

type Variant = "text" | "heading" | "circle" | "rect"

export interface SkeletonProps extends ComponentPropsWithoutRef<"div"> {
  variant?: Variant
  width?: string
  height?: string
}

export function Skeleton({ variant = "rect", width, height, className, style, ...rest }: SkeletonProps) {
  return (
    <div
      className={clsx(styles.skeleton, className)}
      data-variant={variant}
      aria-hidden="true"
      style={{ inlineSize: width, blockSize: height, ...style }}
      {...rest}
    />
  )
}
