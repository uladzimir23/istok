import { Footer } from "@/widgets/Footer";
import { Header } from "@/widgets/Header";
import { BrandTicker } from "@/widgets/BrandTicker";
import { StickyCrumbs, type Crumb } from "@/widgets/StickyCrumbs";
import { ScrollProgress } from "@/shared/ui/ScrollProgress";
import { GridLines } from "@/shared/ui/GridLines";
import { getProductsByCategory } from "@/entities/product";
import type { ChairMenuRow } from "@/widgets/MainMenu/MenuPreview";
import styles from "./PageShell.module.scss";

interface Props {
  children: React.ReactNode;
  crumbs?: Crumb[];
}

export function PageShell({ children, crumbs }: Props) {
  const chairRows: ChairMenuRow[] = getProductsByCategory("chairs").map((p) => ({
    name: p.name.replace("Кресло ", ""),
    meta: p.priceByn ? `от ${p.priceByn} BYN` : undefined,
    href: `/kresla/${p.slug}/`,
  }));

  return (
    <div className={`istok-theme ${styles.shell}`}>
      <GridLines count={15} />
      <ScrollProgress />
      <Header chairRows={chairRows} />
      {crumbs && crumbs.length > 0 && <StickyCrumbs items={crumbs} />}
      <main id="main-content">{children}</main>
      <Footer />
      <BrandTicker />
    </div>
  );
}
