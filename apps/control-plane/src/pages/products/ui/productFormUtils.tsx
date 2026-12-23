// Shared types, helpers and components for ProductEditPage / ProductCreatePage.
import type { ReactNode } from "react";
import type { ProductSize, PricingTier } from "@istok/pb-schemas";
import type { MediaItemValue } from "@istok/design-system";
import styles from "./ProductEditPage.module.scss";

// ── Constants ────────────────────────────────────────────────────
export const BADGE_OPTIONS = [
  { value: "", label: "Нет" },
  { value: "new", label: "Новинка" },
  { value: "hit", label: "Хит" },
  { value: "order-only", label: "Под заказ" },
];

export const BRAND_OPTIONS = [
  { value: "istok", label: "Исток-мебель" },
  { value: "elis", label: "ELIS" },
];

// ── Slug helper ──────────────────────────────────────────────────
const CYR: Record<string, string> = {
  а:"a",б:"b",в:"v",г:"g",д:"d",е:"e",ё:"yo",ж:"zh",з:"z",и:"i",
  й:"y",к:"k",л:"l",м:"m",н:"n",о:"o",п:"p",р:"r",с:"s",т:"t",
  у:"u",ф:"f",х:"kh",ц:"ts",ч:"ch",ш:"sh",щ:"shch",ъ:"",ы:"y",ь:"",
  э:"e",ю:"yu",я:"ya",
};
export function toSlug(s: string): string {
  return s.toLowerCase()
    .replace(/[а-яёА-ЯЁ]/g, (c) => CYR[c.toLowerCase()] ?? "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ── Form state types ─────────────────────────────────────────────
export interface SizeForm {
  slug: string;
  totalL: string; totalW: string; totalH: string;
  bedL: string; bedW: string;
}

export interface TierForm {
  slug: string;
  label: string;
  priceByn: string;
  description: string;
}

// ── Form converters ──────────────────────────────────────────────
export function sizesToForm(raw: unknown): SizeForm[] {
  if (!Array.isArray(raw)) return [];
  return (raw as ProductSize[]).map((s) => ({
    slug: s.slug ?? "",
    totalL: String(s.totalDimensions?.length ?? ""),
    totalW: String(s.totalDimensions?.width ?? ""),
    totalH: String(s.totalDimensions?.height ?? ""),
    bedL: s.bedDimensions ? String(s.bedDimensions.length) : "",
    bedW: s.bedDimensions ? String(s.bedDimensions.width) : "",
  }));
}

export function sizesFromForm(forms: SizeForm[]): ProductSize[] {
  return forms
    .filter((f) => f.slug && f.totalL && f.totalW && f.totalH)
    .map((f) => ({
      slug: f.slug.trim(),
      totalDimensions: {
        length: Number(f.totalL),
        width: Number(f.totalW),
        height: Number(f.totalH),
      },
      ...(f.bedL && f.bedW
        ? { bedDimensions: { length: Number(f.bedL), width: Number(f.bedW) } }
        : {}),
    }));
}

export function tiersToForm(raw: unknown): TierForm[] {
  if (!Array.isArray(raw)) return [];
  return (raw as PricingTier[]).map((t) => ({
    slug: t.slug ?? "",
    label: t.label ?? "",
    priceByn: String(t.priceByn ?? ""),
    description: t.description ?? "",
  }));
}

export function tiersFromForm(forms: TierForm[]): PricingTier[] {
  return forms
    .filter((f) => f.slug && f.label && f.priceByn)
    .map((f) => ({
      slug: f.slug.trim(),
      label: f.label.trim(),
      priceByn: Number(f.priceByn),
      ...(f.description.trim() ? { description: f.description.trim() } : {}),
    }));
}

export function rawToMediaItem(raw: unknown): MediaItemValue {
  const r = (raw ?? {}) as Record<string, unknown>;
  return {
    src: String(r["src"] ?? ""),
    alt: String(r["alt"] ?? ""),
    type: (r["type"] as "photo" | "render" | "diagram") ?? "photo",
  };
}

// ── Section nav types & component ───────────────────────────────
export type SectionId = "basic" | "category" | "attributes" | "sizes" | "media" | "content" | "photos";

export interface SectionState {
  id: SectionId;
  label: string;
  state: "empty" | "filled";
}

export function NavChip({
  section,
  active,
  onClick,
}: {
  section: SectionState;
  active: boolean;
  onClick: () => void;
  children?: ReactNode;
}) {
  return (
    <button
      type="button"
      className={styles.chip}
      data-state={section.state}
      data-active={active || undefined}
      onClick={onClick}
    >
      <span className={styles.chipDot} />
      {section.label}
    </button>
  );
}
