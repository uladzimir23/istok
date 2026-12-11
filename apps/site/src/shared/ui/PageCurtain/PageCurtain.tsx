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
    // Та же страница — пропускаем анимацию, иначе залипнет на "open"
    // Нормализуем trailing slash: "/about/" === "/about"
    const norm = (p: string) => p.split("?")[0].split("#")[0].replace(/\/$/, "") || "/";
    if (norm(href) === norm(pathname)) return;

    navPending.current = true;
    if (timerRef.current) clearTimeout(timerRef.current);

    // "ready" монтирует strips в scaleY(0); после rAF CSS transition запускается
    setPhase("ready");
    requestAnimationFrame(() => {
      setPhase("closing");
      timerRef.current = setTimeout(() => {
        setPhase("open");
        router.push(href);
      }, CLOSE_MS);
    });
  }, [router, pathname]);

  useEffect(() => {
    const handle = (e: MouseEvent) => {
      // Кнопка внутри ссылки (слайдер, accordion и т.п.) — не перехватываем
      if ((e.target as Element).closest("button, [role='button'], input, select")) return;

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
