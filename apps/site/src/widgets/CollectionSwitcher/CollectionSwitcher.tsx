"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowIcon } from "@/shared/ui/ArrowIcon";
import { ScrollFillText } from "@/shared/ui/ScrollFillText";
import { asset } from "@/shared/lib/assetPath";
import styles from "./CollectionSwitcher.module.scss";

export interface CollectionItem {
  slug: string;
  name: string;
  shortLabel: string;
  description: string;
  priceLabel?: string;
  hero: string;
  thumb: string;
  href: string;
  gallery?: Array<{ src: string; alt: string }>;
}

export interface CollectionGroup {
  /** Уникальный ключ группы (komody, stoly и т.п.). */
  key: string;
  /** Лейбл группы для верхней строки tabs. */
  label: string;
  /** Items в группе. */
  items: CollectionItem[];
}

interface BaseProps {
  eyebrow?: string;
  title: string;
  /** Slug начального активного item'а. */
  defaultSlug?: string;
  /** Внешний CTA «Смотреть весь каталог». */
  catalogHref?: string;
  catalogLabel?: string;
  /**
   * Включить ambient-blur фон секции (тяжёлый blur активного фото за всем
   * содержимым). Дополнительно за фото товара рендерится frosted-glass.
   */
  withAmbient?: boolean;
}

type FlatProps = BaseProps & {
  items: CollectionItem[];
  groups?: never;
};

type GroupedProps = BaseProps & {
  groups: CollectionGroup[];
  items?: never;
};

type Props = FlatProps | GroupedProps;

function ChevronLeft() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M12.5 15L7.5 10L12.5 5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M7.5 5L12.5 10L7.5 15" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function ExpandIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M11 2h5v5M12 6l4-4M7 16H2v-5M6 12l-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

/**
 * Universal collection switcher.
 *
 * - **Flat mode**: `items` — single chip row (как в Кресла, Кроватки).
 * - **Grouped mode**: `groups` — двухуровневая навигация: tabs подкатегорий
 *   сверху + chips items активной группы. Полезно для корпусной мебели
 *   (КОМОДЫ / СТОЛЫ / СТЕЛЛАЖИ / ШКАФЫ).
 */
// Стартовая группа + slug: первый item с defaultSlug, иначе первый в первой
// группе. Чистая функция уровня модуля — вызывается из ленивых useState.
function resolveInitial(groups: CollectionGroup[], defaultSlug?: string) {
  if (defaultSlug) {
    for (const g of groups) {
      const it = g.items.find((i) => i.slug === defaultSlug);
      if (it) return { groupKey: g.key, slug: it.slug };
    }
  }
  const firstGroup = groups[0];
  return { groupKey: firstGroup.key, slug: firstGroup.items[0]?.slug ?? "" };
}

