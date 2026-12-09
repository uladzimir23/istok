import { PageShellServer as PageShell } from "@/shared/ui/PageShellServer";
import { PageHeader } from "@/shared/ui/PageHeader";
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

  const tabs = [
    { id: "kresla",   label: "Кресла",   count: chairs.length },
    { id: "komody",   label: "Комоды",   count: komody.length },
    { id: "stoly",    label: "Столы",    count: stoly.length },
    { id: "stelazhi", label: "Стеллажи", count: stelazhi.length },
    { id: "shkafy",   label: "Шкафы",   count: shkafy.length },
    { id: "spalnya",  label: "Спальня",  count: spalnya.length },
  ];

  return (
    <PageShell crumbs={[{ label: "Каталог" }]}>
      <PageHeader
        eyebrow="Исток-мебель"
        title="Каталог продукции"
        description="Театральные кресла, корпусная мебель и мебель для спальни — производство в Беларуси."
        tabs={tabs}
        tabsEyebrow="Категория"
        cta={{ label: "Запросить каталог", href: "/contacts/" }}
      />

      <CategoryListing products={chairs}   baseHref="/kresla/"   kicker="Кресла для залов"   id="kresla" />
      <CategoryListing products={komody}   baseHref="/komody/"   kicker="Комоды"              id="komody" />
      <CategoryListing products={stoly}    baseHref="/stoly/"    kicker="Столы"               id="stoly" />
      <CategoryListing products={stelazhi} baseHref="/stelazhi/" kicker="Стеллажи"            id="stelazhi" />
      <CategoryListing products={shkafy}   baseHref="/shkafy/"   kicker="Шкафы"              id="shkafy" />
      <CategoryListing products={spalnya}  baseHref="/spalnya/"  kicker="Мебель для спальни" id="spalnya" />
    </PageShell>
  );
}
