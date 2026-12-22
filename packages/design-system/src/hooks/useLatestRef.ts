/**
 * useLatestRef — держит ref на последнее значение (обычно callback), не
 * триггерит re-renders. Используется когда:
 *   - Callback часто меняется (inline arrow у parent'а)
 *   - Но useEffect должен зависеть только от business-state (`open`)
 *   - Иначе effect пересоздаёт listeners → cleanup дёргает focus/etc.
 *     на каждый рендер → jumpy behavior
 *
 * См. Dialog.tsx до рефакторинга — тот самый `onCloseRef` guard.
 */

import { useRef } from 'react';

export function useLatestRef<T>(value: T): { readonly current: T } {
  const ref = useRef(value);
  ref.current = value;
  return ref;
}
