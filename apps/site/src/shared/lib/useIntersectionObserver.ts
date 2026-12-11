"use client";

import { useEffect, type RefObject } from "react";

interface Options extends IntersectionObserverInit {
  once?: boolean;
}

export function useIntersectionObserver<T extends Element>(
  ref: RefObject<T | null>,
  callback: (isIntersecting: boolean) => void,
  options: Options = {},
): void {
  const { once = false, threshold = 0.12, rootMargin = "0px 0px -8% 0px", ...rest } = options;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      const id = requestAnimationFrame(() => callback(true));
      return () => cancelAnimationFrame(id);
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          callback(e.isIntersecting);
          if (e.isIntersecting && once) io.unobserve(e.target);
        }
      },
      { threshold, rootMargin, ...rest },
    );
    io.observe(el);
    return () => io.disconnect();
  // callback меняется каждый рендер, но нам важны только options
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [once, threshold, rootMargin]);
}
