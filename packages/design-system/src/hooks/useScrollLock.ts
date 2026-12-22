/**
 * useScrollLock — блокирует scroll body пока `active=true`.
 * Используется в Dialog, Sheet, mobile menu overlay.
 *
 * Сохраняет предыдущий `overflow` — восстанавливает on cleanup,
 * чтобы вложенные Dialog'и (Dialog внутри Sheet'а) правильно
 * работали в stack'e — inner Dialog cleanup вернёт `hidden`,
 * outer Sheet cleanup вернёт исходный ''.
 *
 * Опционально: интеграция с Lenis-stopped state (через CSS-класс
 * `lenis-stopped` — см. styles/lenis.scss).
 */

import { useEffect } from 'react';

export function useScrollLock(active: boolean, options: { lenisAware?: boolean } = {}): void {
  const { lenisAware = true } = options;

  useEffect(() => {
    if (!active) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (lenisAware) document.documentElement.classList.add('lenis-stopped');

    return () => {
      document.body.style.overflow = prevOverflow;
      if (lenisAware) document.documentElement.classList.remove('lenis-stopped');
    };
  }, [active, lenisAware]);
}
