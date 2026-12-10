import { PageShellServer as PageShell } from "@/shared/ui/PageShellServer";
import { PageHeader } from "@/shared/ui/PageHeader";
import { CategoryListing } from "@/widgets/CategoryListing";
import { SectionDivider } from "@/widgets/SectionDivider";
import { getCategory } from "@/entities/category";
import { getCabinetsBySub } from "@/entities/product";

const SLUG = "stelazhi";

export const metadata = {
  title: "Стеллажи",
  description: "Открытые стеллажи для гостиной, офиса, библиотек.",
};

export default function StelazhiPage() {
  const cat = getCategory(SLUG)!;
  const products = getCabinetsBySub("stelazhi");
  return (
    <PageShell crumbs={[{ label: "Корпусная", href: "/korpusnaya/" }, { label: "Стеллажи" }]}>
      <PageHeader eyebrow={cat.eyebrow} title={cat.title} description={cat.description} cta={{ label: "Запросить", href: "/contacts/" }} pdf="/documents/catalogs/stelazhi.pdf" />
      <CategoryListing products={products} baseHref={`/${SLUG}/`} />
    </PageShell>
  );
}
