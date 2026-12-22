"use client"

import { useState, type ReactNode, type ComponentPropsWithoutRef } from "react"
import styles from "./Tabs.module.scss"
import clsx from "clsx"

export interface TabItem {
  value: string
  label: ReactNode
  content: ReactNode
}

export interface TabsProps extends Omit<ComponentPropsWithoutRef<"div">, "children" | "onChange"> {
  items: TabItem[]
  defaultValue?: string
  value?: string
  onChange?: (value: string) => void
}

export function Tabs({ items, defaultValue, value: controlled, onChange, className, ...rest }: TabsProps) {
  const [internal, setInternal] = useState(defaultValue || items[0]?.value || "")
  const active = controlled ?? internal

  const select = (v: string) => {
    if (controlled === undefined) setInternal(v)
    onChange?.(v)
  }

  return (
    <div className={className} {...rest}>
      <div className={styles.list} role="tablist">
        {items.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            className={styles.trigger}
            data-active={active === tab.value || undefined}
            aria-selected={active === tab.value}
            onClick={() => select(tab.value)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {items.map((tab) =>
        active === tab.value ? (
          <div key={tab.value} className={styles.panel} role="tabpanel">
            {tab.content}
          </div>
        ) : null,
      )}
    </div>
  )
}
