import type { SVGProps, ReactNode } from 'react';

/**
 * Base Icon wrapper — все иконки в DS используют этот компонент как shell.
 *
 * Design constraints (matches brand-lab canonical):
 *  - viewBox="0 0 24 24" (стандарт Feather / Lucide)
 *  - fill="none" по default (outline style, не solid)
 *  - stroke="currentColor" — цвет наследуется от родителя, не hardcoded
 *  - strokeWidth={1.7} — консистентная плотность линий
 *  - aria-hidden="true" — иконки декоративные, для screen reader
 *
 * Использование:
 *   <Icon><path d="M12 5v14M5 12h14" /></Icon>
 *
 * Или через готовые именованные иконки:
 *   import { IconPlus } from '@istok/design-system';
 *   <IconPlus />
 */
/**
 * Semantic hover-animation names — используется как `data-anim` для CSS-триггера.
 * Стили — `@istok/design-system/icons.scss`, срабатывают на :hover иконки
 * ИЛИ на `.hoverIcon:hover` у любого родителя (Button/nav-item/card).
 */
export type IconAnim =
  | 'ring'          // Bell — колокольчик качается
  | 'spin'          // Refresh/Rotate — 360° поворот
  | 'lid'           // Trash — крышка приподнимается
  | 'pulse'         // Heart/Star/Play — scale в такт
  | 'slide-right'   // ChevronRight/ArrowRight — сдвиг вправо
  | 'slide-down'    // ChevronDown/ArrowDown — сдвиг вниз
  | 'slide-up'      // ArrowUp — сдвиг вверх
  | 'open'          // ExternalLink — стрелка выпрыгивает
  | 'bounce-down'   // Download — прыжок вниз
  | 'bounce-up'     // Upload — прыжок вверх
  | 'wobble'        // Generic — лёгкий wiggle
  | 'draw';         // Check/Save — line-draw эффект (stroke-dashoffset)

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  children: ReactNode;
  size?: number | string;
  /** Опциональная семантическая hover-анимация. */
  anim?: IconAnim;
}

export function Icon({
  children,
  size,
  width,
  height,
  strokeWidth = 1.7,
  anim,
  ...rest
}: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...(anim !== undefined ? { 'data-anim': anim } : {})}
      {...(size !== undefined ? { width: size, height: size } : {})}
      {...(width !== undefined ? { width } : {})}
      {...(height !== undefined ? { height } : {})}
      {...rest}
    >
      {children}
    </svg>
  );
}
