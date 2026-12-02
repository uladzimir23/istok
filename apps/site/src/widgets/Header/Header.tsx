"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Logo } from "@/shared/ui/Logo";
import { ArrowIcon } from "@/shared/ui/ArrowIcon";
import { MainMenu } from "@/widgets/MainMenu";
import type { ChairMenuRow } from "@/widgets/MainMenu/MenuPreview";
import { SocialLink } from "@/widgets/MainMenu/SocialLink";
import { SubHeader } from "./SubHeader";
import styles from "./Header.module.scss";

interface Props {
  chairRows?: ChairMenuRow[];
}

// Главные разделы в bar-навигации (≥lg). Остальное в бургере.
const NAV = [
  { href: "/", label: "Главная" },
  { href: "/kresla/", label: "Кресла" },
  { href: "/korpusnaya/", label: "Корпусная" },
  { href: "/spalnya/", label: "Спальня" },
  { href: "/proekty/", label: "Проекты" },
  { href: "/about/", label: "О фабрике" },
  { href: "/contacts/", label: "Контакты" },
];

export function Header({ chairRows }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [activeNav, setActiveNav] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = usePathname();
  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Publish the real header height as --landing-header-h so sticky
  // sub-bars/overlays can pin flush under it.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const apply = () =>
      document.documentElement.style.setProperty("--landing-header-h", `${el.offsetHeight}px`);
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const cancelClose = useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    cancelClose();
    closeTimer.current = setTimeout(() => setActiveNav(null), 200);
  }, [cancelClose]);

  const handleNavEnter = useCallback((href: string) => {
    cancelClose();
    setActiveNav(href);
  }, [cancelClose]);

  const framed = scrolled || !isHome;

  return (
    <header ref={headerRef} className={`${styles.header} ${framed ? styles.scrolled : ""}`}>
      <div className={styles.bar}>
        <div className={styles.brand}>
          <Logo size="md" />
        </div>

        {/* Каталог-pill — основной CTA после лого. Бренд-dot слева, метка,
            corner-arrow справа. Hover = заливка accent'ом слева-направо. */}
        <Link href="/katalog/" className={styles.catalogBtn} aria-label="Каталог продукции">
          <span className={styles.catalogDot} aria-hidden="true" />
          <span>Каталог</span>
          <ArrowIcon
            variant="corner"
            direction="right"
            size="0.75em"
            className={styles.catalogArrow}
          />
        </Link>

        <nav className={styles.nav} aria-label="Разделы" onMouseLeave={scheduleClose}>
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={styles.link}
              onMouseEnter={() => handleNavEnter(item.href)}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className={styles.actions}>
          <a href="tel:+375295873440" className={styles.phone}>
            +375&nbsp;29&nbsp;587&nbsp;34&nbsp;40
          </a>
          <div className={styles.socials}>
            <SocialLink platform="telegram" />
            <SocialLink platform="viber" />
          </div>
          <Link href="/contacts/" className={styles.cta}>
            Связаться
          </Link>
          <MainMenu chairRows={chairRows} />
        </div>
      </div>

      {activeNav && (
        <SubHeader
          section={activeNav}
          chairRows={chairRows}
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
        />
      )}

      {/* Overlay вынесен за header через portal — иначе position:fixed
          внутри header с backdrop-filter меняет containing block на header,
          и inset:0 накрывает только bar, а не всю страницу. */}
      {activeNav && typeof document !== "undefined" &&
        createPortal(
          <div className={styles.megaOverlay} aria-hidden="true" />,
          document.body,
        )}
    </header>
  );
}

export { Header as default };
