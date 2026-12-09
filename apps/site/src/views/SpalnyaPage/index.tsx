import { PageShellServer as PageShell } from "@/shared/ui/PageShellServer";
import { PageHeader } from "@/shared/ui/PageHeader";
import { CategoryListing } from "@/widgets/CategoryListing";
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
      <PageHeader eyebrow={cat.eyebrow} title={cat.title} description={cat.description} cta={{ label: "Запросить", href: "/contacts/" }} pdf="/documents/catalogs/spalnya.pdf" />
      <CategoryListing products={products} baseHref={`/${SLUG}/`} />
    </PageShell>
  );
}
