import { PageShellServer as PageShell } from "@/shared/ui/PageShellServer";
import { HeroAurora } from "@/widgets/Hero/variants/HeroAurora";
import { CategoryListing } from "@/widgets/CategoryListing";
import { TriptychShowcase } from "@/widgets/TriptychShowcase";
import { ProductionProcess } from "@/widgets/ProductionProcess";
import { SectionDivider } from "@/widgets/SectionDivider";
import { getCategory } from "@/entities/category";
import { getProductsByCategory } from "@/entities/product";

const SLUG = "kresla";

export const metadata = {
  title: "Театральные кресла",
  description:
    "Кресла для театров, домов культуры, концертных залов. B2B / госзаказ.",
};

export default function KreslaPage() {
  const cat = getCategory(SLUG)!;
  const products = getProductsByCategory("chairs");
  return (
    <PageShell crumbs={[{ label: "Кресла" }]}>
      <HeroAurora eyebrow={cat.eyebrow} title={cat.title} description={cat.description} cta={{ label: "Запросить", href: "/contacts/" }} pdf="/documents/catalogs/kresla.pdf" />
      <TriptychShowcase
        eyebrow="Материалы и отделка"
        description="Широкий выбор обивочных материалов, цветов и вариантов подлокотников. Подберём решение под ваш проект и бюджет."
        cta={{ label: "Подобрать комплектацию", href: "/contacts/" }}
        panels={[
          {
            image: "/images/materials/velvet-flock.jpg",
            label: "Велюр и флок",
            meta: "10+ цветов",
            href: "/kresla/",
          },
          {
            image: "/images/materials/armrest-wood.jpg",
            label: "Подлокотники",
            meta: "Дерево, пластик, металл",
            href: "/kresla/",
          },
          {
            image: "/images/categories/chairs.jpg",
            label: "Комплектация",
            meta: "Нумерация, откидное сиденье",
            href: "/goszakaz/",
          },
        ]}
      />
      <CategoryListing products={products} baseHref={`/${SLUG}/`} />
      <SectionDivider />
      <ProductionProcess />
    </PageShell>
  );
}
