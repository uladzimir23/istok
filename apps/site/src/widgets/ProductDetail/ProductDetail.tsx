import Link from "next/link";
import type { Product } from "@/entities/product";
import { ProductCard } from "@/widgets/ProductCard";
import { ProductSections } from "@/widgets/ProductSections";
import { asset } from "@/shared/lib/assetPath";
import styles from "./ProductDetail.module.scss";

interface RelatedItem {
  product: Product;
  href: string;
}

interface Props {
  product: Product;
  categoryHref: string;
  categoryLabel: string;
  eyebrow?: string;
  related?: RelatedItem[];
}

export function ProductDetail({
  product,
  categoryHref,
  categoryLabel,
  eyebrow,
  related = [],
}: Props) {
  const isPlaceholderSize = (s: Product["sizes"][number]) =>
    s.totalDimensions.length <= 1 &&
    s.totalDimensions.width <= 1 &&
    s.totalDimensions.height <= 1;
  const realSizes = product.sizes.filter((s) => !isPlaceholderSize(s));
  const hasBed = realSizes.some((s) => s.bedDimensions);
  const hasSpecs =
    realSizes.length > 0 ||
    product.materials.length > 0 ||
    product.options.length > 0;

  return (
    <article className={styles.page}>
      <div className={styles.layout}>

        {/* ЛЕВАЯ: полноразмерная галерея с frosted-glass */}
        <div className={styles.left}>
          <div className={styles.gallery}>
            {product.gallery.map((media, i) => (
              <div key={`${media.src}-${i}`} className={styles.galleryItem}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset(media.src)}
                  alt=""
                  aria-hidden="true"
                  className={styles.galleryGlass}
                  loading="lazy"
                  decoding="async"
                />
                <div className={styles.galleryFrame}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={asset(media.src)}
                    alt={media.alt}
                    className={styles.image}
                    loading={i === 0 ? "eager" : "lazy"}
                    fetchPriority={i === 0 ? "high" : "auto"}
                    decoding="async"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ПРАВАЯ: aside = infoMain (контент) + infoMini (миниатюры) */}
        <aside className={styles.info}>
          <div className={styles.infoMain}>
            <Link href={categoryHref} className={styles.back}>
              ← {categoryLabel}
            </Link>

            {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
            <h1 className={styles.name}>{product.name}</h1>
            <p className={styles.summary}>{product.summary}</p>

            <hr className={styles.divider} />

            <div className={styles.priceRow}>
              {product.priceByn ? (
                <span className={styles.priceValue}>от {product.priceByn} BYN</span>
              ) : (
                <span className={styles.priceOnRequest}>Цена по запросу</span>
              )}
            </div>

            <Link href="/contacts/" className={styles.cta}>
              Запросить «{product.name}»
            </Link>

            {hasSpecs ? (
              <div className={styles.specs}>
                {realSizes.length > 0 && (
                  <section className={styles.spec}>
                    <h2 className={styles.specTitle}>Размеры</h2>
                    <table className={styles.sizesTable}>
                      <thead>
                        <tr>
                          <th>Вариант</th>
                          {hasBed && <th>Спальное место</th>}
                          <th>Габариты</th>
                        </tr>
                      </thead>
                      <tbody>
                        {realSizes.map((s) => (
                          <tr key={s.slug}>
                            <td>{s.slug}</td>
                            {hasBed && (
                              <td>
                                {s.bedDimensions
                                  ? `${s.bedDimensions.length}×${s.bedDimensions.width} мм`
                                  : "—"}
                              </td>
                            )}
                            <td>
                              {s.totalDimensions.length}×{s.totalDimensions.width}×
                              {s.totalDimensions.height} мм
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </section>
                )}

                {product.materials.length > 0 && (
                  <section className={styles.spec}>
                    <h2 className={styles.specTitle}>Материалы</h2>
                    <ul className={styles.list}>
                      {product.materials.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  </section>
                )}

                {product.options.length > 0 && (
                  <section className={styles.spec}>
                    <h2 className={styles.specTitle}>Опции</h2>
                    <ul className={styles.list}>
                      {product.options.map((o) => (
                        <li key={o}>{o}</li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>
            ) : (
              <p className={styles.specNote}>
                Характеристики уточняются. Пришлите запрос — менеджер вышлет
                габариты, материалы и цену по этой модели.
              </p>
            )}
          </div>

          {/* Мини-галерея — узкий стрип справа внутри aside */}
          {product.gallery.length > 0 && (
            <div className={styles.infoMini}>
              {product.gallery.map((media, i) => (
                <div key={`mini-${media.src}-${i}`} className={styles.infoMiniItem}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={asset(media.src)}
                    alt=""
                    aria-hidden="true"
                    className={styles.infoMiniGlass}
                    loading="lazy"
                    decoding="async"
                  />
                  <div className={styles.infoMiniFrame}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={asset(media.src)}
                      alt={media.alt}
                      className={styles.infoMiniImg}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>

      </div>

      {/* Полная ширина: аккордеон-секции и «Ещё из коллекции» */}
      {product.sections.length > 0 && (
        <ProductSections sections={product.sections} />
      )}

      {related.length > 0 && (
        <div className={styles.related}>
          <header className={styles.relatedHead}>
            <span className={styles.kicker}>Ещё из коллекции</span>
            <Link href={categoryHref} className={styles.relatedAll}>
              Все модели →
            </Link>
          </header>
          <div className={styles.relatedGrid}>
            {related.slice(0, 3).map((r, i) => (
              <ProductCard
                key={r.product.slug}
                product={r.product}
                href={r.href}
                index={i}
              />
            ))}
          </div>
        </div>
      )}
    </article>
  );
}

export { ProductDetail as default };
