"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { PageStrips, type StripsPhase } from "@/shared/ui/PageStrips";

// closing: все полосы заполнили экран → open: белый экран → opening: полосы уходят
// 12 полос × 22ms задержка + 300ms анимация = 542ms; берём 560ms с запасом
const CLOSE_MS = 560;
const OPEN_MS  = 560;

export function PageCurtain() {
  const router   = useRouter();
  const pathname = usePathname();

  const [phase, setPhase] = useState<StripsPhase>("idle");
  const prevPathname = useRef(pathname);
  const navPending   = useRef(false);
  const timerRef     = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!navPending.current) return;
    if (prevPathname.current === pathname) return;
    prevPathname.current = pathname;
    navPending.current = false;

    setPhase("opening");
    timerRef.current = setTimeout(() => setPhase("idle"), OPEN_MS);
  }, [pathname]);

  const navigate = useCallback((href: string) => {
    if (navPending.current) return;
    navPending.current = true;
    if (timerRef.current) clearTimeout(timerRef.current);

    setPhase("closing");
    timerRef.current = setTimeout(() => {
      setPhase("open");
      router.push(href);
    }, CLOSE_MS);
  }, [router]);

  useEffect(() => {
    const handle = (e: MouseEvent) => {
      const anchor = (e.target as Element).closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href) return;
      if (
        href.startsWith("http")   ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:")    ||
        href.startsWith("#")       ||
        anchor.target === "_blank" ||
        anchor.hasAttribute("download")
      ) return;

      e.preventDefault();
      navigate(href);
    };

    document.addEventListener("click", handle, true);
    return () => document.removeEventListener("click", handle, true);
  }, [navigate]);

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  return <PageStrips phase={phase} />;
}
