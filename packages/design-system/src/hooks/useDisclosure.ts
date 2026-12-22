/**
 * useDisclosure — open/close state с standard actions.
 *
 * Заменяет:
 * ```tsx
 * const [open, setOpen] = useState(false);
 * // + inline setOpen(true) / setOpen(false) / setOpen(v => !v) everywhere
 * ```
 *
 * На:
 * ```tsx
 * const dialog = useDisclosure();
 * <Button onClick={dialog.open}>Open</Button>
 * <Dialog open={dialog.isOpen} onClose={dialog.close} />
 * ```
 *
 * `setOpen` тоже возвращается — для случаев когда нужен precise-state
 * (например controlled prop с external state source).
 */

import { useCallback, useState } from 'react';

export interface UseDisclosureResult {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  setOpen: (value: boolean) => void;
}

export function useDisclosure(initial = false): UseDisclosureResult {
  const [isOpen, setOpen] = useState(initial);
  const open = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);
  const toggle = useCallback(() => setOpen((v) => !v), []);
  return { isOpen, open, close, toggle, setOpen };
}
