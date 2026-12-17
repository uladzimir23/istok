import { PageShellServer as PageShell } from "@/shared/ui/PageShell";
import { HeroAurora } from "@/widgets/Hero/variants/HeroAurora";
import { CategoryListing } from "@/widgets/CategoryListing";
import { TriptychShowcase } from "@/widgets/TriptychShowcase";
import { SectionDivider } from "@/widgets/SectionDivider";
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

  const chairCount = chairs.length;
  const cabinetCount = komody.length + stoly.length + stelazhi.length + shkafy.length;
  const spalnyaCount = spalnya.length;

  return (
    <PageShell crumbs={[{ label: "Каталог" }]}>
      <HeroAurora
        eyebrow="Исток-мебель"
        title={<>Каталог<br/>продукции</>}
        description="Театральные кресла, корпусная мебель и мебель для спальни — производство в Беларуси."
        tabs={tabs}
        tabsEyebrow="Категория"
        cta={{ label: "Запросить каталог", href: "/contacts/" }}
        pdf="/documents/catalogs/catalog.pdf"
      />
      <TriptychShowcase
        eyebrow="Три направления"
        description={`${chairCount} моделей кресел · ${cabinetCount} корпусных · ${spalnyaCount} коллекции спальни`}
        cta={{ label: "Смотреть каталог", href: "/katalog/" }}
        panels={[
          {
            image: "/images/categories/chairs-woman.jpg",
            label: "Театральные кресла",
            meta: `${chairCount} моделей`,
            href: "/kresla/",
          },
          {
            image: "/images/categories/korpusnaya-hero.webp",
            label: "Корпусная мебель",
            meta: `${cabinetCount} позиций`,
            href: "/korpusnaya/",
          },
          {
            image: "/images/categories/spalnya.jpg",
            label: "Мебель для спальни",
            meta: `${spalnyaCount} коллекций`,
            href: "/spalnya/",
          },
        ]}
      />
      <CategoryListing products={chairs}   baseHref="/kresla/"   kicker="Кресла для залов"   id="kresla" />
      <SectionDivider />
      <CategoryListing products={komody}   baseHref="/komody/"   kicker="Комоды"              id="komody" />
      <SectionDivider />
      <CategoryListing products={stoly}    baseHref="/stoly/"    kicker="Столы"               id="stoly" />
      <SectionDivider />
      <CategoryListing products={stelazhi} baseHref="/stelazhi/" kicker="Стеллажи"            id="stelazhi" />
      <SectionDivider />
      <CategoryListing products={shkafy}   baseHref="/shkafy/"   kicker="Шкафы"              id="shkafy" />
      <SectionDivider />
      <CategoryListing products={spalnya}  baseHref="/spalnya/"  kicker="Мебель для спальни" id="spalnya" />
    </PageShell>
  );
}
