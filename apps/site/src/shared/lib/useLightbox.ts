"use client";

import { useEffect, useRef, type RefObject } from "react";

export function useLightbox(
  open: boolean,
  returnRef: RefObject<HTMLButtonElement | null>,
): RefObject<HTMLButtonElement | null> {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    return () => { returnRef.current?.focus(); };
  }, [open, returnRef]);

  return closeRef;
}
