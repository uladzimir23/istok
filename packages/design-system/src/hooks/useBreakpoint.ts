import { useMediaQuery } from './useMediaQuery.ts';

/**
 * Каноничные breakpoints. Значения дублируются с tokens.scss и
 * _breakpoints.scss (SCSS mixins) — все три должны совпадать.
 */
export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  xxl: 1536,
} as const;

export type BreakpointName = 'mobile' | 'tablet' | 'desktop' | 'wide' | 'ultra';

/**
 * useBreakpoint — текущий named breakpoint. Один из:
 * - `mobile`  (<768px)
 * - `tablet`  (768..1023)
 * - `desktop` (1024..1279)
 * - `wide`    (1280..1535)
 * - `ultra`   (>=1536)
 *
 * SSR: до hydration возвращает `desktop` (безопасный дефолт для лендинга/SEO).
 */
export function useBreakpoint(): BreakpointName {
  const isMobile = useMediaQuery(`(max-width: ${BREAKPOINTS.md - 1}px)`);
  const isTablet = useMediaQuery(
    `(min-width: ${BREAKPOINTS.md}px) and (max-width: ${BREAKPOINTS.lg - 1}px)`,
  );
  const isDesktop = useMediaQuery(
    `(min-width: ${BREAKPOINTS.lg}px) and (max-width: ${BREAKPOINTS.xl - 1}px)`,
  );
  const isWide = useMediaQuery(
    `(min-width: ${BREAKPOINTS.xl}px) and (max-width: ${BREAKPOINTS.xxl - 1}px)`,
  );
  const isUltra = useMediaQuery(`(min-width: ${BREAKPOINTS.xxl}px)`);

  if (isMobile) return 'mobile';
  if (isTablet) return 'tablet';
  if (isDesktop) return 'desktop';
  if (isWide) return 'wide';
  if (isUltra) return 'ultra';
  return 'desktop'; // SSR fallback
}

/**
 * Shortcuts для частых кейсов.
 */
export function useIsMobile(): boolean {
  return useMediaQuery(`(max-width: ${BREAKPOINTS.md - 1}px)`);
}

export function useIsTablet(): boolean {
  return useMediaQuery(
    `(min-width: ${BREAKPOINTS.md}px) and (max-width: ${BREAKPOINTS.lg - 1}px)`,
  );
}

export function useIsDesktop(): boolean {
  return useMediaQuery(`(min-width: ${BREAKPOINTS.lg}px)`);
}

/** true когда device не имеет hover (touch phones/tablets) */
export function useIsTouch(): boolean {
  return useMediaQuery('(hover: none) and (pointer: coarse)');
}
