"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { PageStrips, type StripsPhase } from "@/shared/ui/PageStrips";

// Полосы закрываются → hold → полосы открываются → done
// 12 полос × 22ms задержка + 300ms анимация = 542ms; берём 560ms с запасом
const CLOSE_MS = 560;
const HOLD_MS  = 80;
const OPEN_MS  = 560;

export function Preloader() {
  const [phase, setPhase] = useState<StripsPhase>("closing");
  const [done, setDone]   = useState(false);

  useLayoutEffect(() => {
    document.documentElement.dataset.preloading = "";
  }, []);

  useEffect(() => {
    const reduced =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    if (reduced) {
      delete document.documentElement.dataset.preloading;
      setDone(true);
      return;
    }

    const t1 = setTimeout(() => setPhase("open"),    CLOSE_MS);
    const t2 = setTimeout(() => setPhase("opening"), CLOSE_MS + HOLD_MS);
    const t3 = setTimeout(() => {
      delete document.documentElement.dataset.preloading;
      setDone(true);
    }, CLOSE_MS + HOLD_MS + OPEN_MS);

    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  if (done) return null;

  return <PageStrips phase={phase} />;
}

export { Preloader as default };
