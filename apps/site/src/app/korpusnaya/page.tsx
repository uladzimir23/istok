import { PageShell } from "@/shared/ui/PageShell";
import { PageHero } from "@/shared/ui/PageHero";
import { CategoryListing } from "@/widgets/CategoryListing";
import { getCabinetsBySub } from "@/entities/product";
import styles from "./korpusnaya.module.scss";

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

      <div className={styles.group}>
        <h2 className={`container ${styles.groupTitle}`}>Комоды</h2>
        <CategoryListing products={komody} baseHref="/komody/" kicker="Комоды" />
      </div>

      <div className={styles.group}>
        <h2 className={`container ${styles.groupTitle}`}>Столы</h2>
        <CategoryListing products={stoly} baseHref="/stoly/" kicker="Столы" />
      </div>

      <div className={styles.group}>
        <h2 className={`container ${styles.groupTitle}`}>Стеллажи</h2>
        <CategoryListing products={stelazhi} baseHref="/stelazhi/" kicker="Стеллажи" />
      </div>

      <div className={styles.group}>
        <h2 className={`container ${styles.groupTitle}`}>Шкафы</h2>
        <CategoryListing products={shkafy} baseHref="/shkafy/" kicker="Шкафы" />
      </div>
    </PageShell>
  );
}
