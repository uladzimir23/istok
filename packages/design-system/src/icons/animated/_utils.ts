/**
 * cn helper — simple classname merger для animated icons (shadcn-style).
 * Используется animateicons-generated components. Без clsx/tailwind-merge
 * — просто фильтруем truthy strings.
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
