import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import {
  Button,
  FieldRow,
  FormCard,
  FormField,
  Input,
  MediaItemInput,
  Repeater,
  Select,
  SideNavShell,
  Switch,
  TagInput,
  Textarea,
  toast,
  type MediaItemValue,
} from "@istok/design-system";
import type { ProductSection } from "@istok/pb-schemas";
import { createProduct } from "@/shared/lib/readers/products";
import { getCategories, getSubcategories } from "@/shared/lib/readers/categories";
import {
  BADGE_OPTIONS,
  BRAND_OPTIONS,
  NavChip,
  sizesFromForm,
  tiersFromForm,
  toSlug,
  type SizeForm,
  type TierForm,
  type SectionId,
  type SectionState,
} from "./productFormUtils";
import styles from "./ProductEditPage.module.scss";

export function ProductCreatePage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [searchParams] = useSearchParams();

  const { data: categoryList = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  const { data: subcategoryRaw = [] } = useQuery({
    queryKey: ["subcategories"],
    queryFn: getSubcategories,
  });
  const subcategoryList = [{ value: "", label: "Нет" }, ...subcategoryRaw];

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [brand, setBrand] = useState("istok");
  const [summary, setSummary] = useState("");
  const [priceByn, setPriceByn] = useState("");
  const [badge, setBadge] = useState("");
  const [category, setCategory] = useState(searchParams.get("category") ?? "");
  const [subcategory, setSubcategory] = useState(searchParams.get("subcategory") ?? "");
  const [published, setPublished] = useState(false);
  const [indexable, setIndexable] = useState(true);
  const [weight, setWeight] = useState("");
  const [materials, setMaterials] = useState<string[]>([]);
  const [options, setOptions] = useState<string[]>([]);
  const [colors, setColors] = useState<{ name: string; hex: string }[]>([]);
  const [sizes, setSizes] = useState<SizeForm[]>([]);
  const [hero, setHero] = useState<MediaItemValue>({ src: "", alt: "", type: "photo" });
  const [gallery, setGallery] = useState<MediaItemValue[]>([]);
  const [sectionsData, setSectionsData] = useState<ProductSection[]>([]);
  const [tiers, setTiers] = useState<TierForm[]>([]);

  // ── Section refs for scroll-to ────────────────────────────────
  const basicRef    = useRef<HTMLDivElement>(null);
  const categoryRef = useRef<HTMLDivElement>(null);
  const attrsRef    = useRef<HTMLDivElement>(null);
  const sizesRef    = useRef<HTMLDivElement>(null);
  const mediaRef    = useRef<HTMLDivElement>(null);
  const contentRef  = useRef<HTMLDivElement>(null);

  const sectionRefs: Record<SectionId, React.RefObject<HTMLDivElement | null>> = {
    basic: basicRef,
    category: categoryRef,
    attributes: attrsRef,
    sizes: sizesRef,
    media: mediaRef,
    content: contentRef,
    photos: { current: null },
  };

  const [activeSection, setActiveSection] = useState<SectionId>("basic");

  useEffect(() => {
    const root = document.querySelector("[data-layout-content]") as HTMLElement | null;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection((entry.target.getAttribute("data-section") ?? "basic") as SectionId);
          }
        }
      },
      { root, rootMargin: "-30% 0px -55% 0px", threshold: 0 },
    );
    Object.values(sectionRefs).forEach((ref) => {
      if (ref.current) observer.observe(ref.current);
    });
    return () => observer.disconnect();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scrollTo = (id: SectionId) => {
    sectionRefs[id]?.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const sections: SectionState[] = [
    { id: "basic",      label: "Основное",  state: name.trim() ? "filled" : "empty" },
    { id: "category",   label: "Категория", state: category ? "filled" : "empty" },
    { id: "attributes", label: "Атрибуты",  state: (materials.length > 0 || options.length > 0 || colors.length > 0 || weight) ? "filled" : "empty" },
    { id: "sizes",      label: "Размеры",   state: sizes.length > 0 ? "filled" : "empty" },
    { id: "media",      label: "Медиа",     state: (hero.src || gallery.length > 0) ? "filled" : "empty" },
    { id: "content",    label: "Контент",   state: (sectionsData.length > 0 || tiers.length > 0) ? "filled" : "empty" },
  ];

  const createMutation = useMutation({
    mutationFn: () => createProduct({
      name: name.trim() || "Новый товар",
      slug: slug.trim() || toSlug(name.trim()) || `product-${Date.now()}`,
      brand: (brand as "istok" | "elis") || "istok",
      summary: summary.trim() || undefined,
      priceByn: priceByn ? Number(priceByn) : null,
      badge: (badge as "new" | "hit" | "order-only") || null,
      category: (category as "chairs" | "cabinets" | "spalnya") || "chairs",
      subcategory: (subcategory as "komody" | "stoly" | "stelazhi" | "shkafy") || null,
      published,
      indexable,
      weight: weight && Number(weight) > 0 ? Number(weight) : undefined,
      materials,
      options,
      colors,
      sizes: sizesFromForm(sizes),
      gallery,
      hero,
      sections: sectionsData,
      pricingTiers: tiersFromForm(tiers),
      updatedAt: new Date().toISOString().split("T")[0],
    }),
    onSuccess: (id) => {
      qc.invalidateQueries({ queryKey: ["products"] });
      navigate(`/products/${id}`);
      toast.success("Товар создан");
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Неизвестная ошибка";
      toast.error(`Не удалось создать товар: ${msg}`);
    },
  });

  const saving = createMutation.isPending;

  return (
    <div className={styles.page}>
      <SideNavShell
        navWidth="auto"
        nav={
          <aside className={styles.nav}>
            <div className={styles.navMeta}>
              <div className={styles.metaRow}>
                <span className={styles.metaLabel}>Новый товар</span>
              </div>
            </div>
            <nav className={styles.navSections}>
              {sections.map((s) => (
                <NavChip
                  key={s.id}
                  section={s}
                  active={activeSection === s.id}
                  onClick={() => scrollTo(s.id)}
                />
              ))}
            </nav>
            <div className={styles.navActions}>
              <Button variant="ghost" size="sm" block onClick={() => navigate("/products")} disabled={saving}>
                Отмена
              </Button>
              <Button variant="primary" size="sm" block onClick={() => createMutation.mutate()} disabled={saving || !name.trim()}>
                {saving ? "…" : "Создать"}
              </Button>
            </div>
          </aside>
        }
      >
        <div className={styles.sections}>

          <div ref={basicRef} data-section="basic" className={styles.section}>
            <FormCard title="Основное">
              <FormField label="Название">
                <Input
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!slugTouched) setSlug(toSlug(e.target.value));
                  }}
                  autoFocus
                />
              </FormField>
              <FormField label="Slug">
                <Input
                  value={slug}
                  onChange={(e) => { setSlug(e.target.value); setSlugTouched(true); }}
                  placeholder="nazvanie-tovara"
                />
              </FormField>
              <FormField label="Аннотация">
                <Textarea
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  rows={3}
                  placeholder="До 220 символов"
                />
              </FormField>
              <FormField label="Цена, BYN">
                <Input
                  type="number"
                  value={priceByn}
                  onChange={(e) => setPriceByn(e.target.value)}
                  placeholder="Оставьте пустым если нет цены"
                />
              </FormField>
            </FormCard>
          </div>

          <div ref={categoryRef} data-section="category" className={styles.section}>
            <FormCard title="Категория и публикация">
              <FormField label="Бренд">
                <Select value={brand} onChange={setBrand} options={BRAND_OPTIONS} />
              </FormField>
              <FormField label="Категория">
                <Select value={category} onChange={setCategory} options={categoryList} />
              </FormField>
              {category === "cabinets" && (
                <FormField label="Подкатегория">
                  <Select value={subcategory} onChange={setSubcategory} options={subcategoryList} />
                </FormField>
              )}
              <FormField label="Бейдж">
                <Select value={badge} onChange={setBadge} options={BADGE_OPTIONS} />
              </FormField>
              <FormField label="Опубликован">
                <Switch checked={published} onChange={setPublished} />
              </FormField>
              <FormField label="Индексируется">
                <Switch checked={indexable} onChange={setIndexable} />
              </FormField>
            </FormCard>
          </div>

          <div ref={attrsRef} data-section="attributes" className={styles.section}>
            <FormCard title="Характеристики">
              <FormField label="Масса, кг">
                <Input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="Оставьте пустым если неизвестно"
                />
              </FormField>
            </FormCard>

            <FormCard title="Материалы">
              <TagInput
                value={materials}
                onChange={setMaterials}
                placeholder="ЛДСП — Enter чтобы добавить"
              />
            </FormCard>

            <FormCard title="Опции">
              <TagInput
                value={options}
                onChange={setOptions}
                placeholder="Антивандальная ткань — Enter чтобы добавить"
              />
            </FormCard>

            <FormCard title="Цвета">
              <Repeater<{ name: string; hex: string }>
                value={colors}
                onChange={setColors}
                newItem={() => ({ name: "", hex: "#888888" })}
                addLabel="+ Цвет"
                emptyLabel="Нет цветов"
                renderItem={(item, onChange) => (
                  <FieldRow>
                    <Input
                      value={item.name}
                      onChange={(e) => onChange({ ...item, name: e.target.value })}
                      placeholder="Дуб натуральный"
                    />
                    <div className={styles.colorPicker}>
                      <span className={styles.colorSwatch} style={{ background: item.hex }} />
                      <input
                        type="color"
                        className={styles.colorNative}
                        value={item.hex}
                        onChange={(e) => onChange({ ...item, hex: e.target.value })}
                        title="Выбрать цвет"
                      />
                    </div>
                    <Input
                      value={item.hex}
                      onChange={(e) => onChange({ ...item, hex: e.target.value })}
                      placeholder="#RRGGBB"
                      style={{ width: 90, flexShrink: 0 }}
                    />
                  </FieldRow>
                )}
              />
            </FormCard>
          </div>

          <div ref={sizesRef} data-section="sizes" className={styles.section}>
            <FormCard title="Размеры">
              <Repeater<SizeForm>
                value={sizes}
                onChange={setSizes}
                newItem={() => ({ slug: "", totalL: "", totalW: "", totalH: "", bedL: "", bedW: "" })}
                addLabel="+ Размер"
                emptyLabel="Нет размеров"
                renderItem={(item, onChange) => (
                  <>
                    <FormField label="Slug размера">
                      <Input
                        value={item.slug}
                        onChange={(e) => onChange({ ...item, slug: e.target.value })}
                        placeholder="140x200"
                      />
                    </FormField>
                    <FormField label="Габариты, мм (Д × Ш × В)">
                      <FieldRow>
                        <Input type="number" value={item.totalL} placeholder="Д"
                          onChange={(e) => onChange({ ...item, totalL: e.target.value })} />
                        <Input type="number" value={item.totalW} placeholder="Ш"
                          onChange={(e) => onChange({ ...item, totalW: e.target.value })} />
                        <Input type="number" value={item.totalH} placeholder="В"
                          onChange={(e) => onChange({ ...item, totalH: e.target.value })} />
                      </FieldRow>
                    </FormField>
                    <FormField label="Спальное место, мм (Д × Ш) — опционально">
                      <FieldRow>
                        <Input type="number" value={item.bedL} placeholder="Д"
                          onChange={(e) => onChange({ ...item, bedL: e.target.value })} />
                        <Input type="number" value={item.bedW} placeholder="Ш"
                          onChange={(e) => onChange({ ...item, bedW: e.target.value })} />
                      </FieldRow>
                    </FormField>
                  </>
                )}
              />
            </FormCard>
          </div>

          <div ref={mediaRef} data-section="media" className={styles.section}>
            <FormCard title="Главное изображение (hero)">
              <MediaItemInput value={hero} onChange={setHero} />
            </FormCard>

            <FormCard title="Галерея">
              <Repeater<MediaItemValue>
                value={gallery}
                onChange={setGallery}
                newItem={() => ({ src: "", alt: "", type: "photo" })}
                addLabel="+ Изображение"
                emptyLabel="Галерея пуста"
                renderItem={(item, onChange) => (
                  <MediaItemInput value={item} onChange={onChange} />
                )}
              />
            </FormCard>
          </div>

          <div ref={contentRef} data-section="content" className={styles.section}>
            <FormCard title="Разделы">
              <Repeater<ProductSection>
                value={sectionsData}
                onChange={setSectionsData}
                newItem={() => ({ title: "", body: "" })}
                addLabel="+ Раздел"
                emptyLabel="Нет разделов"
                renderItem={(item, onChange) => (
                  <>
                    <FormField label="Заголовок">
                      <Input
                        value={item.title}
                        onChange={(e) => onChange({ ...item, title: e.target.value })}
                        placeholder="О модели"
                      />
                    </FormField>
                    <FormField label="Текст">
                      <Textarea
                        value={item.body}
                        onChange={(e) => onChange({ ...item, body: e.target.value })}
                        rows={3}
                      />
                    </FormField>
                  </>
                )}
              />
            </FormCard>

            <FormCard title="Ценовые ступени">
              <Repeater<TierForm>
                value={tiers}
                onChange={setTiers}
                newItem={() => ({ slug: "", label: "", priceByn: "", description: "" })}
                addLabel="+ Ступень"
                emptyLabel="Нет ступеней"
                renderItem={(item, onChange) => (
                  <>
                    <FieldRow>
                      <FormField label="Slug">
                        <Input value={item.slug} placeholder="base"
                          onChange={(e) => onChange({ ...item, slug: e.target.value })} />
                      </FormField>
                      <FormField label="Название">
                        <Input value={item.label} placeholder="Базовая"
                          onChange={(e) => onChange({ ...item, label: e.target.value })} />
                      </FormField>
                      <FormField label="Цена, BYN">
                        <Input type="number" value={item.priceByn}
                          onChange={(e) => onChange({ ...item, priceByn: e.target.value })} />
                      </FormField>
                    </FieldRow>
                    <FormField label="Описание">
                      <Input value={item.description} placeholder="опционально"
                        onChange={(e) => onChange({ ...item, description: e.target.value })} />
                    </FormField>
                  </>
                )}
              />
            </FormCard>
          </div>

        </div>
      </SideNavShell>
    </div>
  );
}
