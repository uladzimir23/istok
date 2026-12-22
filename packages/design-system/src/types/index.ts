/**
 * Shared design-system types — union'ы, повторяющиеся в 5+ компонентах.
 *
 * Импорт: `import type { Size, Tone } from '@istok/design-system'`.
 * (Barrel re-export'ит из root; hard path — `.../types` — тоже валиден.)
 *
 * Правило: сюда попадает тип, если он **буквально одинаковый** в >=3
 * компонентах. Component-specific unions (например `Dialog['size']` с
 * `xl` в отличие от `Button['size']` без `xl`) — remain co-located.
 */

/** Standard size scale — Button, Input, Badge, Avatar, Spinner. */
export type Size = 'sm' | 'md' | 'lg';

/** Extended size (adds `xl`) — Dialog, Sheet. */
export type SizeXL = Size | 'xl';

/** Semantic status/tone — Badge, Callout, Toast, ConfirmDialog, StatusDot. */
export type Tone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';

/** Application-wide compactness — задаётся через `data-density` на html. */
export type Density = 'soft' | 'subtle' | 'cozy';

/** Button/link variant. */
export type Variant = 'primary' | 'secondary' | 'ghost' | 'outline';

/** Async operation state — форм, кнопок, sagа-подобных hooks. */
export type Status = 'idle' | 'loading' | 'success' | 'error';

/** Positional alignment — Popover, Dropdown, Tooltip. */
export type Align = 'start' | 'center' | 'end';

/** Side placement — Popover, Sheet, Tooltip, Dropdown. */
export type Side = 'top' | 'right' | 'bottom' | 'left';

/** Interactive item orientation. */
export type Orientation = 'horizontal' | 'vertical';
