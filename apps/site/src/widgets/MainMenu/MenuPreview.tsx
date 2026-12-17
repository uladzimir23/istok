"use client";

import Link from "next/link";
import { asset } from "@/shared/lib/assetPath";
import styles from "./MainMenu.module.scss";

export type ChairMenuRow = { name: string; meta?: string; href: string; image?: string };

type Row = { name: string; meta?: string; href?: string; image?: string };
type Props = { index: number; onNavigate: () => void; chairRows?: ChairMenuRow[] };

const STATIC_PREVIEW: Array<{ rows: Row[] }> = [
  { rows: [] }, // chairs — replaced by chairRows prop at runtime
  {
    rows: [
      { name: "Комоды", meta: "2 модели", href: "/komody/", image: "/images/categories/komody.webp" },
      { name: "Столы", meta: "3 модели", href: "/stoly/", image: "/images/categories/stoly.webp" },
      { name: "Стеллажи", meta: "3 модели", href: "/stelazhi/", image: "/images/categories/stelazhi.webp" },
      { name: "Шкафы", meta: "4 модели", href: "/shkafy/", image: "/images/categories/shkafy.webp" },
    ],
  },
  {
    rows: [
      { name: "Комод МДФ", href: "/spalnya/komod/", image: "/images/catalog/spalnya/komod.jpg" },
      { name: "Тумба МДФ", href: "/spalnya/tumba/", image: "/images/catalog/spalnya/komod.jpg" },
      { name: "Тахта МДФ", href: "/spalnya/takhta/", image: "/images/catalog/spalnya/takhta.jpg" },
      { name: "Шкаф МДФ", href: "/spalnya/shkaf/", image: "/images/catalog/spalnya/shkaf.jpg" },
    ],
  },
  {
    rows: [
      { name: "Дом культуры", meta: "Минск · 2024", href: "/proekty/", image: "/images/pb/projects/dk-minsk-2024/01j517yfwbj7_krz0d0bk3n.jpg" },
      { name: "Концертный зал", meta: "Гомель · 2024", href: "/proekty/", image: "/images/pb/projects/kz-gomel-2024/02i9e7s430yb_4iwkyxt06t.jpg" },
      { name: "ВУЗ-аудитория", meta: "Брест · 2023", href: "/proekty/", image: "/images/pb/projects/vuz-brest-2023/038eol9mgnac_fqw9lpl2oi.jpg" },
      { name: "Театральный зал", meta: "Гродно · 2022", href: "/proekty/", image: "/images/pb/projects/teatr-grodno-2022/06f7tdhjt3es_gvgivxrm2o.jpg" },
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
    ? { rows: chairRows as Row[] }
    : STATIC_PREVIEW[index];
  if (!block) return null;

  const hasCards = block.rows.some((r) => r.image);

  if (hasCards) {
    return (
      <div className={styles.previewCards}>
        {block.rows.map((r) => {
          const inner = (
            <>
              <div className={styles.previewCardImgWrap}>
                {r.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={asset(r.image)} alt="" className={styles.previewCardImg} draggable={false} />
                )}
              </div>
              <div className={styles.previewCardBody}>
                <span className={styles.previewCardName}>{r.name}</span>
                {r.meta && <span className={styles.previewCardMeta}>{r.meta}</span>}
              </div>
            </>
          );
          if (!r.href) return <div key={r.name} className={styles.previewCard}>{inner}</div>;
          if (r.href.startsWith("tel:") || r.href.startsWith("mailto:") || r.href.startsWith("http")) {
            return <a key={r.name} href={r.href} className={styles.previewCard} tabIndex={-1}>{inner}</a>;
          }
          return (
            <Link key={r.name} href={r.href} className={styles.previewCard} onClick={onNavigate} tabIndex={-1}>
              {inner}
            </Link>
          );
        })}
      </div>
    );
  }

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
