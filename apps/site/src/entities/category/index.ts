import type { ProductCategory } from "@/entities/product";

export interface CategoryConfig {
  slug: string;
  title: string;
  eyebrow: string;
  description: string;
  source: { type: "category"; key: ProductCategory } | {
    type: "cabinet-sub";
    key: "komody" | "stoly" | "stelazhi" | "shkafy" | "spalnya";
  };
}

export const CATEGORIES: CategoryConfig[] = [
  {
    slug: "kresla",
    title: "Театральные и зрительские кресла",
    eyebrow: "Кресла «Исток-мебель»",
    description:
      "Кресла для театров, домов культуры, концертных залов. Поставки по госзаказу с 2001 года.",
    source: { type: "category", key: "chairs" },
  },
  {
    slug: "komody",
    title: "Комоды",
    eyebrow: "Корпусная мебель",
    description: "Комоды с ящиками и дверцами под индивидуальные размеры.",
    source: { type: "cabinet-sub", key: "komody" },
  },
  {
    slug: "stoly",
    title: "Столы",
    eyebrow: "Корпусная мебель",
    description: "Обеденные, журнальные, рабочие столы.",
    source: { type: "cabinet-sub", key: "stoly" },
  },
  {
    slug: "stelazhi",
    title: "Стеллажи",
    eyebrow: "Корпусная мебель",
    description: "Открытые стеллажи для гостиной, офиса, библиотек.",
    source: { type: "cabinet-sub", key: "stelazhi" },
  },
  {
    slug: "shkafy",
    title: "Шкафы",
    eyebrow: "Корпусная мебель",
    description: "Распашные и купе. Под индивидуальные размеры.",
    source: { type: "cabinet-sub", key: "shkafy" },
  },
  {
    slug: "spalnya",
    title: "Мебель для спальни",
    eyebrow: "Мебель для спальни",
    description: "Комоды, тумбы, тахты и шкафы из МДФ — современный дизайн с панельными фасадами.",
    source: { type: "cabinet-sub", key: "spalnya" },
  },
];

export function getCategory(slug: string): CategoryConfig | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}
