import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Button,
  Callout,
  DropZone,
  FieldRow,
  FormCard,
  FormField,
  Input,
  MediaItemInput,
  Repeater,
  Select,
  SideNavShell,
  Spinner,
  Switch,
  TagInput,
  Textarea,
  toast,
  type MediaItemValue,
} from "@istok/design-system";
import type { ProductSection } from "@istok/pb-schemas";
import { PhotoGrid } from "@/shared/ui/PhotoGrid";
import {
  getProduct,
  updateProduct,
  uploadProductPhotos,
} from "@/shared/lib/readers/products";
import { getCategories, getSubcategories } from "@/shared/lib/readers/categories";
import {
  BADGE_OPTIONS,
  BRAND_OPTIONS,
  NavChip,
  rawToMediaItem,
  sizesToForm,
  sizesFromForm,
  tiersToForm,
  tiersFromForm,
  type SizeForm,
  type TierForm,
  type SectionId,
  type SectionState,
} from "./productFormUtils";
import styles from "./ProductEditPage.module.scss";

export function ProductEditPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: row, isLoading, error } = useQuery({
    queryKey: ["products", id],
    queryFn: () => getProduct(id!),
    enabled: !!id,
  });

  const { data: categoryList = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  const { data: subcategoryRaw = [] } = useQuery({
    queryKey: ["subcategories"],
    queryFn: getSubcategories,
  });
  const subcategoryList = [{ value: "", label: "Нет" }, ...subcategoryRaw];

  const r = row?.raw;

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [brand, setBrand] = useState("istok");
  const [summary, setSummary] = useState("");
  const [priceByn, setPriceByn] = useState("");
  const [badge, setBadge] = useState("");
  const [category, setCategory] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [published, setPublished] = useState(true);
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

  useEffect(() => {
    if (!r) return;
    setName(String(r["name"] ?? ""));
    setSlug(String(r["slug"] ?? ""));
    setBrand(String(r["brand"] ?? "istok"));
    setSummary(String(r["summary"] ?? ""));
    setPriceByn(r["priceByn"] ? String(r["priceByn"]) : "");
    setBadge(String(r["badge"] ?? ""));
    setCategory(String(r["category"] ?? ""));
    setSubcategory(String(r["subcategory"] ?? ""));
    setPublished(Boolean(r["published"] ?? true));
    setIndexable(Boolean(r["indexable"] ?? true));
    setWeight(r["weight"] ? String(r["weight"]) : "");
    setMaterials((r["materials"] as string[]) ?? []);
    setOptions((r["options"] as string[]) ?? []);
    setColors((r["colors"] as { name: string; hex: string }[]) ?? []);
    setSizes(sizesToForm(r["sizes"]));
    setHero(rawToMediaItem(r["hero"]));
    setGallery(((r["gallery"] as unknown[]) ?? []).map(rawToMediaItem));
    setSectionsData(((r["sections"] as ProductSection[]) ?? []).map((s) => ({ title: s.title, body: s.body })));
    setTiers(tiersToForm(r["pricingTiers"]));
  }, [r]);

  // ── Section refs for scroll-to ──────────────────────────────────────
  const basicRef    = useRef<HTMLDivElement>(null);
  const categoryRef = useRef<HTMLDivElement>(null);
  const attrsRef    = useRef<HTMLDivElement>(null);
  const sizesRef    = useRef<HTMLDivElement>(null);
  const mediaRef    = useRef<HTMLDivElement>(null);
  const contentRef  = useRef<HTMLDivElement>(null);
  const photosRef   = useRef<HTMLDivElement>(null);

  const sectionRefs: Record<SectionId, React.RefObject<HTMLDivElement | null>> = {
    basic: basicRef,
    category: categoryRef,
    attributes: attrsRef,
    sizes: sizesRef,
    media: mediaRef,
    content: contentRef,
    photos: photosRef,
  };

  const [activeSection, setActiveSection] = useState<SectionId>("basic");

  // Scroll-spy
  useEffect(() => {
    if (!r) return;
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
  }, [!!r]);

  const scrollTo = (id: SectionId) => {
    sectionRefs[id]?.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // ── Section fill state ──────────────────────────────────────────────
  const photos = (r?.["photos"] as string[]) ?? [];

  const sections: SectionState[] = [
    { id: "basic",      label: "Основное",   state: name.trim() ? "filled" : "empty" },
    { id: "category",   label: "Категория",  state: category ? "filled" : "empty" },
    { id: "attributes", label: "Атрибуты",   state: (materials.length > 0 || options.length > 0 || colors.length > 0 || weight) ? "filled" : "empty" },
    { id: "sizes",      label: "Размеры",    state: sizes.length > 0 ? "filled" : "empty" },
    { id: "media",      label: "Медиа",      state: (hero.src || gallery.length > 0) ? "filled" : "empty" },
    { id: "content",    label: "Контент",    state: (sectionsData.length > 0 || tiers.length > 0) ? "filled" : "empty" },
    { id: "photos",     label: "Фото",       state: photos.length > 0 ? "filled" : "empty" },
  ];

  // ── Mutations ───────────────────────────────────────────────────────
  const saveMutation = useMutation({
    mutationFn: () =>
      updateProduct(String(r!["id"]), {
        name: name.trim() || undefined,
        slug: slug.trim() || undefined,
        brand: (brand as "istok" | "elis") || "istok",
        summary: summary.trim() || undefined,
        priceByn: priceByn ? Number(priceByn) : null,
        badge: (badge as "new" | "hit" | "order-only") || null,
        category: (category as "chairs" | "cabinets" | "spalnya") || undefined,
        subcategory: (subcategory as "komody" | "stoly" | "stelazhi" | "shkafy") || null,
        published,
        indexable,
        weight: weight && Number(weight) > 0 ? Number(weight) : undefined,
        materials,
        options,
        colors,
        sizes: sizesFromForm(sizes),
        gallery,
        hero: hero.src ? hero : null,
        sections: sectionsData,
        pricingTiers: tiersFromForm(tiers),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["products", id] });
      toast.success("Сохранено");
      navigate("/products");
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Неизвестная ошибка";
      toast.error(`Не удалось сохранить: ${msg}`);
    },
  });

  const uploadMutation = useMutation({
    mutationFn: (files: File[]) => uploadProductPhotos(String(r!["id"]), files),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products", id] });
      toast.success("Фото загружено");
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Неизвестная ошибка";
      toast.error(`Ошибка загрузки фото: ${msg}`);
    },
  });

  if (isLoading) return <Spinner size="lg" />;
  if (error || !row || !r) {
    return (
      <Callout variant="danger" label="Не удалось загрузить товар">
        {String(error ?? "Запись не найдена")}
      </Callout>
    );
  }

  const pbUrl = import.meta.env.VITE_PB_URL ?? "http://localhost:8090";
  const saving = saveMutation.isPending;

  return (
    <div className={styles.page}>
      {row.errors.length > 0 && (
        <Callout variant="warn" label="Ошибки валидации">
          {row.errors.join(" · ")}
        </Callout>
      )}

      <SideNavShell
        navWidth="auto"
        nav={
          <aside className={styles.nav}>
            <div className={styles.navMeta}>
              <div className={styles.metaRow}>
                <span className={styles.metaLabel}>Обновлён</span>
                <span className={styles.metaMono}>
                  {r["updated"] ? new Date(String(r["updated"])).toLocaleDateString("ru-RU") : "—"}
                </span>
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
              <Button variant="primary" size="sm" block onClick={() => saveMutation.mutate()} disabled={saving}>
                {saving ? "…" : "Сохранить"}
              </Button>
            </div>
          </aside>
        }
      >
        <div className={styles.sections}>

          <div ref={basicRef} data-section="basic" className={styles.section}>
            <FormCard title="Основное">
              <FormField label="Название">
                <Input value={name} onChange={(e) => setName(e.target.value)} />
              </FormField>
              <FormField label="Slug">
                <Input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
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

          {/* ── Sizes ────────────────────────────────────── */}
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

          {/* ── Media ────────────────────────────────────── */}
          <div ref={mediaRef} data-section="media" className={styles.section}>
            <FormCard title="Главное изображение (hero)">
              <MediaItemInput
                value={hero}
                onChange={setHero}
                thumbUrl={hero.src ? `${pbUrl}/api/files/products/${r["id"]}/${hero.src}?thumb=80x80` : undefined}
              />
            </FormCard>

            <FormCard title="Галерея">
              <Repeater<MediaItemValue>
                value={gallery}
                onChange={setGallery}
                newItem={() => ({ src: "", alt: "", type: "photo" })}
                addLabel="+ Изображение"
                emptyLabel="Галерея пуста"
                renderItem={(item, onChange) => (
                  <MediaItemInput
                    value={item}
                    onChange={onChange}
                    thumbUrl={item.src ? `${pbUrl}/api/files/products/${r["id"]}/${item.src}?thumb=80x80` : undefined}
                  />
                )}
              />
            </FormCard>
          </div>

          {/* ── Content ──────────────────────────────────── */}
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

          <div ref={photosRef} data-section="photos" className={styles.section}>
            <FormCard title="Фотографии">
              {photos.length > 0 && (
                <PhotoGrid
                  photos={photos}
                  getUrl={(f) => `${pbUrl}/api/files/products/${r["id"]}/${f}?thumb=120x120`}
                />
              )}
              <DropZone
                accept="image/*"
                multiple
                onFiles={(files) => uploadMutation.mutate(Array.from(files))}
                title={uploadMutation.isPending ? "Загрузка…" : "Добавить фото"}
                browseLabel="или выберите файл"
              />
            </FormCard>
          </div>

        </div>
      </SideNavShell>
    </div>
  );
}
