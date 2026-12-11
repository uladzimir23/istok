import Link from "next/link";
import type { Product } from "@/entities/product";
import { PageHeader } from "@/shared/ui/PageHeader";
import { SITE } from "@/shared/lib/seo";
import { MSG } from "@/shared/lib/messages";
import { ProductSlider } from "./ProductSlider";
import { ProductTabs } from "./ProductTabs";
import { RelatedScroller } from "./RelatedScroller";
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

function parseMaterial(mat: string): { label: string; value: string } | null {
  const colonIdx = mat.indexOf(":");
  if (colonIdx === -1) return null;
  return {
    label: mat.slice(0, colonIdx).trim(),
    value: mat.slice(colonIdx + 1).trim(),
  };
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

  const specItems: Array<{ label: string; sub?: string; value: string }> = [];
  if (realSizes.length > 0) {
    const d = realSizes[0].totalDimensions;
    specItems.push({ label: "Габариты", sub: "Ш × Г × В", value: `${d.length} × ${d.width} × ${d.height} мм` });
  }
  const matMap = new Map<string, string>();
  for (const m of product.materials) {
    const p = parseMaterial(m);
    if (p) matMap.set(p.label.toLowerCase(), p.value);
  }
  const obivka = matMap.get("обивка");
  if (obivka) specItems.push({ label: "Обивка", value: obivka });
  const karkas = matMap.get("каркас");
  if (karkas) specItems.push({ label: "Каркас", value: karkas });
  const topSpecs = specItems.slice(0, 3);

  const displayColors = product.colors.slice(0, 8);
  const extraColors = product.colors.length > 8 ? product.colors.length - 8 : 0;

  const price =
    product.pricingTiers.length > 0
      ? product.pricingTiers[0].priceByn
      : product.priceByn;

  const hasTabs =
    product.sections.length > 0 ||
    product.materials.length > 0 ||
    product.options.length > 0;

  return (
    <article className={styles.page}>
      <PageHeader
        eyebrow={eyebrow}
        title={product.name}
        description={product.summary}
      />

      {/* Gallery + Info shelf */}
      <div className={styles.shelf}>
        <div className={styles.galleryCol}>
          <ProductSlider gallery={product.gallery} name={product.name} />
        </div>

        <div className={styles.infoCol}>

          {/* Price */}
          {(price || product.pricingTiers.length > 0) && (
            <div className={styles.priceBlock}>
              {product.pricingTiers.length > 0 ? (
                <div className={styles.tiers}>
                  {product.pricingTiers.map((tier) => (
                    <div key={tier.slug} className={styles.tier}>
                      <span className={styles.tierLabel}>{tier.label}</span>
                      <span className={styles.tierPrice}>{tier.priceByn.toLocaleString("ru-RU")} BYN</span>
                      {tier.description && <span className={styles.tierDesc}>{tier.description}</span>}
                    </div>
                  ))}
                </div>
              ) : (
                <div className={styles.singlePrice}>
                  <span className={styles.priceFrom}>от</span>
                  <span className={styles.price}>{price!.toLocaleString("ru-RU")} BYN</span>
                </div>
              )}
            </div>
          )}

          {/* Specs */}
          {topSpecs.length > 0 && (
            <div className={styles.specsRow}>
              {topSpecs.map((s, i) => (
                <div key={i} className={styles.specItem}>
                  <span className={styles.specLabel}>
                    {s.label}
                    {s.sub && <span className={styles.specSub}> ({s.sub})</span>}
                  </span>
                  <strong className={styles.specValue}>{s.value}</strong>
                </div>
              ))}
            </div>
          )}

          {/* Colors */}
          {displayColors.length > 0 && (
            <div className={styles.colors}>
              <span className={styles.colorsLabel}>Цвета в наличии</span>
              <div className={styles.swatches}>
                {displayColors.map((c) => (
                  <span
                    key={c.hex}
                    className={styles.swatch}
                    style={{ background: c.hex }}
                    title={c.name}
                  />
                ))}
                {extraColors > 0 && <span className={styles.extraColors}>+{extraColors}</span>}
              </div>
            </div>
          )}

          <p className={styles.deliveryNote}>
            {MSG.DELIVERY_NOTE}
          </p>

          <div className={styles.actions}>
            <Link href="/contacts/" className={styles.ctaPrimary}>
              {MSG.CTA_REQUEST_COST} →
            </Link>
            <a href={SITE.telegram} target="_blank" rel="noopener noreferrer" className={styles.ctaSecondary}>
              {MSG.CTA_WRITE_TELEGRAM}
            </a>
          </div>
        </div>
      </div>

      {/* Tabs */}
      {hasTabs && (
        <ProductTabs
          sections={product.sections}
          materials={product.materials}
          sizes={realSizes}
          options={product.options}
        />
      )}

      {/* Related */}
      {related.length > 0 && (
        <RelatedScroller
          items={related}
          categoryHref={categoryHref}
          categoryLabel={categoryLabel}
          ambientSrc={related[0].product.hero.src}
        />
      )}
    </article>
  );
}

export { ProductDetail as default };
