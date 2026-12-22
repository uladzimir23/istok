/**
 * useFocusRestore — сохраняет `document.activeElement` перед активацией
 * (open Dialog / Sheet), восстанавливает focus на cleanup.
 *
 * Ключевой accessibility-паттерн: юзер открыл диалог кнопкой → закрыл
 * Escape'ом → фокус должен вернуться на исходную кнопку, а не улететь
 * на body.
 *
 * Отдельно от useFocusTrap: trap — про Tab-cycling внутри контейнера,
 * restore — про up-front save/restore. Обычно используются вместе, но
 * могут независимо (простой Popover: restore да, trap нет).
 */

import { useEffect, useRef } from 'react';

export function useFocusRestore(active: boolean): void {
  const prevFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!active) return;
    prevFocus.current = document.activeElement as HTMLElement | null;
    return () => {
      prevFocus.current?.focus?.();
    };
  }, [active]);
}
