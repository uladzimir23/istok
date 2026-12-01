"use client";

import Link from "next/link";
import styles from "./MainMenu.module.scss";

export type ChairMenuRow = { name: string; meta?: string; href: string };

type Props = { index: number; onNavigate: () => void; chairRows?: ChairMenuRow[] };

const STATIC_PREVIEW: Array<{ rows: { name: string; meta?: string; href?: string }[] }> = [
  { rows: [] }, // chairs — replaced by chairRows prop at runtime
  {
    rows: [
      { name: "Комоды", meta: "2 модели", href: "/komody/" },
      { name: "Столы", meta: "3 модели", href: "/stoly/" },
      { name: "Стеллажи", meta: "3 модели", href: "/stelazhi/" },
      { name: "Шкафы", meta: "4 модели", href: "/shkafy/" },
    ],
  },
  {
    rows: [
      { name: "Комод МДФ", href: "/spalnya/komod/" },
      { name: "Тумба МДФ", href: "/spalnya/tumba/" },
      { name: "Тахта МДФ", href: "/spalnya/takhta/" },
      { name: "Шкаф МДФ", href: "/spalnya/shkaf/" },
    ],
  },
  {
    rows: [
      { name: "Дом культуры", meta: "Минск · 2024", href: "/proekty/" },
      { name: "Концертный зал", meta: "Гомель · 2024", href: "/proekty/" },
      { name: "ВУЗ-аудитория", meta: "Брест · 2023", href: "/proekty/" },
      { name: "Театральный зал", meta: "Гродно · 2022", href: "/proekty/" },
    ],
  },
  {
    rows: [
      { name: "Производство в Березино", meta: "с 2001 года" },
      { name: "Полный цикл", meta: "заготовка → отгрузка" },
      { name: "≈ ⅓ залов РБ", meta: "по госзаказу" },
      { name: "СНГ + ЕС", meta: "география поставок" },
    ],
  },
  {
    rows: [
      { name: "Самовывоз", meta: "Березино, бесплатно" },
      { name: "По Беларуси", meta: "наш транспорт" },
      { name: "СНГ", meta: "транспортные компании" },
      { name: "Оплата", meta: "нал / безнал / ЕРИП" },
    ],
  },
  {
    rows: [
      { name: "+375 29 587-34-40", href: "tel:+375295873440" },
      { name: "+375 44 594-70-46", href: "tel:+375445947046" },
      { name: "istok-mebel@mail.ru", href: "mailto:istok-mebel@mail.ru" },
      { name: "Telegram", href: "https://t.me/fomz1" },
      { name: "Viber", href: "viber://add?number=80293037755" },
    ],
  },
];

export function MenuPreview({ index, onNavigate, chairRows = [] }: Props) {
  const block = index === 0
    ? { rows: chairRows }
    : STATIC_PREVIEW[index];
  if (!block) return null;

  return (
    <div className={styles.priceCols}>
      <div className={styles.priceCol}>
        {block.rows.map((r) => {
          const content = (
            <>
              <span className={styles.priceName}>{r.name}</span>
              {r.meta && <span className={styles.priceVal}>{r.meta}</span>}
            </>
          );
          if (!r.href) {
            return (
              <div key={r.name} className={styles.priceRow}>
                {content}
              </div>
            );
          }
          if (r.href.startsWith("tel:") || r.href.startsWith("mailto:") || r.href.startsWith("http")) {
            return (
              <a key={r.name} href={r.href} className={styles.priceRow} tabIndex={-1}>
                {content}
              </a>
            );
          }
          return (
            <Link
              key={r.name}
              href={r.href}
              className={styles.priceRow}
              onClick={onNavigate}
              tabIndex={-1}
            >
              {content}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
