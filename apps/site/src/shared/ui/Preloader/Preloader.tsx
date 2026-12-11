"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { PageStrips, type StripsPhase } from "@/shared/ui/PageStrips";

// Первая загрузка: сразу белый экран + лого → полосы уходят → готово
// Анимация заполнения (closing) — только у PageCurtain при переходах
const HOLD_MS = 320; // сколько виден белый экран с лого
const OPEN_MS = 560; // время ухода полос

export function Preloader() {
  const [phase, setPhase] = useState<StripsPhase>("open"); // сразу белый экран
  const [done, setDone]   = useState(false);

  useLayoutEffect(() => {
    document.documentElement.dataset.preloading = "";
  }, []);

  useEffect(() => {
    const reduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    if (reduced) {
      delete document.documentElement.dataset.preloading;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDone(true);
      return;
    }

    // rAF перед opening — гарантирует старт CSS transition после "open"
    const t1 = setTimeout(() => {
      requestAnimationFrame(() => setPhase("opening"));
    }, HOLD_MS);
    const t2 = setTimeout(() => {
      delete document.documentElement.dataset.preloading;
      setDone(true);
    }, HOLD_MS + OPEN_MS);

    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  if (done) return null;

  return <PageStrips phase={phase} />;
}

export { Preloader as default };
