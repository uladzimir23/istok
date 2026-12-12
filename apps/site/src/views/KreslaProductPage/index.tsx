import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageShellServer as PageShell } from "@/shared/ui/PageShell";
import { ProductDetail } from "@/widgets/ProductDetail";
import { TriptychShowcase } from "@/widgets/TriptychShowcase";
import { getProductBySlug, getProductsByCategory } from "@/entities/product";

interface Params { slug: string; }

export function generateStaticParams(): Params[] {
  return getProductsByCategory("chairs").map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProductBySlug("chairs", slug);
  if (!p) return {};
  return { title: p.name, description: p.summary };
}

export default async function KresloPage({
  params,
}: { params: Promise<Params> }) {
  const { slug } = await params;
  const product = getProductBySlug("chairs", slug);
  if (!product) notFound();
  const related = getProductsByCategory("chairs")
    .filter((p) => p.slug !== product.slug)
    .map((p) => ({ product: p, href: `/kresla/${p.slug}/` }));
  return (
    <PageShell
      crumbs={[{ label: "Кресла", href: "/kresla/" }, { label: product.name }]}
    >
      <ProductDetail
        product={product}
        categoryHref="/kresla/"
        categoryLabel="Все кресла"
        eyebrow="B2B / Госзаказ"
        related={related}
      />
      <TriptychShowcase
        eyebrow="Материалы и отделка"
        description="Широкий выбор обивочных материалов, цветов и вариантов подлокотников. Подберём решение под ваш проект и бюджет."
        cta={{ label: "Подобрать комплектацию", href: "/contacts/" }}
        panels={[
          { image: "/images/materials/velvet-flock.jpg",  label: "Велюр и флок",    meta: "10+ цветов",             href: "/kresla/"   },
          { image: "/images/materials/armrest-wood.jpg",  label: "Подлокотники",    meta: "Дерево, пластик, металл", href: "/kresla/"   },
          { image: "/images/categories/chairs.jpg",       label: "Комплектация",    meta: "Нумерация, откидное сиденье", href: "/goszakaz/" },
        ]}
      />
    </PageShell>
  );
}
