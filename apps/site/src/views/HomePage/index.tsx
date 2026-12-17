import { PageShellServer as PageShell } from "@/shared/ui/PageShell";
import { HeroPageBanner } from "@/widgets/Hero/variants/HeroPageBanner";
import { TriptychShowcase } from "@/widgets/TriptychShowcase";
import {
  CollectionSwitcher,
  type CollectionItem,
  type CollectionGroup,
} from "@/widgets/CollectionSwitcher";
import { GovClients } from "@/widgets/GovClients";
import { ProjectsTeaser } from "@/widgets/ProjectsTeaser";
import { Certificates } from "@/widgets/Certificates";
import { FAQ } from "@/widgets/FAQ";
import { CTABand } from "@/widgets/CTABand";
import { SectionDivider } from "@/widgets/SectionDivider";
import {
  getProductsByCategory,
  getCabinetSubCategory,
  type CabinetSubCategory,
} from "@/entities/product";
import type { Product } from "@/entities/product";
import { getAllProjects } from "@/entities/project";

const CABINET_SUB_ORDER: CabinetSubCategory[] = ["komody", "stoly", "stelazhi", "shkafy"];
const CABINET_SUB_LABEL: Record<CabinetSubCategory, string> = {
  komody: "Комоды",
  stoly: "Столы",
  stelazhi: "Стеллажи",
  shkafy: "Шкафы",
};

function toChairItem(p: Product): CollectionItem {
  return {
    slug: p.slug,
    name: p.name,
    shortLabel: p.name.replace("Кресло ", ""),
    description: p.summary,
    priceLabel: p.priceByn ? `от ${p.priceByn} BYN` : undefined,
    hero: p.hero.src,
    thumb: p.hero.src,
    href: `/kresla/${p.slug}/`,
    gallery: p.gallery,
    pricingTiers: p.pricingTiers.map(t => ({ slug: t.slug, label: t.label, priceByn: t.priceByn })),
    options: p.options,
  };
}

function toSpalnyaItem(p: Product): CollectionItem {
  return {
    slug: p.slug,
    name: p.name,
    shortLabel: p.name.split(" ")[0].toUpperCase(),
    description: p.summary,
    hero: p.hero.src,
    thumb: p.hero.src,
    href: `/spalnya/${p.slug}/`,
    gallery: p.gallery,
    priceLabel: p.priceByn ? `от ${p.priceByn} BYN` : undefined,
    pricingTiers: p.pricingTiers.map(t => ({ slug: t.slug, label: t.label, priceByn: t.priceByn })),
    options: p.options,
  };
}

function toCabinetItem(p: Product, sub: CabinetSubCategory, indexInSub: number): CollectionItem {
  return {
    slug: p.slug,
    // Короткий лейбл chip'а — просто порядковый номер в группе
    // (типа «01», «02»). Подкатегория уже видна в верхнем tab'е.
    shortLabel: String(indexInSub + 1).padStart(2, "0"),
    name: p.name,
    description: p.summary,
    hero: p.hero.src,
    thumb: p.hero.src,
    href: `/${sub}/${p.slug}/`,
    gallery: p.gallery,
    priceLabel: p.priceByn ? `от ${p.priceByn} BYN` : undefined,
    pricingTiers: p.pricingTiers.map(t => ({ slug: t.slug, label: t.label, priceByn: t.priceByn })),
    options: p.options,
  };
}

function buildCabinetGroups(products: Product[]): CollectionGroup[] {
  const buckets: Record<CabinetSubCategory, Product[]> = {
    komody: [], stoly: [], stelazhi: [], shkafy: [],
  };
  for (const p of products) {
    const sub = getCabinetSubCategory(p);
    if (sub) buckets[sub].push(p);
  }
  return CABINET_SUB_ORDER.map((sub) => ({
    key: sub,
    label: CABINET_SUB_LABEL[sub],
    items: buckets[sub].map((p, i) => toCabinetItem(p, sub, i)),
  })).filter((g) => g.items.length > 0);
}

export default function Home() {
  const chairs = getProductsByCategory("chairs").map(toChairItem);
  const spalnya = getProductsByCategory("spalnya").map(toSpalnyaItem);
  const cabinetGroups = buildCabinetGroups(getProductsByCategory("cabinets"));
  const cabinetCount = cabinetGroups.reduce((sum, g) => sum + g.items.length, 0);

  return (
    <PageShell>
      <HeroPageBanner />
      <TriptychShowcase
        eyebrow="Каталог продукции"
        description={`${chairs.length} моделей кресел · ${cabinetCount} корпусных · ${spalnya.length} коллекции спальни`}
        cta={{ label: "Смотреть каталог", href: "/katalog/" }}
        panels={[
          {
            image: "/images/categories/chairs-woman.jpg",
            label: "Театральные кресла",
            meta: `${chairs.length} моделей`,
            href: "/kresla/",
          },
          {
            image: "/images/categories/korpusnaya-hero.webp",
            label: "Корпусная мебель",
            meta: `${cabinetCount} позиций`,
            href: "/korpusnaya/",
          },
          {
            image: "/images/catalog/spalnya/takhta.jpg",
            label: "Мебель для спальни",
            meta: `${spalnya.length} коллекций`,
            href: "/spalnya/",
          },
        ]}
      />
      <GovClients />
      <SectionDivider />
      <CollectionSwitcher
        eyebrow="Коллекция · 2026"
        title="ТЕАТРАЛЬНЫЕ КРЕСЛА"
        items={chairs}
        defaultSlug="m3-1"
        catalogHref="/kresla/"
        catalogLabel="Все кресла"
        withAmbient
      />
      <SectionDivider />
      <CollectionSwitcher
        eyebrow="Берёза + ЛДСП 18мм"
        title="КОРПУСНАЯ МЕБЕЛЬ"
        groups={cabinetGroups}
        catalogHref="/korpusnaya/"
        catalogLabel="Вся корпусная"
        withAmbient
      />
      <SectionDivider />
      <CollectionSwitcher
        eyebrow="Мебель из МДФ"
        title="МЕБЕЛЬ ДЛЯ СПАЛЬНИ"
        items={spalnya}
        catalogHref="/spalnya/"
        catalogLabel="Вся спальня"
        withAmbient
      />
      <SectionDivider />
      <ProjectsTeaser projects={getAllProjects()} />
      <SectionDivider />
      <Certificates />
      <SectionDivider />
      <FAQ />
      <SectionDivider />
      <CTABand />
    </PageShell>
  );
}
