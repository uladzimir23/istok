import { getProductsByCategory } from "@/entities/product";
import type { Crumb } from "@/widgets/StickyCrumbs";
import { PageShell } from "./PageShell";

interface Props {
  children: React.ReactNode;
  crumbs?: Crumb[];
}

// Server Component — загружает данные для меню кресел, рендерит PageShell.
// PageShell остаётся чистым от server-only импортов (node:fs).
export function PageShellServer({ children, crumbs }: Props) {
  const chairRows = getProductsByCategory("chairs").map((p) => ({
    name: p.name.replace("Кресло ", ""),
    meta: p.priceByn ? `от ${p.priceByn} BYN` : undefined,
    href: `/kresla/${p.slug}/`,
  }));

  return (
    <PageShell chairRows={chairRows} crumbs={crumbs}>
      {children}
    </PageShell>
  );
}
