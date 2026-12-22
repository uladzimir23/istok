/**
 * useEscapeKey — trigger callback при нажатии Escape.
 * Активируется только когда `enabled=true` (обычно = open state).
 *
 * Handler wrap'ится в latest-ref, чтобы changing callback identity
 * не пересоздавал listener каждый рендер (важно для Dialog'ов, где
 * onClose часто — inline arrow).
 */

import { useEffect, useRef } from 'react';

export function useEscapeKey(enabled: boolean, handler: () => void): void {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handlerRef.current();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [enabled]);
}
