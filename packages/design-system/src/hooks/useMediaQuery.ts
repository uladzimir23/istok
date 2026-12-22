import { useSyncExternalStore } from 'react';

/**
 * useMediaQuery — реагирует на изменение media query.
 * SSR-safe: до hydration возвращает fallback (default false).
 *
 * ```ts
 * const isMobile = useMediaQuery('(max-width: 767px)');
 * const isDark = useMediaQuery('(prefers-color-scheme: dark)');
 * ```
 */
export function useMediaQuery(query: string, fallback = false): boolean {
  return useSyncExternalStore(
    (notify: () => void) => {
      if (typeof window === 'undefined') return () => {};
      const mql = window.matchMedia(query);
      // legacy Safari: addEventListener был добавлен в 14+
      if (mql.addEventListener) mql.addEventListener('change', notify);
      else mql.addListener(notify);
      return () => {
        if (mql.removeEventListener) mql.removeEventListener('change', notify);
        else mql.removeListener(notify);
      };
    },
    () => {
      if (typeof window === 'undefined') return fallback;
      return window.matchMedia(query).matches;
    },
    () => fallback,
  );
}
