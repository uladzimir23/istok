"use client";
import type { ReactNode } from "react";
import styles from "./AuroraBackground.module.scss";

interface Props {
  variant?: "light" | "dark";
  showRadialGradient?: boolean;
  children?: ReactNode;
  className?: string;
}

export function AuroraBackground({
  variant = "light",
  showRadialGradient = true,
  children,
  className,
}: Props) {
  return (
    <div className={[styles.root, styles[variant], className].filter(Boolean).join(" ")}>
      <div className={styles.inset}>
        <div className={[styles.aurora, showRadialGradient ? styles.radialMask : ""].filter(Boolean).join(" ")} />
      </div>
      {children}
    </div>
  );
}
