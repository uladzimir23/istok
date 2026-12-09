import { PageShellServer as PageShell } from "@/shared/ui/PageShellServer";
import { PageHeader } from "@/shared/ui/PageHeader";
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

  const tabs = [
    { id: "komody",   label: "Комоды",   count: komody.length },
    { id: "stoly",    label: "Столы",    count: stoly.length },
    { id: "stelazhi", label: "Стеллажи", count: stelazhi.length },
    { id: "shkafy",   label: "Шкафы",   count: shkafy.length },
  ];

  return (
    <PageShell crumbs={[{ label: "Корпусная" }]}>
      <PageHeader
        eyebrow="Корпусная мебель"
        title="Комоды, столы, стеллажи, шкафы"
        description="Производство в Березино. Под индивидуальные размеры."
        cta={{ label: "Запросить", href: "/contacts/" }}
        pdf="/documents/catalogs/korpusnaya.pdf"
        tabs={tabs}
        tabsEyebrow="Подкатегория"
      />

      <CategoryListing products={komody}   baseHref="/komody/"   kicker="Комоды"    id="komody" />
      <CategoryListing products={stoly}    baseHref="/stoly/"    kicker="Столы"     id="stoly" />
      <CategoryListing products={stelazhi} baseHref="/stelazhi/" kicker="Стеллажи"  id="stelazhi" />
      <CategoryListing products={shkafy}   baseHref="/shkafy/"   kicker="Шкафы"    id="shkafy" />
    </PageShell>
  );
}
