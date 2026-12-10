import { PageShellServer as PageShell } from "@/shared/ui/PageShellServer";
import { PageHeader } from "@/shared/ui/PageHeader";
import { CategoryListing } from "@/widgets/CategoryListing";
import { SectionDivider } from "@/widgets/SectionDivider";
import { getCategory } from "@/entities/category";
import { getCabinetsBySub } from "@/entities/product";

const SLUG = "komody";

export const metadata = {
  title: "Комоды",
  description: "Комоды с ящиками и дверцами под индивидуальные размеры.",
};

export default function KomodyPage() {
  const cat = getCategory(SLUG)!;
  const products = getCabinetsBySub("komody");
  return (
    <PageShell crumbs={[{ label: "Корпусная", href: "/korpusnaya/" }, { label: "Комоды" }]}>
      <PageHeader eyebrow={cat.eyebrow} title={cat.title} description={cat.description} cta={{ label: "Запросить", href: "/contacts/" }} pdf="/documents/catalogs/komody.pdf" />
      <CategoryListing products={products} baseHref={`/${SLUG}/`} />
    </PageShell>
  );
}
