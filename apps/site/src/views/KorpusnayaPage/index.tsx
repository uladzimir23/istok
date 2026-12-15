import { PageShellServer as PageShell } from "@/shared/ui/PageShell";
import { HeroAurora } from "@/widgets/Hero/variants/HeroAurora";
import { CategoryListing } from "@/widgets/CategoryListing";
import { TriptychShowcase } from "@/widgets/TriptychShowcase";
import { SectionDivider } from "@/widgets/SectionDivider";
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

  const tabs = [
    { id: "komody",   label: "Комоды",   count: komody.length },
    { id: "stoly",    label: "Столы",    count: stoly.length },
    { id: "stelazhi", label: "Стеллажи", count: stelazhi.length },
    { id: "shkafy",   label: "Шкафы",   count: shkafy.length },
  ];

  return (
    <PageShell crumbs={[{ label: "Корпусная" }]}>
      <HeroAurora
        eyebrow="Шкафы, комоды, столы, стеллажи"
        title={<>Мебель для дома<br/>и офиса под заказ</>}
        description="Производство в Березино. Под индивидуальные размеры."
        cta={{ label: "Запросить", href: "/contacts/" }}
        pdf="/documents/catalogs/korpusnaya.pdf"
        tabs={tabs}
        tabsEyebrow="Подкатегория"
      />
      <TriptychShowcase
        eyebrow="Материалы и цвета"
        description="Актуальные декоры на берёзовом и ЛДСП-основании. Подберём цвет и фактуру под интерьер."
        cta={{ label: "Подобрать материал", href: "/contacts/" }}
        panels={[
          {
            image: "/images/materials/oak-sonoma.jpg",
            label: "Дуб сонома",
            meta: "Древесная фактура в современном исполнении",
            href: "/contacts/",
          },
          {
            image: "/images/materials/white-matte.jpg",
            label: "Белый матовый",
            meta: "Универсальное решение для светлых интерьеров",
            href: "/contacts/",
          },
          {
            image: "/images/materials/anthracite.jpg",
            label: "Антрацит",
            meta: "Выразительный акцент для современных пространств",
            href: "/contacts/",
          },
        ]}
      />
      <CategoryListing products={komody}   baseHref="/komody/"   kicker="Комоды"    id="komody" />
      <SectionDivider />
      <CategoryListing products={stoly}    baseHref="/stoly/"    kicker="Столы"     id="stoly" />
      <SectionDivider />
      <CategoryListing products={stelazhi} baseHref="/stelazhi/" kicker="Стеллажи"  id="stelazhi" />
      <SectionDivider />
      <CategoryListing products={shkafy}   baseHref="/shkafy/"   kicker="Шкафы"    id="shkafy" />
    </PageShell>
  );
}
