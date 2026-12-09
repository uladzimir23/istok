import { PageShell } from "@/shared/ui/PageShell";
import { PageHero } from "@/shared/ui/PageHero";
import { CategoryListing } from "@/widgets/CategoryListing";
import { getCabinetsBySub } from "@/entities/product";

export const metadata = {
  title: "Корпусная мебель",
  description: "Комоды, столы, стеллажи, шкафы. Производство в Березино.",
};

export default function KorpusnayaPage() {
  const komody = getCabinetsBySub("komody");
  const stoly = getCabinetsBySub("stoly");
  const stelazhi = getCabinetsBySub("stelazhi");
  const shkafy = getCabinetsBySub("shkafy");

  return (
    <PageShell crumbs={[{ label: "Корпусная" }]}>
      <PageHero
        image="/images/categories/korpusnaya-hero.webp"
        eyebrow="Корпусная мебель"
        title="Комоды, столы, стеллажи, шкафы"
        description="Производство в Березино. Под индивидуальные размеры."
      />

      <CategoryListing products={komody} baseHref="/komody/" kicker="Комоды" />
      <CategoryListing products={stoly} baseHref="/stoly/" kicker="Столы" />
      <CategoryListing products={stelazhi} baseHref="/stelazhi/" kicker="Стеллажи" />
      <CategoryListing products={shkafy} baseHref="/shkafy/" kicker="Шкафы" />
    </PageShell>
  );
}
