"use client"

import { type ComponentPropsWithoutRef } from "react"
import styles from "./Switch.module.scss"
import clsx from "clsx"

export interface SwitchProps extends Omit<ComponentPropsWithoutRef<"button">, "onChange"> {
  checked?: boolean
  onChange?: (checked: boolean) => void
  label?: string
}

export function Switch({ checked = false, onChange, label, className, disabled, ...rest }: SwitchProps) {
  const toggle = () => {
    if (!disabled) onChange?.(!checked)
  }

  const track = (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={!label ? undefined : label}
      className={clsx(styles.track, className)}
      onClick={toggle}
      disabled={disabled}
      {...rest}
    >
      <span className={styles.thumb} />
    </button>
  )

  if (!label) return track

  return (
    <label className={styles.wrapper}>
      {track}
      {label}
    </label>
  )
}
