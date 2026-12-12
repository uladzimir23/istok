import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageShellServer as PageShell } from "@/shared/ui/PageShell";
import { ProductDetail } from "@/widgets/ProductDetail";
import { TriptychShowcase } from "@/widgets/TriptychShowcase";
import { getCabinetBySubAndSlug, getCabinetsBySub } from "@/entities/product";

interface Params { slug: string; }

export function generateStaticParams(): Params[] {
  return getCabinetsBySub("komody").map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getCabinetBySubAndSlug("komody", slug);
  if (!p) return {};
  return { title: p.name, description: p.summary };
}

export default async function KomodPage({
  params,
}: { params: Promise<Params> }) {
  const { slug } = await params;
  const product = getCabinetBySubAndSlug("komody", slug);
  if (!product) notFound();
  const related = getCabinetsBySub("komody")
    .filter((p) => p.slug !== product.slug)
    .map((p) => ({ product: p, href: `/komody/${p.slug}/` }));
  return (
    <PageShell crumbs={[{ label: "Корпусная", href: "/korpusnaya/" }, { label: "Комоды", href: "/komody/" }, { label: product.name }]}>
      <ProductDetail
        product={product}
        categoryHref="/komody/"
        categoryLabel="Все комоды"
        eyebrow="Корпусная мебель"
        related={related}
      />
      <TriptychShowcase
        eyebrow="Материалы и цвета"
        description="Актуальные декоры на берёзовом и ЛДСП-основании. Подберём цвет и фактуру под интерьер."
        cta={{ label: "Подобрать материал", href: "/contacts/" }}
        panels={[
          { image: "/images/materials/oak-sonoma.jpg",  label: "Дуб сонома",    meta: "Древесная фактура в современном исполнении", href: "/contacts/" },
          { image: "/images/materials/white-matte.jpg", label: "Белый матовый", meta: "Универсальное решение для светлых интерьеров", href: "/contacts/" },
          { image: "/images/materials/anthracite.jpg",  label: "Антрацит",      meta: "Выразительный акцент для современных пространств", href: "/contacts/" },
        ]}
      />
    </PageShell>
  );
}
