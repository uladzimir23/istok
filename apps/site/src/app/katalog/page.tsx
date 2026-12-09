import { PageShell } from "@/shared/ui/PageShell";
import { PageHero } from "@/shared/ui/PageHero";
import { CategoryListing } from "@/widgets/CategoryListing";
import { getCabinetsBySub, getProductsByCategory } from "@/entities/product";

export const metadata = {
  title: "Каталог — Исток-мебель",
  description:
    "Полный каталог: театральные кресла, корпусная мебель (комоды, столы, стеллажи, шкафы), мебель для спальни.",
};

export default function KatalogPage() {
  const chairs = getProductsByCategory("chairs");
  const komody = getCabinetsBySub("komody");
  const stoly = getCabinetsBySub("stoly");
  const stelazhi = getCabinetsBySub("stelazhi");
  const shkafy = getCabinetsBySub("shkafy");
  const spalnya = getProductsByCategory("spalnya");

  return (
    <PageShell crumbs={[{ label: "Каталог" }]}>
      <PageHero
        eyebrow="Исток-мебель"
        title="Каталог продукции"
        description="Театральные кресла, корпусная мебель и мебель для спальни — производство в Беларуси."
      />

      <CategoryListing products={chairs} baseHref="/kresla/" kicker="Кресла для залов" />
      <CategoryListing products={komody} baseHref="/komody/" kicker="Комоды" />
      <CategoryListing products={stoly} baseHref="/stoly/" kicker="Столы" />
      <CategoryListing products={stelazhi} baseHref="/stelazhi/" kicker="Стеллажи" />
      <CategoryListing products={shkafy} baseHref="/shkafy/" kicker="Шкафы" />
      <CategoryListing products={spalnya} baseHref="/spalnya/" kicker="Мебель для спальни" />
    </PageShell>
  );
}
