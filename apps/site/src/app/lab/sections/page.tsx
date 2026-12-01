import { PageShell } from "@/shared/ui/PageShell";
import { CollectionSwitcher, type CollectionItem } from "@/widgets/CollectionSwitcher";
import { getProductsByCategory } from "@/entities/product";

export const metadata = {
  title: "Lab — sections",
  robots: { index: false, follow: false },
};

function toItem(p: { slug: string; name: string; summary: string; priceByn?: number; hero: { src: string; alt: string } }): CollectionItem {
  return {
    slug: p.slug,
    name: p.name,
    shortLabel: p.name.replace("Кресло ", ""),
    description: p.summary,
    priceLabel: p.priceByn ? `от ${p.priceByn} BYN` : undefined,
    hero: p.hero.src,
    thumb: p.hero.src,
    href: `/kresla/${p.slug}/`,
  };
}

export default function SectionsLabPage() {
  const chairs = getProductsByCategory("chairs").map(toItem);

  return (
    <PageShell>
      <header
        style={{
          padding: "var(--space-md) 0",
          borderBlockEnd: "1px solid var(--color-border-hairline)",
          background: "var(--color-surface-alt)",
        }}
      >
        <div className="container" style={{ display: "flex", gap: "var(--space-md)", alignItems: "baseline" }}>
          <span style={{ fontWeight: 800, fontSize: "var(--text-2xl)", color: "var(--color-accent)" }}>
            1
          </span>
          <h2 style={{ margin: 0, fontSize: "var(--text-xl)" }}>
            CollectionSwitcher — компактный каталог
          </h2>
          <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "var(--color-foreground-muted)" }}>
            BOCA-style: chips-свитчер + showcase + round CTA. Reusable widget с props.
          </p>
        </div>
      </header>

      <CollectionSwitcher
        eyebrow="Коллекция · 2026"
        title="ТЕАТРАЛЬНЫЕ КРЕСЛА"
        items={chairs}
        defaultSlug="m3-1"
        catalogHref="/kresla/"
        catalogLabel="Все кресла →"
      />
    </PageShell>
  );
}
