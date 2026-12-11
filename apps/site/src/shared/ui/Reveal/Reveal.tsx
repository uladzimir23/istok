"use client";

import { useRef, useState } from "react";
import { useIntersectionObserver } from "@/shared/lib/useIntersectionObserver";
import styles from "./Reveal.module.scss";

interface Props {
  children: React.ReactNode;
  /** Задержка анимации в ms (для каскадов). */
  delay?: number;
  /** Тип перехода. */
  as?: "fade-up" | "fade" | "slide-right";
  /** Чтобы не повторять при возврате в viewport. */
  once?: boolean;
  className?: string;
}

export function Reveal({
  children,
  delay = 0,
  as = "fade-up",
  once = true,
  className,
}: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useIntersectionObserver(ref, (isIntersecting) => {
    if (isIntersecting) setVisible(true);
    else if (!once) setVisible(false);
  }, { once });

  return (
    <div
      ref={ref}
      className={`${styles.wrap} ${styles[as]} ${visible ? styles.in : ""} ${className ?? ""}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}
