/**
 * motion.ts — типизированный источник истины для длительностей и easings.
 *
 * SCSS-стороне соответствуют CSS-переменные `--dur-*` / `--ease-*` в
 * `app/styles/tokens.scss` (те же числовые значения).
 *
 * Использование:
 *   ```tsx
 *   import { motion, DURATIONS, EASINGS } from '@/shared/lib/motion';
 *
 *   <div style={{ transition: motion('fast', 'spring') }}>...</div>
 *   // → "transform 120ms cubic-bezier(0.34,1.56,0.64,1)"
 *
 *   <div style={{ transition: motion('base', 'spring', ['opacity', 'transform']) }}>
 *   ```
 *
 * Правило: не хардкодить cubic-bezier в компонентах — только через эти константы.
 * Если нужен новый easing/duration — сначала добавь сюда + в tokens.scss, потом используй.
 */

export const DURATIONS = {
  /** 80ms — мгновенная реакция (chip toggle, kbd flash) */
  inst: 80,
  /** 120ms — hover/focus indicators */
  fast: 120,
  /** 200ms — обычные transitions (default) */
  base: 200,
  /** 320ms — sheet slide, panel expand */
  slow: 320,
  /** 480ms — dialog enter, celebration */
  slower: 480,
} as const;

export type Duration = keyof typeof DURATIONS;

export const EASINGS = {
  /** cubic-bezier(0.16,1,0.3,1) — elegant ease-out, стандарт для UI */
  ease: 'cubic-bezier(0.16, 1, 0.3, 1)',
  /** cubic-bezier(0.4,0,0.2,1) — material in-out */
  io: 'cubic-bezier(0.4, 0, 0.2, 1)',
  /** cubic-bezier(0.68,-0.55,0.265,1.55) — back-in-out с overshoot в обе стороны */
  back: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  /** cubic-bezier(0.34,1.56,0.64,1) — spring-out (overshoot at end), мягкий баунс */
  spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  /** cubic-bezier(0.87,0,0.13,1) — упругий easeInOut (для sheet/drawer) */
  bounce: 'cubic-bezier(0.87, 0, 0.13, 1)',
  /** linear — для progress-bar и loading loops */
  linear: 'linear',
} as const;

export type Easing = keyof typeof EASINGS;

/**
 * Инвертирует easing для hover-out если хочется асимметрии.
 * По умолчанию transition уже двусторонний, но иногда полезно явно.
 */
export const REVERSE_EASINGS: Record<Easing, Easing> = {
  ease: 'io',
  io: 'ease',
  back: 'back',
  spring: 'io',
  bounce: 'bounce',
  linear: 'linear',
};

/**
 * Собирает CSS transition string.
 *
 * @example motion('fast', 'ease')                    // "all 120ms cubic-bezier(...)"
 * @example motion('base', 'spring', 'transform')     // "transform 200ms cubic-bezier(...)"
 * @example motion('slow', 'bounce', ['opacity', 'transform'])
 *   // "opacity 320ms cubic-bezier(...), transform 320ms cubic-bezier(...)"
 */
export function motion(
  duration: Duration,
  easing: Easing = 'ease',
  properties: string | readonly string[] = 'all',
): string {
  const dur = DURATIONS[duration];
  const ez = EASINGS[easing];
  const props = Array.isArray(properties) ? properties : [properties];
  return props.map((p) => `${p} ${dur}ms ${ez}`).join(', ');
}

/**
 * CSS custom property names — совпадают с `tokens.scss`.
 * Используй когда нужно передать easing/duration другому CSS (через inline var()).
 */
export const CSS_VARS = {
  dur: {
    inst: '--dur-inst',
    fast: '--dur-fast',
    base: '--dur',
    slow: '--dur-slow',
    slower: '--dur-slower',
  },
  ease: {
    ease: '--ease',
    io: '--ease-io',
    back: '--ease-back',
    spring: '--ease-spring',
    bounce: '--ease-bounce',
    linear: '--ease-linear',
  },
} as const;
