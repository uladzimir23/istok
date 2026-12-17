"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/shared/ui/Logo";
import { ArrowIcon } from "@/shared/ui/ArrowIcon";
import { MainMenu } from "@/widgets/MainMenu";
import type { ChairMenuRow } from "@/widgets/MainMenu/MenuPreview";
import type { MenuVariant } from "@/widgets/MainMenu/MainMenu";
import { SocialLink } from "@/widgets/MainMenu/SocialLink";
import { MSG } from "@/shared/lib/messages";
import styles from "./Header.module.scss";

interface Props {
  chairRows?: ChairMenuRow[];
  menuVariant?: MenuVariant;
}

// Главные разделы в bar-навигации (≥lg). Остальное в бургере.
const NAV = [
  { href: "/", label: "Главная" },
  { href: "/kresla/", label: "Кресла" },
  { href: "/korpusnaya/", label: "Корпусная" },
  { href: "/spalnya/", label: "Спальня" },
  { href: "/proekty/", label: "Проекты" },
  { href: "/goszakaz/", label: "Госзаказ" },
  { href: "/about/", label: "О фабрике" },
  { href: "/dostavka/", label: "Доставка" },
  { href: "/contacts/", label: "Контакты" },
];

export function Header({ chairRows, menuVariant }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const [showNavLeft, setShowNavLeft] = useState(false);
  const [showNavRight, setShowNavRight] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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

  useEffect(() => {
    const el = navRef.current;
    if (!el) return;
    const update = () => {
      setShowNavLeft(el.scrollLeft > 4);
      setShowNavRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    if (el.parentElement) ro.observe(el.parentElement);
    return () => { el.removeEventListener("scroll", update); ro.disconnect(); };
  }, []);

  const scrollNav = (dir: "left" | "right") =>
    navRef.current?.scrollBy({ left: dir === "right" ? 120 : -120, behavior: "smooth" });

  const isCurrent = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const framed = scrolled || !isHome;

  return (
    <header ref={headerRef} className={`${styles.header} ${framed ? styles.scrolled : ""}`}>
      <div className={styles.bar}>
        <div className={styles.brand}>
          <Logo size="md" />
        </div>

        {/* Desktop: каталог после лого, перед навигацией */}
        <Link href="/katalog/" className={`${styles.catalogBtn} ${styles.catalogBtnDesktop}`} aria-label={MSG.ARIA_CATALOG_NAV}>
          <span className={styles.catalogDot} aria-hidden="true" />
          <span>Каталог</span>
          <ArrowIcon variant="corner" direction="right" size="0.75em" className={styles.catalogArrow} />
        </Link>

        <div className={styles.navWrap}>
          {showNavLeft && (
            <button
              className={`${styles.navArrow} ${styles.navArrowLeft}`}
              onClick={() => scrollNav("left")}
              tabIndex={-1}
              aria-hidden="true"
            >
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          )}
          <nav
            ref={navRef}
            aria-label="Разделы"
            className={[
              styles.nav,
              showNavLeft ? styles.navFadeLeft : "",
              showNavRight ? styles.navFadeRight : "",
            ].join(" ")}
          >
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.link}${isCurrent(item.href) ? ` ${styles.linkActive}` : ""}`}
                aria-current={isCurrent(item.href) ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          {showNavRight && (
            <button
              className={`${styles.navArrow} ${styles.navArrowRight}`}
              onClick={() => scrollNav("right")}
              tabIndex={-1}
              aria-hidden="true"
            >
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          )}
        </div>

        <div className={styles.actions}>
          <a href="tel:+375295873440" className={styles.phone}>
            +375&nbsp;29&nbsp;587&nbsp;34&nbsp;40
          </a>
          <div className={styles.socials}>
            <SocialLink platform="instagram" />
            <SocialLink platform="telegram" />
            <SocialLink platform="viber" />
          </div>
          <Link href="/contacts/" className={styles.cta}>
            {MSG.CTA_CONNECT}
          </Link>
          {/* Mobile: каталог в actions, перед бургером */}
          <Link href="/katalog/" className={`${styles.catalogBtn} ${styles.catalogBtnMobile}`} aria-label={MSG.ARIA_CATALOG_NAV}>
            <span className={styles.catalogDot} aria-hidden="true" />
            <span>Каталог</span>
            <ArrowIcon variant="corner" direction="right" size="0.75em" className={styles.catalogArrow} />
          </Link>
          <MainMenu chairRows={chairRows} menuVariant={menuVariant} />
        </div>
      </div>

    </header>
  );
}

export { Header as default };
