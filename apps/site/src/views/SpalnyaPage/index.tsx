import { PageShellServer as PageShell } from "@/shared/ui/PageShell";
import { MSG } from "@/shared/lib/messages";
import { HeroAurora } from "@/widgets/Hero/variants/HeroAurora";
import { TriptychShowcase } from "@/widgets/TriptychShowcase";
import { CategoryListing } from "@/widgets/CategoryListing";
import { SectionDivider } from "@/widgets/SectionDivider";
import { getCategory } from "@/entities/category";
import { getProductsByCategory } from "@/entities/product";

const SLUG = "spalnya";

export const metadata = {
  title: "Мебель для спальни — Исток-мебель",
  description: "Комоды, тумбы, тахты и шкафы из МДФ с панельными фасадами.",
};

export default function SpalnyaPage() {
  const cat = getCategory(SLUG)!;
  const products = getProductsByCategory("spalnya");
  return (
    <PageShell crumbs={[{ label: "Мебель для спальни" }]}>
      <HeroAurora
        eyebrow={cat.eyebrow}
        title={<>Комоды, тахты<br/>и шкафы под заказ</>}
        description={cat.description}
        cta={{ label: "Запросить", href: "/contacts/" }}
        pdf="/documents/catalogs/spalnya.pdf"
      />
      <TriptychShowcase
        eyebrow="Мебель из МДФ"
        description="Тахты, комоды, тумбы и шкафы с панельными фасадами. Под заказ, размеры и цвет на выбор."
        cta={{ label: MSG.CTA_REQUEST_QUOTE, href: "/contacts/" }}
        panels={[
          {
            image: "/images/catalog/spalnya/takhta.jpg",
            label: "Тахты",
            meta: "Мягкое основание, ящик для белья",
            href: "/spalnya/",
          },
          {
            image: "/images/catalog/spalnya/komod.jpg",
            label: "Комоды и тумбы",
            meta: "МДФ, панельные фасады",
            href: "/spalnya/",
          },
          {
            image: "/images/catalog/spalnya/shkaf.jpg",
            label: "Шкафы",
            meta: "Распашные, под индивидуальный размер",
            href: "/spalnya/",
          },
        ]}
      />
      <CategoryListing products={products} baseHref={`/${SLUG}/`} />
    </PageShell>
  );
}