export function CollectionSwitcher(props: Props) {
  const {
    eyebrow,
    title,
    defaultSlug,
    catalogHref,
    catalogLabel = "Смотреть весь каталог",
    withAmbient = false,
  } = props;

  // Нормализуем во внутренний формат: всегда есть groups.
  const groups: CollectionGroup[] = useMemo(() => {
    if ("groups" in props && props.groups) return props.groups;
    return [{ key: "__all", label: "ALL", items: props.items! }];
  }, [props]);

  const isGrouped = groups.length > 1 || groups[0]?.key !== "__all";

  // Начальная активная группа + item — через ленивые инициализаторы useState
  // (вычисляется один раз на mount; см. чистую resolveInitial ниже).
  const [activeGroup, setActiveGroup] = useState(
    () => resolveInitial(groups, defaultSlug).groupKey,
  );
  const [activeSlug, setActiveSlug] = useState(
    () => resolveInitial(groups, defaultSlug).slug,
  );

  const currentGroup = groups.find((g) => g.key === activeGroup) ?? groups[0];
  const active =
    currentGroup.items.find((i) => i.slug === activeSlug) ?? currentGroup.items[0];

  const onGroupChange = (key: string) => {
    const g = groups.find((x) => x.key === key);
    if (!g) return;
    setActiveGroup(key);
    setActiveSlug(g.items[0]?.slug ?? "");
  };

  const idx = currentGroup.items.findIndex((m) => m.slug === active.slug);
  const indexLabel = `${String(idx + 1).padStart(2, "0")} / ${String(currentGroup.items.length).padStart(2, "0")}`;

  // Lightbox state
  const [lightbox, setLightbox] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [mounted, setMounted] = useState(false);

  // Inline media browsing index (independent from lightbox index)
  const [mediaIndex, setMediaIndex] = useState(0);

  // Reset both indices when active product changes
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setLightboxIndex(0); setMediaIndex(0); }, [active.slug]);

  // Portal mount guard
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setMounted(true); }, []);

  // Build gallery for the active item — fallback to hero if no gallery
  const galleryItems: Array<{ src: string; alt: string }> = useMemo(
    () =>
      active.gallery && active.gallery.length > 0
        ? active.gallery
        : [{ src: active.hero, alt: active.name }],
    [active.gallery, active.hero, active.name],
  );

  const lbPrev = useCallback(
    () => setLightboxIndex((i) => (i - 1 + galleryItems.length) % galleryItems.length),
    [galleryItems.length],
  );
  const lbNext = useCallback(
    () => setLightboxIndex((i) => (i + 1) % galleryItems.length),
    [galleryItems.length],
  );

  const mediaPrev = useCallback(
    () => setMediaIndex((i) => (i - 1 + galleryItems.length) % galleryItems.length),
    [galleryItems.length],
  );
  const mediaNext = useCallback(
    () => setMediaIndex((i) => (i + 1) % galleryItems.length),
    [galleryItems.length],
  );

  // Keyboard nav + Escape for lightbox
  useEffect(() => {
    if (!lightbox) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowLeft") lbPrev();
      if (e.key === "ArrowRight") lbNext();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [lightbox, lbPrev, lbNext]);

  // Prevent body scroll while lightbox is open
  useEffect(() => {
    document.body.style.overflow = lightbox ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [lightbox]);

  const hasMultiplePhotos = galleryItems.length > 1;
  const currentMediaPhoto = galleryItems[mediaIndex];
  const currentPhoto = galleryItems[lightboxIndex];

  // Ambient backdrop: 2-frame cross-fade window (prev + current) для плавных
  // переходов при смене активного item'а.
  const [prevHero, setPrevHero] = useState(active.hero);
  useEffect(() => {
    if (prevHero === active.hero) return;
    const t = setTimeout(() => setPrevHero(active.hero), 1050);
    return () => clearTimeout(t);
  }, [active.hero, prevHero]);

  return (
    <>
    <section
      className={`${styles.section} ${withAmbient ? styles.sectionAmbient : ""}`}
      aria-label={title}
    >
      {withAmbient && (
        <div className={styles.ambient} aria-hidden="true">
          {prevHero !== active.hero && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={prevHero}
              src={asset(prevHero)}
              alt=""
              className={styles.ambientImg}
              loading="lazy"
              decoding="async"
            />
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={active.hero}
            src={asset(active.hero)}
            alt=""
            className={styles.ambientImgActive}
            loading="lazy"
            decoding="async"
          />
          <div className={styles.ambientOverlay} />
        </div>
      )}
      <header className={styles.head}>
        <div className={styles.headInner}>
          {eyebrow && (
            <p className={styles.eyebrow}>
              <span className={styles.dot} aria-hidden="true" />
              {eyebrow}
            </p>
          )}
          <h2 className={styles.title}>
            <ScrollFillText text={title} />
          </h2>
        </div>
        {catalogHref && (
          <Link href={catalogHref} className={styles.catalogLink}>
            {catalogLabel.replace(/\s*→\s*$/, "")}
            <ArrowIcon variant="chevron" direction="right" size="0.85em" />
          </Link>
        )}
      </header>

      {isGrouped && (
        <div className={styles.groupTabsWrap}>
          <span className={styles.groupTabsLabel}>Подкатегория</span>
          <nav className={styles.groupTabs} aria-label={`${title} — подкатегории`}>
            {groups.map((g) => (
              <button
                key={g.key}
                type="button"
                onClick={() => onGroupChange(g.key)}
                className={`${styles.groupTab} ${g.key === activeGroup ? styles.groupTabActive : ""}`}
              >
                <span className={styles.groupTabLabel}>{g.label}</span>
                <span className={styles.groupTabCount}>
                  <span className={styles.groupTabCountNum}>{g.items.length}</span>
                  <span className={styles.groupTabCountWord}>
                    {pluralize(g.items.length, ["модель", "модели", "моделей"])}
                  </span>
                </span>
              </button>
            ))}
          </nav>
        </div>
      )}

      <div className={styles.chipsWrap}>
        <span className={styles.chipsLabel}>
          {isGrouped ? "Модель" : "Все модели"}
          <span className={styles.chipsLabelCount}>{currentGroup.items.length}</span>
        </span>
        <nav className={styles.chips} aria-label={`${title} — переключатель моделей`}>
          {currentGroup.items.map((m) => (
            <button
              key={m.slug}
              type="button"
              onClick={() => setActiveSlug(m.slug)}
              className={`${styles.chip} ${m.slug === active.slug ? styles.chipActive : ""}`}
            >
              {m.shortLabel}
            </button>
          ))}
        </nav>
      </div>

      <div className={styles.showcase}>
        <div className={styles.media}>
          {/* Frosted-glass: то же фото слегка blur'ом за основным */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={`glass-${active.slug}-${mediaIndex}`}
            src={asset(currentMediaPhoto.src)}
            alt=""
            aria-hidden="true"
            className={styles.mediaGlass}
            loading="lazy"
            decoding="async"
          />
          {/* Внутренний padding-frame — не на самом <img>, потому что
              iOS Safari схлопывает <img fill> с padding+object-fit
              в 0 (баг наблюдался на iOS 17+). */}
          <div className={styles.photoFrame}>
            <Image
              key={`${active.slug}-${mediaIndex}`}
              src={asset(currentMediaPhoto.src)}
              alt={currentMediaPhoto.alt}
              fill
              sizes="(max-width: 960px) 100vw, 50vw"
              className={styles.photo}
              priority
            />
          </div>

          {hasMultiplePhotos && (
            <>
              <button
                type="button"
                className={`${styles.mediaNav} ${styles.mediaNavPrev}`}
                onClick={(e) => { e.stopPropagation(); mediaPrev(); }}
                aria-label="Предыдущее фото"
              >
                <ChevronLeft />
              </button>
              <button
                type="button"
                className={`${styles.mediaNav} ${styles.mediaNavNext}`}
                onClick={(e) => { e.stopPropagation(); mediaNext(); }}
                aria-label="Следующее фото"
              >
                <ChevronRight />
              </button>
              <div className={styles.mediaDots} aria-hidden="true">
                {galleryItems.map((_, i) => (
                  <span
                    key={i}
                    className={`${styles.mediaDot}${i === mediaIndex ? ` ${styles.mediaDotActive}` : ""}`}
                  />
                ))}
              </div>
            </>
          )}

          <button
            type="button"
            className={styles.expandBtn}
            onClick={() => { setLightboxIndex(mediaIndex); setLightbox(true); }}
            aria-label="Открыть галерею на весь экран"
          >
            <ExpandIcon />
          </button>
        </div>

        <div className={styles.info} key={`info-${active.slug}`}>
          <span className={styles.indexLabel}>
            {isGrouped && (
              <>
                <span className={styles.indexGroup}>{currentGroup.label}</span>
                <span className={styles.indexSep} aria-hidden="true">·</span>
              </>
            )}
            {indexLabel}
          </span>
          <h3 className={styles.name}>{active.name}</h3>
          <p className={styles.description}>{active.description}</p>

          <div className={styles.meta}>
            {active.priceLabel && (
              <span className={styles.metaCell}>
                <span className={styles.metaLabel}>Цена</span>
                <span className={styles.metaValue}>{active.priceLabel}</span>
              </span>
            )}
            <span className={styles.metaCell}>
              <span className={styles.metaLabel}>Модель</span>
              <span className={styles.metaValue}>{active.shortLabel}</span>
            </span>
          </div>

          <Link href={active.href} className={styles.cta}>
            Карточка модели
            <ArrowIcon variant="chevron" direction="right" size="0.85em" />
          </Link>
        </div>
      </div>
    </section>

    {mounted && lightbox && createPortal(
      <div
        className={styles.lightbox}
        onClick={() => setLightbox(false)}
        role="dialog"
        aria-modal="true"
        aria-label="Просмотр галереи"
      >
        <button
          type="button"
          className={styles.lightboxClose}
          onClick={() => setLightbox(false)}
          aria-label="Закрыть"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
          </svg>
        </button>

        {hasMultiplePhotos && (
          <button
            type="button"
            className={`${styles.lightboxNav} ${styles.lightboxNavPrev}`}
            onClick={(e) => { e.stopPropagation(); lbPrev(); }}
            aria-label="Предыдущее фото"
          >
            <ChevronLeft />
          </button>
        )}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={asset(currentPhoto.src)}
          alt={currentPhoto.alt}
          className={styles.lightboxImg}
          onClick={(e) => e.stopPropagation()}
        />

        {hasMultiplePhotos && (
          <button
            type="button"
            className={`${styles.lightboxNav} ${styles.lightboxNavNext}`}
            onClick={(e) => { e.stopPropagation(); lbNext(); }}
            aria-label="Следующее фото"
          >
            <ChevronRight />
          </button>
        )}

        {hasMultiplePhotos && (
          <div className={styles.lightboxDots} aria-hidden="true">
            {galleryItems.map((_, i) => (
              <span
                key={i}
                className={`${styles.lightboxDot}${i === lightboxIndex ? ` ${styles.lightboxDotActive}` : ""}`}
              />
            ))}
          </div>
        )}
      </div>,
      document.body,
    )}
    </>
  );
}

/**
 * Russian pluralization (1 модель / 2 модели / 5 моделей).
 */
function pluralize(n: number, forms: [string, string, string]): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return forms[1];
  return forms[2];
}

export { CollectionSwitcher as default };
