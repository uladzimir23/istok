/**
 * useOutsideClick — trigger callback when click lands outside ref'а
 * (или всех переданных ref'ов). Активируется по `mousedown` — быстрее
 * чем `click` (не ждёт mouseup) + не срабатывает после `dragend`.
 *
 * Multiple refs — типичный случай для Dropdown, где trigger и portal-menu
 * живут в разных subtree (menu через createPortal вылезает из wrapper'а).
 */

import { useEffect, type RefObject } from 'react';

export function useOutsideClick(
  ref: RefObject<HTMLElement | null> | RefObject<HTMLElement | null>[],
  handler: (event: MouseEvent) => void,
  enabled = true,
): void {
  useEffect(() => {
    if (!enabled) return;
    const refs = Array.isArray(ref) ? ref : [ref];

    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      const inside = refs.some((r) => r.current?.contains(target));
      if (!inside) handler(e);
    };

    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [ref, handler, enabled]);
}
