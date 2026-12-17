"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { MenuPreview, type ChairMenuRow } from "./MenuPreview";
import { SocialLink } from "./SocialLink";
import { MSG } from "@/shared/lib/messages";
import { asset } from "@/shared/lib/assetPath";
import styles from "./MainMenu.module.scss";

// Маршруты главного меню — основные разделы каталога + проекты + статики.
const LINKS = [
  {
    href: "/",
    label: "Главная",
    desc: "Официальный сайт мебельной фабрики «Исток-мебель» — кресла, корпусная мебель, спальня. Производство с 2001 года.",
    image: "/images/categories/chairs.jpg",
  },
  {
    href: "/kresla/",
    label: "Кресла",
    desc: "Театральные и зрительские кресла. 6 моделей для домов культуры, концертных залов и ВУЗов. Поставки по госзаказу с 2001.",
    image: "/images/categories/chairs.jpg",
  },
  {
    href: "/korpusnaya/",
    label: "Корпусная",
    desc: "Корпусная мебель под индивидуальные размеры: комоды, столы, стеллажи, шкафы. Берёза и ЛДСП 18мм.",
    image: "/images/categories/korpusnaya-hero.webp",
  },
  {
    href: "/spalnya/",
    label: "Спальня",
    desc: "Мебель для спальни из МДФ: комоды, тумбы, тахты, шкафы с панельными фасадами.",
    image: "/images/categories/spalnya.jpg",
  },
  {
    href: "/proekty/",
    label: "Проекты",
    desc: "Портфолио поставок: театры, дома культуры, ВУЗы по всей Беларуси. Фото из залов.",
    image: "/images/pb/projects/dk-minsk-2024/01j517yfwbj7_krz0d0bk3n.jpg",
  },
  {
    href: "/goszakaz/",
    label: "Госзаказ",
    desc: "Работаем по государственным контрактам через ЭТП. ~⅓ залов Беларуси — наши заказчики: МВД, МЧС, суды, театры.",
    image: "/images/pb/projects/teatr-grodno-2022/06f7tdhjt3es_gvgivxrm2o.jpg",
  },
  {
    href: "/about/",
    label: "О фабрике",
    desc: "25 лет производства в Березино. Полный цикл от заготовки до отгрузки.",
    image: "/images/categories/cabinets.jpg",
  },
  {
    href: "/dostavka/",
    label: "Доставка",
    desc: "Условия доставки по Беларуси и СНГ. Самовывоз, ТК или собственный транспорт.",
    image: "/images/categories/korpusnaya-catalog.jpg",
  },
  {
    href: "/contacts/",
    label: "Контакты",
    desc: "Телефон, email, адрес производства. Менеджер свяжется в течение рабочего дня.",
    image: "/images/categories/spalnya.jpg",
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

const ArrowIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

export type MenuVariant = "preview" | "photo";

interface Props {
  chairRows?: ChairMenuRow[];
  menuVariant?: MenuVariant;
}

export function MainMenu({ chairRows, menuVariant = "preview" }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const pathname = usePathname();
  const burgerRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const isCurrent = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);
  const portalTarget = typeof window === "undefined" ? null : document.body;

  // Lock body scroll + close on Esc while the menu is open.
  useEffect(() => {
    if (!open) return;
    const scrollY = window.scrollY;
    const body = document.body;
    const html = document.documentElement;
    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";
    html.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      body.style.overflow = "";
      body.style.position = "";
      body.style.top = "";
      body.style.width = "";
      html.style.overflow = "";
      window.scrollTo(0, scrollY);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Focus trap: confine Tab/Shift+Tab to overlay; return focus to burger on close.
  useEffect(() => {
    if (!open) return;
    const el = overlayRef.current;
    if (!el) return;
    const focusable = el.querySelectorAll<HTMLElement>(
      'a, button, [tabindex]:not([tabindex="-1"])',
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const trap = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last?.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    document.addEventListener("keydown", trap);
    first?.focus();
    return () => {
      document.removeEventListener("keydown", trap);
      burgerRef.current?.focus();
    };
  }, [open]);

  const close = () => setOpen(false);

  // ── Burger → X, two-stage: the lines first converge to centre, then the
  // top/bottom rotate into the cross (middle fades out). ──
  const lineTop: Variants = {
    closed: { y: -4, rotate: 0, transition: { duration: 0.35, ease: EASE } },
    open: {
      y: [-4, 0, 0],
      rotate: [0, 0, 45],
      transition: { duration: 0.45, times: [0, 0.55, 1] },
    },
  };
  const lineMid: Variants = {
    closed: { opacity: 1, scaleX: 1, transition: { duration: 0.2, delay: 0.18 } },
    open: { opacity: 0, scaleX: 0.2, transition: { duration: 0.2 } },
  };
  const lineBot: Variants = {
    closed: { y: 4, rotate: 0, transition: { duration: 0.35, ease: EASE } },
    open: {
      y: [4, 0, 0],
      rotate: [0, 0, -45],
      transition: { duration: 0.45, times: [0, 0.55, 1] },
    },
  };

  // ── Overlay reveal: curtain slides up from bottom (matches PageCurtain
  // page-transition direction). Exit slides up and away. ──
  const CURTAIN = [0.76, 0, 0.24, 1] as const;
  const panel: Variants = {
    closed: reduce
      ? { opacity: 0 }
      : { y: "-100%" },
    open: reduce
      ? { opacity: 1, transition: { duration: 0.2 } }
      : { y: 0, transition: { duration: 0.42, ease: CURTAIN } },
    exit: reduce
      ? { opacity: 0, transition: { duration: 0.2 } }
      : { y: "-100%", transition: { duration: 0.42, ease: CURTAIN } },
  };
  const list: Variants = {
    closed: {},
    open: { transition: { staggerChildren: reduce ? 0 : 0.07, delayChildren: reduce ? 0 : 0.22 } },
  };
  const item: Variants = {
    closed: reduce ? { opacity: 0 } : { opacity: 0, y: 24 },
    open: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
  };

  const activeLink = LINKS[active];

  return (
    <>
      <button
        ref={burgerRef}
        type="button"
        className={styles.burger}
        aria-label={open ? MSG.ARIA_MENU_CLOSE : MSG.ARIA_MENU_OPEN}
        aria-expanded={open}
        onClick={() => {
          setOpen((v) => !v);
          setActive(0);
        }}
      >
        <span className={styles.burgerBox} aria-hidden="true">
          <motion.span
            className={styles.line}
            variants={lineTop}
            animate={open ? "open" : "closed"}
          />
          <motion.span
            className={styles.line}
            variants={lineMid}
            animate={open ? "open" : "closed"}
          />
          <motion.span
            className={styles.line}
            variants={lineBot}
            animate={open ? "open" : "closed"}
          />
        </span>
      </button>

      {portalTarget &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={overlayRef}
                className={styles.overlay}
                variants={panel}
                initial="closed"
                animate="open"
                exit="exit"
              >
                {/* Subheader — quick contacts, sits under the fixed header. */}
                <motion.div
                  className={styles.subheader}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: reduce ? 0 : 0.3, duration: 0.4, ease: EASE }}
                >
                  <a href="tel:+375295873440" className={styles.phone}>
                    +375&nbsp;29&nbsp;587&nbsp;34&nbsp;40
                  </a>
                  <div className={styles.socials}>
                    <SocialLink platform="telegram" />
                    <SocialLink platform="viber" />
                  </div>
                </motion.div>

                <div className={[styles.body, menuVariant === "photo" ? styles.bodyPhoto : ""].filter(Boolean).join(" ")}>
                  <motion.nav className={styles.nav} variants={list} aria-label="Меню">
                    {LINKS.map((l, i) => (
                      <motion.div key={l.href} variants={item}>
                        <Link
                          href={l.href}
                          className={[
                            i === active ? styles.navLinkActive : styles.navLink,
                            isCurrent(l.href) ? styles.navLinkCurrent : "",
                          ].join(" ").trim()}
                          aria-current={isCurrent(l.href) ? "page" : undefined}
                          onClick={close}
                          onMouseEnter={() => setActive(i)}
                          onFocus={() => setActive(i)}
                        >
                          <span className={styles.navStripe} aria-hidden="true" />
                          <span className={styles.navIndex}>{String(i + 1).padStart(2, "0")}</span>
                          <span className={styles.navLabel}>{l.label}</span>
                          <span className={styles.navArrow} aria-hidden="true">
                            <ArrowIcon />
                          </span>
                        </Link>
                      </motion.div>
                    ))}

                    <motion.div variants={item}>
                      <Link href="/contacts/" className={styles.cta} onClick={close}>
                        {MSG.CTA_REQUEST_QUOTE}
                      </Link>
                    </motion.div>
                  </motion.nav>

                  {/* ── Вариант preview (по умолчанию) ── */}
                  {menuVariant === "preview" && (
                    <motion.aside
                      className={styles.preview}
                      aria-hidden="true"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: reduce ? 0 : 0.3, duration: 0.4 }}
                    >
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={active}
                          className={styles.previewInner}
                          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -16 }}
                          transition={{ duration: 0.3, ease: EASE }}
                        >
                          <span className={styles.previewEyebrow}>
                            {String(active + 1).padStart(2, "0")} · {activeLink.label}
                          </span>
                          <p className={styles.previewDesc}>{activeLink.desc}</p>
                          <MenuPreview index={active} onNavigate={close} chairRows={chairRows} />
                          <Link
                            href={activeLink.href}
                            className={styles.previewCta}
                            onClick={close}
                            tabIndex={-1}
                          >
                            Перейти на страницу
                            <ArrowIcon />
                          </Link>
                        </motion.div>
                      </AnimatePresence>
                    </motion.aside>
                  )}

                  {/* ── Вариант photo ── */}
                  {menuVariant === "photo" && (
                    <div className={styles.photoPanel} aria-hidden="true">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={active}
                          className={styles.photoInner}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: reduce ? 0.15 : 0.5, ease: "easeInOut" }}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={asset(activeLink.image)}
                            alt=""
                            className={styles.photoImg}
                            draggable={false}
                          />
                          <div className={styles.photoScrim} />
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          portalTarget,
        )}
    </>
  );
}
