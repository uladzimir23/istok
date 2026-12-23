import { pb } from "../pb";

export interface CategoryMeta {
  value: string;
  label: string;
}

const LABEL_MAP: Record<string, string> = {
  chairs: "Кресла",
  cabinets: "Корпусная",
  spalnya: "Спальня",
};

const SUBCAT_LABEL_MAP: Record<string, string> = {
  komody: "Комоды",
  stoly: "Столы",
  stelazhi: "Стеллажи",
  shkafy: "Шкафы",
};

function toLabel(value: string): string {
  return LABEL_MAP[value] ?? value.charAt(0).toUpperCase() + value.slice(1).replace(/[-_]/g, " ");
}

function toSubLabel(value: string): string {
  return SUBCAT_LABEL_MAP[value] ?? value.charAt(0).toUpperCase() + value.slice(1).replace(/[-_]/g, " ");
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function colApi() { return (pb as any).collections; }

export async function getCategories(): Promise<CategoryMeta[]> {
  const col = await colApi().getOne("products");
  const catField = (col.fields as { name: string; values?: string[] }[])
    .find((f) => f.name === "category");
  return (catField?.values ?? []).map((v) => ({ value: v, label: toLabel(v) }));
}

export async function addCategory(value: string): Promise<void> {
  const col = await colApi().getOne("products");
  const fields = (col.fields as { name: string; values?: string[] }[]).map((f) => {
    if (f.name === "category") return { ...f, values: [...(f.values ?? []), value] };
    return f;
  });
  await colApi().update("products", { fields });
}

export async function removeCategory(value: string): Promise<void> {
  const col = await colApi().getOne("products");
  const fields = (col.fields as { name: string; values?: string[] }[]).map((f) => {
    if (f.name === "category") return { ...f, values: (f.values ?? []).filter((v) => v !== value) };
    return f;
  });
  await colApi().update("products", { fields });
}

// ── Subcategories ─────────────────────────────────────────────────

export async function getSubcategories(): Promise<CategoryMeta[]> {
  const col = await colApi().getOne("products");
  const field = (col.fields as { name: string; values?: string[] }[])
    .find((f) => f.name === "subcategory");
  return (field?.values ?? []).map((v) => ({ value: v, label: toSubLabel(v) }));
}

export async function addSubcategory(value: string): Promise<void> {
  const col = await colApi().getOne("products");
  const fields = (col.fields as { name: string; values?: string[] }[]).map((f) => {
    if (f.name === "subcategory") return { ...f, values: [...(f.values ?? []), value] };
    return f;
  });
  await colApi().update("products", { fields });
}

export async function removeSubcategory(value: string): Promise<void> {
  const col = await colApi().getOne("products");
  const fields = (col.fields as { name: string; values?: string[] }[]).map((f) => {
    if (f.name === "subcategory") return { ...f, values: (f.values ?? []).filter((v) => v !== value) };
    return f;
  });
  await colApi().update("products", { fields });
}
