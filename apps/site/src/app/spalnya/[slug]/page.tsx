import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageShell } from "@/shared/ui/PageShell";
import { ProductDetail } from "@/widgets/ProductDetail";
import { getCabinetBySubAndSlug, getCabinetsBySub } from "@/entities/product";

interface Params { slug: string; }

export function generateStaticParams(): Params[] {
  return getCabinetsBySub("spalnya").map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getCabinetBySubAndSlug("spalnya", slug);
  if (!p) return {};
  return { title: p.name, description: p.summary };
}

export default async function SpalnyaProductPage({
  params,
}: { params: Promise<Params> }) {
  const { slug } = await params;
  const product = getCabinetBySubAndSlug("spalnya", slug);
  if (!product) notFound();
  const related = getCabinetsBySub("spalnya")
    .filter((p) => p.slug !== product.slug)
    .map((p) => ({ product: p, href: `/spalnya/${p.slug}/` }));
  return (
    <PageShell crumbs={[{ label: "Мебель для спальни", href: "/spalnya/" }, { label: product.name }]}>
      <ProductDetail
        product={product}
        categoryHref="/spalnya/"
        categoryLabel="Вся мебель для спальни"
        eyebrow="Мебель для спальни"
        related={related}
      />
    </PageShell>
  );
}
