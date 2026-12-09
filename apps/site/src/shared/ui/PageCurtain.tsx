"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Wordmark } from "./Logo";
import styles from "./PageCurtain.module.scss";

type Phase = "idle" | "closing" | "open" | "opening";

const CLOSE_MS = 360;
const OPEN_MS  = 460;

export function PageCurtain() {
  const router   = useRouter();
  const pathname = usePathname();

  const [phase, setPhase] = useState<Phase>("idle");
  const prevPathname  = useRef(pathname);
  const navPending    = useRef(false);
  const timerRef      = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Pathname changed → new page is rendered, start revealing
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

  // Intercept all internal <a> clicks
  useEffect(() => {
    const handle = (e: MouseEvent) => {
      const anchor = (e.target as Element).closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href) return;
      if (
        href.startsWith("http")  ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:")   ||
        href.startsWith("#")      ||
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

  return (
    <div
      className={`${styles.curtain} ${phase !== "idle" ? styles[phase] : ""}`}
      aria-hidden="true"
    >
      <div className={styles.brand}>
        <Wordmark className={styles.wordmark} />
        <span className={styles.tagline}>мебельная фабрика</span>
      </div>
    </div>
  );
}
