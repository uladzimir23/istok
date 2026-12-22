import { Footer } from "@/widgets/Footer";
import { Header } from "@/widgets/Header";
import { StickyCrumbs, type Crumb } from "@/widgets/StickyCrumbs";
import { ScrollProgress } from "@/shared/ui/ScrollProgress";
import { BrandTicker } from "@/widgets/BrandTicker";
import type { ChairMenuRow } from "@/widgets/MainMenu/MenuPreview";
import styles from "./PageShell.module.scss";

interface Props {
  children: React.ReactNode;
  crumbs?: Crumb[];
  chairRows?: ChairMenuRow[];
}

export function PageShell({ children, crumbs, chairRows = [] }: Props) {
  return (
    <div className={`istok-theme ${styles.shell}`}>
      <ScrollProgress />
      <Header chairRows={chairRows} />
      {crumbs && crumbs.length > 0 && <StickyCrumbs items={crumbs} />}
      <main id="main-content">{children}</main>
      <Footer />
      <div className={styles.marqueeOuter} aria-hidden="true">
        <div className={styles.marqueeInner}>
          <BrandTicker />
        </div>
      </div>
    </div>
  );
}
