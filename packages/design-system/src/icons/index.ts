/**
 * DS icons — barrel export.
 *
 * Стиль: 24×24, outline (fill=none), stroke=currentColor, strokeWidth=1.7.
 * Совместимость с brand-lab canonical.
 *
 * Использование:
 *   import { IconPlus, IconTrash } from '@istok/design-system';
 *   <IconPlus />
 *   <IconTrash size={16} />
 *
 * Custom icon:
 *   import { Icon } from '@istok/design-system';
 *   <Icon><path d="..." /></Icon>
 */
export { Icon, type IconProps } from './Icon.tsx';
export * from './library.tsx';
export * from './hugeicons.tsx';
export * from './animated/index.ts';
