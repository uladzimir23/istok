/**
 * useLenis — React hook для smooth-scroll через Lenis.
 *
 * Использование:
 * ```tsx
 * function App() {
 *   const lenisRef = useLenis();
 *   // lenisRef.current?.scrollTo('#section-2');
 * }
 * ```
 *
 * SSR-safe: hook возвращает `{ current: null }` при первом рендере до useEffect.
 * Учитывает `prefers-reduced-motion`, cleanup'ит на unmount.
 * Auto-hijack anchor-клики и focus-scroll (см. utils/lenis.ts).
 */

import { useEffect, useRef } from 'react';
import type Lenis from 'lenis';
import { initLenis, measureScrollbarWidth, type LenisOptions } from '../utils/lenis.ts';

export interface UseLenisResult {
  current: Lenis | null;
}

export function useLenis(options: LenisOptions = {}): UseLenisResult {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (options.disabled) return;

    measureScrollbarWidth();
    const lenis = initLenis(options);
    if (!lenis) return;

    lenisRef.current = lenis;

    return () => {
      lenis.destroy();
      lenisRef.current = null;
      document.documentElement.classList.remove('lenis-active');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.disabled]);

  return lenisRef;
}

/**
 * Управление Lenis-инстансом снаружи (например, disable smooth-scroll
 * когда открыт Dialog / Sheet). Отдельный hook так как большинство
 * consumer'ов не нужно stop/start API.
 *
 * ВАЖНО: этот hook НЕ создаёт Lenis-инстанс — только управляет существующим.
 * Consumer должен вызвать useLenis() в родителе выше.
 */
export function useLenisControl(lenisRef: UseLenisResult, active: boolean): void {
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;

    if (active) {
      lenis.stop();
      document.documentElement.classList.add('lenis-stopped');
    } else {
      lenis.start();
      document.documentElement.classList.remove('lenis-stopped');
    }

    return () => {
      lenis.start();
      document.documentElement.classList.remove('lenis-stopped');
    };
  }, [lenisRef, active]);
}
