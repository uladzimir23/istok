/**
 * Lenis smooth-scroll — vanilla factory + hooks helpers.
 *
 * React consumers → `useLenis()` из `hooks/useLenis.ts`.
 * Astro / vanilla consumers → `initLenis()` отсюда.
 *
 * Также включена коллекция bug-fix утилит, накопленных за проекты:
 *  - `installAnchorHijack(lenis)` — smooth-scroll на click по `<a href="#id">`
 *  - `installFocusScrollFix(lenis)` — фикс jumpy focus/tab на off-screen элементы
 *  - `getScrollbarWidth()` — стабильный padding-right при Lenis.stop()
 */

import Lenis from 'lenis';

export type LenisEasing = (t: number) => number;

export interface LenisOptions {
  /** Duration в секундах (default 1.15). */
  duration?: number;
  /** Custom easing. Default — expo-out. */
  easing?: LenisEasing;
  /** Wheel event handling (default true). */
  smoothWheel?: boolean;
  /** Touch/pointer scrolling — обычно оставляем нативным. */
  smoothTouch?: boolean;
  /** Force disable — для test env / reduced-motion consumer'а. */
  disabled?: boolean;
  /** Bail на prefers-reduced-motion (default true). */
  respectReducedMotion?: boolean;
  /** Автоматически hijack'ать anchor-клики (default true). */
  autoAnchorHijack?: boolean;
  /** Автоматически ставить focus-scroll fix (default true). */
  autoFocusScrollFix?: boolean;
}

const DEFAULT_EASING: LenisEasing = (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t));

/**
 * Инициализировать Lenis с sensible defaults + все bundled bug-fix'ы.
 * Возвращает null если reduced-motion или SSR.
 */
export function initLenis(options: LenisOptions = {}): Lenis | null {
  if (typeof window === 'undefined') return null;

  const respectReduced = options.respectReducedMotion ?? true;
  if (respectReduced && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return null;
  }

  if (options.disabled) return null;

  const lenis = new Lenis({
    duration: options.duration ?? 1.15,
    easing: options.easing ?? DEFAULT_EASING,
    smoothWheel: options.smoothWheel ?? true,
    ...(options.smoothTouch !== undefined && { smoothTouch: options.smoothTouch }),
  });

  const raf = (time: number) => {
    lenis.raf(time);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);

  document.documentElement.classList.add('lenis-active');

  if (options.autoAnchorHijack ?? true) installAnchorHijack(lenis);
  if (options.autoFocusScrollFix ?? true) installFocusScrollFix(lenis);

  return lenis;
}

/**
 * Anchor-hijack: `<a href="#target">` → smooth-scroll через Lenis
 * (иначе браузер сделает мгновенный jump в обход RAF-loop'а).
 */
export function installAnchorHijack(lenis: Lenis): () => void {
  const handler = (e: MouseEvent) => {
    const anchor = (e.target as HTMLElement)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (!href || href === '#') return;
    if (anchor.hasAttribute('data-lenis-prevent')) return;

    const target = document.querySelector(href);
    if (!target) return;

    e.preventDefault();
    lenis.scrollTo(target as HTMLElement, { offset: 0 });
  };

  document.addEventListener('click', handler);
  return () => document.removeEventListener('click', handler);
}

/**
 * Focus-scroll fix: когда клавиатура фокусит off-screen элемент
 * (Tab к элементу за viewport), браузер делает мгновенный
 * `scrollIntoView`, что конфликтует с Lenis RAF-loop'ом (jumpy).
 * Перехватываем focus и делаем через Lenis.scrollTo().
 */
export function installFocusScrollFix(lenis: Lenis): () => void {
  const handler = (e: FocusEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    if (target.closest?.('[data-lenis-prevent]')) return;

    const rect = target.getBoundingClientRect();
    const viewportH = window.innerHeight;
    // Fully visible — не трогаем
    if (rect.top >= 0 && rect.bottom <= viewportH) return;

    // Chrome/Safari уже сделали native scroll — сначала отменяем и делаем через Lenis
    requestAnimationFrame(() => {
      lenis.scrollTo(target, { offset: -80 });
    });
  };

  document.addEventListener('focusin', handler);
  return () => document.removeEventListener('focusin', handler);
}

/**
 * Ширина скроллбара — для стабилизации layout при Lenis.stop()
 * (обычно вызывается при открытии Dialog'а, чтобы контент не прыгал).
 * Устанавливает `--scrollbar-width` CSS var на html.
 */
export function measureScrollbarWidth(): number {
  if (typeof document === 'undefined') return 0;
  const width = window.innerWidth - document.documentElement.clientWidth;
  document.documentElement.style.setProperty('--scrollbar-width', `${width}px`);
  return width;
}

export { Lenis };
