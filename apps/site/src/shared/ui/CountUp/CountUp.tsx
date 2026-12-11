"use client";

import { useRef, useState } from "react";
import { useIntersectionObserver } from "@/shared/lib/useIntersectionObserver";

interface Props {
  /** Конечное число. */
  to: number;
  /** Длительность ms. */
  duration?: number;
  /** Префикс/суффикс к значению (символы или строки типа «лет», «+»). */
  prefix?: string;
  suffix?: string;
  /** Использовать ли локализованное число (1 200 вместо 1200). */
  format?: boolean;
}

export function CountUp({ to, duration = 1200, prefix = "", suffix = "", format = true }: Props) {
  // Initial 0 на сервере И клиенте — hydration-safe (раньше ленивый init по
  // typeof IntersectionObserver расходился server/client).
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLSpanElement | null>(null);
  const startedRef = useRef(false);

  useIntersectionObserver(ref, (isIntersecting) => {
    if (!isIntersecting || startedRef.current) return;
    startedRef.current = true;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      setValue(Math.round(eased * to));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, { once: true, threshold: 0.5, rootMargin: "0px" });

  const display = format ? new Intl.NumberFormat("ru-RU").format(value) : String(value);
  return (
    <span ref={ref}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}
