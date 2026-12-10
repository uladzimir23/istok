import { PageShellServer as PageShell } from "@/shared/ui/PageShellServer";
import { PageHeader } from "@/shared/ui/PageHeader";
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
      <PageHeader
        eyebrow={cat.eyebrow}
        title={cat.title}
        description={cat.description}
        cta={{ label: "Запросить", href: "/contacts/" }}
        pdf="/documents/catalogs/spalnya.pdf"
      />
      <TriptychShowcase
        eyebrow="Мебель из МДФ"
        description="Тахты, комоды, тумбы и шкафы с панельными фасадами. Под заказ, размеры и цвет на выбор."
        cta={{ label: "Запросить расчёт", href: "/contacts/" }}
        panels={[
          {
            image: "/images/pb/products/takhta/010ot1o698te_tv6kbzxkd3.jpg",
            label: "Тахты",
            meta: "Мягкое основание, ящик для белья",
            href: "/spalnya/",
          },
          {
            image: "/images/pb/products/komod/01bw43nss0ju_rn6mjgk2px.jpg",
            label: "Комоды и тумбы",
            meta: "МДФ, панельные фасады",
            href: "/spalnya/",
          },
          {
            image: "/images/pb/products/shkaf/01p147ue4hbp_5i330rg9yn.jpg",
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
