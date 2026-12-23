import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useMatch, Outlet } from "react-router";
import {
  Badge,
  Button,
  Callout,
  Chip,
  HiChevronDown,
  HiChevronUp,
  HiCopy,
  HiGlobe,
  HiLink,
  Input,
  Spinner,
  confirm,
  toast,
} from "@istok/design-system";
import { PageHeader } from "@/widgets/page-header";
import { Hero } from "@/shared/ui/Hero";
import {
  getProducts,
  createProduct,
  deleteProduct,
  type ProductRow,
} from "@/shared/lib/readers/products";
import {
  getCategories,
  addCategory,
  removeCategory,
  getSubcategories,
  addSubcategory,
  removeSubcategory,
  type CategoryMeta,
} from "@/shared/lib/readers/categories";
import styles from "./ProductsPage.module.scss";

// ── Site URL helpers ──────────────────────────────────────────────
const SITE_BASE = "https://istokmebel.by";

// cabinets → product lives at /{subcategory}/{slug}, not /cabinets/{slug}
const SITE_CAT_PATH: Record<string, string> = {
  chairs: "kresla",
  spalnya: "spalnya",
};

function productSiteUrl(category: string, subcategory: string, slug: string): string {
  if (category === "cabinets") {
    // subcategory is the route segment (komody, stoly, stelazhi, shkafy)
    const seg = subcategory || "korpusnaya";
    return `${SITE_BASE}/${seg}/${slug}`;
  }
  return `${SITE_BASE}/${SITE_CAT_PATH[category] ?? category}/${slug}`;
}



// ── Scroll-fade + arrow wrapper ───────────────────────────────────
// Uses mask-image on the scroll container itself (no color overlay — works
// correctly with frosted-glass backdrop-filter). Same pattern as site's CategoryNav.
function FadeList({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ top: false, bottom: false });

  const check = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdge({
      top: el.scrollTop > 4,
      bottom: el.scrollTop + el.clientHeight < el.scrollHeight - 4,
    });
  }, []);

  useEffect(() => {
    let raf = requestAnimationFrame(check);
    const el = ref.current;
    el?.addEventListener("scroll", check, { passive: true });
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(check);
    });
    if (el) ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      el?.removeEventListener("scroll", check);
      ro.disconnect();
    };
  }, [check]);

  const scrollBy = (dir: "up" | "down") => {
    ref.current?.scrollBy({ top: dir === "down" ? 120 : -120, behavior: "smooth" });
  };

  // mask-image applied directly to the scroll container — no color mismatch with frosted bg
  let mask = "";
  if (edge.top && edge.bottom) {
    mask = "linear-gradient(to bottom, transparent 0%, black 36px, black calc(100% - 36px), transparent 100%)";
  } else if (edge.top) {
    mask = "linear-gradient(to bottom, transparent 0%, black 36px)";
  } else if (edge.bottom) {
    mask = "linear-gradient(to top, transparent 0%, black 36px)";
  }

  return (
    <div className={styles.fadeWrap}>
      <div
        ref={ref}
        className={styles.navList}
        onScroll={check}
        style={mask ? { maskImage: mask, WebkitMaskImage: mask } : undefined}
      >
        {children}
      </div>
      {edge.top && (
        <button
          type="button"
          className={`${styles.scrollArrow} ${styles.scrollArrowUp}`}
          onClick={() => scrollBy("up")}
          tabIndex={-1}
          aria-hidden="true"
        >
          <HiChevronUp size={10} />
        </button>
      )}
      {edge.bottom && (
        <button
          type="button"
          className={`${styles.scrollArrow} ${styles.scrollArrowDown}`}
          onClick={() => scrollBy("down")}
          tabIndex={-1}
          aria-hidden="true"
        >
          <HiChevronDown size={10} />
        </button>
      )}
    </div>
  );
}

// ── Product nav item ──────────────────────────────────────────────
function ProdItem({
  row,
  selected,
  onClick,
}: {
  row: ProductRow;
  selected: boolean;
  onClick: () => void;
}) {
  const hasErrors = row.errors.length > 0;
  const published = Boolean(row.raw["published"]);
  const price = row.raw["priceByn"];
  const dotState = hasErrors ? "error" : published ? "ok" : "draft";

  return (
    <button
      type="button"
      className={styles.prodItem}
      data-active={selected || undefined}
      onClick={onClick}
    >
      <span className={styles.prodDot} data-state={dotState} />
      <span className={styles.prodInfo}>
        <span className={styles.prodName}>{String(row.raw["name"] ?? "—")}</span>
        <span className={styles.prodMeta}>
          <span className={styles.prodSlug}>{String(row.raw["slug"] ?? "")}</span>
          {price != null && price !== "" && (
            <span className={styles.prodPrice}>
              {Number(price).toLocaleString("ru-RU")} BYN
            </span>
          )}
        </span>
      </span>
    </button>
  );
}

// ── Product hero card (shows when detail panel is open) ───────────
const BADGE_LABEL: Record<string, string> = {
  new: "Новинка",
  hit: "Хит",
  "order-only": "Под заказ",
};

function ProductHeroCard({
  row,
  catLabel,
  subcatLabel,
  onCopyLink,
  onDuplicate,
}: {
  row: ProductRow;
  catLabel: string;
  subcatLabel?: string;
  onCopyLink: () => void;
  onDuplicate: () => void;
}) {
  const r = row.raw;
  const pbUrl = import.meta.env.VITE_PB_URL ?? "http://localhost:8090";
  const photos = (r["photos"] as string[] | undefined) ?? [];
  const thumbUrl = photos.length > 0
    ? `${pbUrl}/api/files/products/${r["id"]}/${photos[0]}?thumb=200x200`
    : null;
  const price = r["priceByn"];
  const badgeKey = String(r["badge"] ?? "");

  return (
    <div className={styles.productHero}>
      <div className={styles.productHeroBody}>
        <div className={styles.productHeroEyebrow}>
          {catLabel}
          {subcatLabel && <> · {subcatLabel}</>}
        </div>
        <h2 className={styles.productHeroName}>{String(r["name"] ?? "—")}</h2>
        <div className={styles.productHeroMeta}>
          <span className={styles.productHeroSlug}>{String(r["slug"] ?? "")}</span>
          {badgeKey && BADGE_LABEL[badgeKey] && (
            <Badge variant="ok">{BADGE_LABEL[badgeKey]}</Badge>
          )}
          <Badge variant={r["published"] ? "ok" : "warn"}>
            {r["published"] ? "Опубликован" : "Черновик"}
          </Badge>
          {row.errors.length > 0 && (
            <span title={row.errors.join(" · ")}>
              <Badge variant="danger">{row.errors.length} ошибок</Badge>
            </span>
          )}
        </div>
        <div className={styles.productHeroActions}>
          <a
            href={productSiteUrl(String(r["category"] ?? ""), String(r["subcategory"] ?? ""), String(r["slug"] ?? ""))}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.heroActionBtn}
            title="Открыть на сайте"
          >
            <HiGlobe size={14} />
          </a>
          <button type="button" className={styles.heroActionBtn} title="Скопировать ссылку" onClick={onCopyLink}>
            <HiLink size={14} />
          </button>
          <button type="button" className={styles.heroActionBtn} title="Дублировать товар" onClick={onDuplicate}>
            <HiCopy size={14} />
          </button>
        </div>
      </div>

      <div className={styles.productHeroRight}>
        {price != null && price !== "" && (
          <span className={styles.productHeroPrice}>
            {Number(price).toLocaleString("ru-RU")} BYN
          </span>
        )}
        {thumbUrl ? (
          <img
            src={thumbUrl}
            className={styles.productHeroThumb}
            alt={String(r["name"] ?? "")}
          />
        ) : (
          <div className={styles.productHeroThumbEmpty} aria-hidden="true" />
        )}
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────
export function ProductsPage() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const detailMatch = useMatch("/products/:id");
  const createMatch = useMatch("/products/new");
  const activeId = detailMatch?.params?.id ?? null;
  const isCreating = createMatch !== null;

  // ── Selection state ───────────────────────────────────────────────
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);

  // ── Add-category inline form ──────────────────────────────────────
  const [addingCat, setAddingCat] = useState(false);
  const [newCatValue, setNewCatValue] = useState("");

  // ── Add-subcategory inline form (per-category) ───────────────────
  const [addingSubcatForCat, setAddingSubcatForCat] = useState<string | null>(null);
  const [newSubcatValue, setNewSubcatValue] = useState("");
  // Track subcats added in this session per category (newly added have 0 products)
  const [localSubcats, setLocalSubcats] = useState<Record<string, string[]>>({});


  // ── Collapsed subcategory groups ──────────────────────────────────
  const [collapsedCats, setCollapsedCats] = useState<Set<string>>(new Set());
  const toggleCollapse = (catValue: string) =>
    setCollapsedCats((prev) => {
      const next = new Set(prev);
      if (next.has(catValue)) next.delete(catValue);
      else next.add(catValue);
      return next;
    });

  // ── Dynamic panel max-height (adjusts for initial Hero offset) ───
  // Callback ref: fires immediately when element mounts/unmounts (unlike useRef)
  const [navPanelsEl, setNavPanelsEl] = useState<HTMLDivElement | null>(null);
  const navPanelsCbRef = useCallback((el: HTMLDivElement | null) => setNavPanelsEl(el), []);

  const applyPanelH = useCallback((el: HTMLDivElement) => {
    const { top } = el.getBoundingClientRect();
    el.style.setProperty('--panel-max-h', `calc(100dvh - ${top}px - 24px)`);
  }, []);

  // useLayoutEffect: runs synchronously after DOM mutation, before paint → no flash
  useLayoutEffect(() => {
    if (!navPanelsEl) return;
    applyPanelH(navPanelsEl);
    const onScroll = () => applyPanelH(navPanelsEl);
    document.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      document.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onScroll);
    };
  }, [navPanelsEl, applyPanelH]);

  // ── Queries ───────────────────────────────────────────────────────
  const { data, isLoading, error } = useQuery({
    queryKey: ["products"],
    queryFn: getProducts,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });

  const { data: subcategories = [] } = useQuery({
    queryKey: ["subcategories"],
    queryFn: getSubcategories,
  });

  // ── Category mutations ────────────────────────────────────────────
  const addCatMutation = useMutation({
    mutationFn: addCategory,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["categories"] });
      toast.success("Категория добавлена");
      setAddingCat(false);
      setNewCatValue("");
    },
    onError: () => toast.error("Не удалось добавить категорию"),
  });

  const removeCatMutation = useMutation({
    mutationFn: removeCategory,
    onSuccess: (_, removed) => {
      qc.invalidateQueries({ queryKey: ["categories"] });
      if (selectedCategory === removed) { setSelectedCategory(null); setSelectedSubcategory(null); }
      toast.success("Категория удалена");
    },
    onError: () => toast.error("Не удалось удалить категорию"),
  });

  // ── Subcategory mutations ─────────────────────────────────────────
  const addSubcatMutation = useMutation({
    mutationFn: addSubcategory,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["subcategories"] });
      toast.success("Подкатегория добавлена");
      if (addingSubcatForCat) {
        const v = newSubcatValue.trim().toLowerCase().replace(/\s+/g, "_");
        setLocalSubcats((prev) => ({
          ...prev,
          [addingSubcatForCat]: [...(prev[addingSubcatForCat] ?? []), v],
        }));
      }
      setAddingSubcatForCat(null);
      setNewSubcatValue("");
    },
    onError: () => toast.error("Не удалось добавить подкатегорию"),
  });

  const removeSubcatMutation = useMutation({
    mutationFn: removeSubcategory,
    onSuccess: (_, removed) => {
      qc.invalidateQueries({ queryKey: ["subcategories"] });
      if (selectedSubcategory === removed) setSelectedSubcategory(null);
      toast.success("Подкатегория удалена");
    },
    onError: () => toast.error("Не удалось удалить подкатегорию"),
  });

  // ── Product mutations ─────────────────────────────────────────────
  const duplicateMutation = useMutation({
    mutationFn: () => {
      const r = activeProduct!.raw;
      return createProduct({
        name: `${String(r["name"] ?? "Товар")} (копия)`,
        slug: `${String(r["slug"] ?? "product")}-copy`,
        brand: (r["brand"] as "istok" | "elis") ?? "istok",
        category: (r["category"] as "chairs" | "cabinets" | "spalnya") ?? "chairs",
        subcategory: (r["subcategory"] as "komody" | "stoly" | "stelazhi" | "shkafy" | null) ?? null,
        summary: String(r["summary"] ?? ""),
        priceByn: (r["priceByn"] as number) || null,
        badge: (r["badge"] as "new" | "hit" | "order-only") || null,
        published: false,
        indexable: Boolean(r["indexable"] ?? true),
        materials: (r["materials"] as string[]) ?? [],
        options: (r["options"] as string[]) ?? [],
        colors: (r["colors"] as { name: string; hex: string }[]) ?? [],
        // PB required fields — files aren't copied on duplicate, start fresh
        sizes: [],
        gallery: [],
        hero: { src: "", alt: "", type: "photo" },
        updatedAt: new Date().toISOString().split("T")[0],
      });
    },
    onSuccess: (id) => {
      qc.invalidateQueries({ queryKey: ["products"] });
      navigate(`/products/${id}`);
      toast.success("Товар скопирован");
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : "Неизвестная ошибка";
      toast.error(`Не удалось дублировать: ${msg}`);
    },
  });

  const handleCopyLink = () => {
    if (!activeProduct) return;
    const url = productSiteUrl(
      String(activeProduct.raw["category"] ?? ""),
      String(activeProduct.raw["subcategory"] ?? ""),
      String(activeProduct.raw["slug"] ?? ""),
    );
    navigator.clipboard.writeText(url);
    toast.success("Ссылка скопирована");
  };

  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: ["products"] });
      if (activeId === id) navigate("/products");
      toast.success("Товар удалён");
    },
    onError: () => toast.error("Не удалось удалить товар"),
  });

  // ── Counts ────────────────────────────────────────────────────────
  const catCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const row of data ?? []) {
      const cat = String(row.raw["category"] ?? "");
      if (cat) map[cat] = (map[cat] ?? 0) + 1;
    }
    return map;
  }, [data]);

  // Subcategory counts per category: { catValue: { subcatValue: count } }
  const allSubcatCounts = useMemo(() => {
    const map: Record<string, Record<string, number>> = {};
    for (const row of data ?? []) {
      const cat = String(row.raw["category"] ?? "");
      const sub = String(row.raw["subcategory"] ?? "");
      if (cat && sub) {
        if (!map[cat]) map[cat] = {};
        map[cat][sub] = (map[cat][sub] ?? 0) + 1;
      }
    }
    return map;
  }, [data]);

  // Global subcat counts (across all categories) — used in delete dialog
  const globalSubcatCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const row of data ?? []) {
      const sub = String(row.raw["subcategory"] ?? "");
      if (sub) map[sub] = (map[sub] ?? 0) + 1;
    }
    return map;
  }, [data]);

  // ── Filtered product list ─────────────────────────────────────────
  const filteredProducts = useMemo(() => {
    let rows = data ?? [];
    if (selectedCategory) rows = rows.filter((r) => r.raw["category"] === selectedCategory);
    if (selectedSubcategory) rows = rows.filter((r) => r.raw["subcategory"] === selectedSubcategory);
    return rows;
  }, [data, selectedCategory, selectedSubcategory]);

  // ── Handlers ─────────────────────────────────────────────────────
  const handleSelectCat = (value: string | null) => {
    setSelectedCategory((prev) => (prev === value ? null : value));
    setSelectedSubcategory(null);
    setAddingSubcatForCat(null);
  };

  const handleSelectSubcat = (catValue: string, value: string) => {
    setSelectedCategory(catValue);
    setSelectedSubcategory((prev) => (prev === value ? null : value));
  };

  const handleDeleteCat = async (cat: CategoryMeta) => {
    const inUse = catCounts[cat.value] ?? 0;
    const ok = await confirm({
      title: `Удалить категорию «${cat.label}»?`,
      description: inUse > 0
        ? `Используется в ${inUse} товарах. Удаление уберёт её из выпадающего списка, существующие товары не изменятся.`
        : "Категория не используется — будет удалена из списка.",
      variant: "danger",
      confirmLabel: "Удалить",
    });
    if (ok) removeCatMutation.mutate(cat.value);
  };

  const handleDeleteSubcat = async (sub: CategoryMeta) => {
    const inUse = globalSubcatCounts[sub.value] ?? 0;
    const ok = await confirm({
      title: `Удалить подкатегорию «${sub.label}»?`,
      description: inUse > 0
        ? `Используется в ${inUse} товарах. Товары останутся, но подкатегория уйдёт из списка.`
        : "Не используется — будет удалена.",
      variant: "danger",
      confirmLabel: "Удалить",
    });
    if (ok) removeSubcatMutation.mutate(sub.value);
  };

  const handleAddCat = () => {
    const v = newCatValue.trim().toLowerCase().replace(/\s+/g, "_");
    if (!v) return;
    addCatMutation.mutate(v);
  };

  const handleAddSubcat = () => {
    const v = newSubcatValue.trim().toLowerCase().replace(/\s+/g, "_");
    if (!v) return;
    addSubcatMutation.mutate(v);
  };

  const handleDeleteProduct = async () => {
    if (!activeId) return;
    const row = data?.find((r) => String(r.raw["id"]) === activeId);
    const ok = await confirm({
      title: `Удалить «${String(row?.raw["name"] ?? "товар")}»?`,
      description: "Это действие необратимо.",
      variant: "danger",
      confirmLabel: "Удалить",
    });
    if (ok) deleteMutation.mutate(activeId);
  };

  // ── Derived for header ────────────────────────────────────────────
  const totalCount = data?.length ?? 0;
  const activeProduct = data?.find((r) => String(r.raw["id"]) === activeId);
  const activeProductName = activeProduct ? String(activeProduct.raw["name"] ?? "Товар") : null;

  return (
    <>
      <PageHeader
        eyebrow={
          activeId
            ? [{ label: "Контент" }, { label: "Товары", to: "/products" }]
            : "Контент"
        }
        title={activeProductName ?? "Товары"}
        meta={
          activeId
            ? String(activeProduct?.raw["slug"] ?? "")
            : data
            ? `${totalCount} позиций`
            : undefined
        }
      />

      <Hero
        eyebrow="Контент"
        title="Товары"
        meta={data ? `${totalCount} позиций` : undefined}
      />

      {isLoading && <Spinner size="lg" />}

      {error && (
        <Callout variant="danger" label="Не удалось загрузить товары">
          {String(error)}
        </Callout>
      )}

      {data && (
        <div className={styles.layout}>

          {/* ── Nav panels wrapper (sticky, viewport-bounded) ── */}
          <div className={styles.navPanels} ref={navPanelsCbRef}>

          {/* ── Left: categories ───────────────────────────── */}
          <aside className={`${styles.panel} ${styles.catPanel}`}>
            <span className={styles.panelLabel}>Категории</span>

            <FadeList>
              {/* "Все" chip */}
              <Chip
                block
                active={selectedCategory === null}
                count={totalCount}
                onClick={() => handleSelectCat(null)}
              >
                Все
              </Chip>

              {/* Category chips with collapsible subcategory group */}
              {categories.map((cat) => {
                const catSubcatCounts = allSubcatCounts[cat.value] ?? {};
                const catLocalSubcats = new Set(localSubcats[cat.value] ?? []);
                const catVisibleSubcats = subcategories.filter(
                  (s) => catSubcatCounts[s.value] !== undefined || catLocalSubcats.has(s.value)
                );
                const isCollapsed = collapsedCats.has(cat.value);
                return (
                  <div key={cat.value}>
                    <div className={styles.catRow}>
                      <Chip
                        block
                        active={selectedCategory === cat.value}
                        count={catCounts[cat.value] ?? 0}
                        onClick={() => handleSelectCat(cat.value)}
                      >
                        {cat.label}
                      </Chip>
                      <button
                        type="button"
                        className={styles.subcatToggle}
                        onClick={() => toggleCollapse(cat.value)}
                        title={isCollapsed ? "Раскрыть" : "Свернуть"}
                      >
                        {isCollapsed ? <HiChevronDown size={12} /> : <HiChevronUp size={12} />}
                      </button>
                    </div>

                    {/* Subcategory group — collapsible */}
                    {!isCollapsed && <div className={styles.subcatGroup}>
                      {/* "Все" subcat — only when there are subcats or the add form is open */}
                      {(catVisibleSubcats.length > 0 || addingSubcatForCat === cat.value) && (
                        <Chip
                          block
                          active={selectedCategory === cat.value && selectedSubcategory === null}
                          count={catCounts[cat.value] ?? 0}
                          onClick={() => { setSelectedCategory(cat.value); setSelectedSubcategory(null); }}
                        >
                          Все
                        </Chip>
                      )}

                      {/* Subcategory chips */}
                      {catVisibleSubcats.map((sub) => (
                        <Chip
                          key={sub.value}
                          block
                          active={selectedCategory === cat.value && selectedSubcategory === sub.value}
                          count={catSubcatCounts[sub.value] ?? 0}
                          onClick={() => handleSelectSubcat(cat.value, sub.value)}
                        >
                          {sub.label}
                        </Chip>
                      ))}

                      {/* Add-subcategory inline */}
                      {addingSubcatForCat === cat.value ? (
                        <div className={styles.addSubcatForm}>
                          <Input
                            value={newSubcatValue}
                            onChange={(e) => setNewSubcatValue(e.target.value)}
                            placeholder="slug_podkat"
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleAddSubcat();
                              if (e.key === "Escape") { setAddingSubcatForCat(null); setNewSubcatValue(""); }
                            }}
                            autoFocus
                          />
                          <div className={styles.addSubcatFormRow}>
                            <Button
                              size="sm"
                              variant="primary"
                              block
                              onClick={handleAddSubcat}
                              disabled={addSubcatMutation.isPending || !newSubcatValue.trim()}
                            >
                              Добавить
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              block
                              onClick={() => { setAddingSubcatForCat(null); setNewSubcatValue(""); }}
                            >
                              Отмена
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className={styles.addSubcatFormRow}>
                          <Button size="sm" variant="outline" block className={styles.panelBtn} onClick={() => setAddingSubcatForCat(cat.value)}>
                            + Подкатегория
                          </Button>
                          {catVisibleSubcats.length > 0 && selectedCategory === cat.value && selectedSubcategory && (
                            <Button
                              size="sm"
                              variant="danger"
                              block
                              className={styles.panelBtn}
                              disabled={removeSubcatMutation.isPending}
                              onClick={() => {
                                const sub = subcategories.find((s) => s.value === selectedSubcategory);
                                if (sub) handleDeleteSubcat(sub);
                              }}
                            >
                              Удалить
                            </Button>
                          )}
                        </div>
                      )}
                    </div>}
                  </div>
                );
              })}
            </FadeList>

            {/* Category add form or action */}
            {addingCat ? (
              <div className={styles.addCatForm}>
                <Input
                  value={newCatValue}
                  onChange={(e) => setNewCatValue(e.target.value)}
                  placeholder="slug_kategorii"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddCat();
                    if (e.key === "Escape") { setAddingCat(false); setNewCatValue(""); }
                  }}
                  autoFocus
                />
                <div className={styles.addCatFormRow}>
                  <Button size="sm" variant="primary" block onClick={handleAddCat}
                    disabled={addCatMutation.isPending || !newCatValue.trim()}>
                    Добавить
                  </Button>
                  <Button size="sm" variant="ghost" block
                    onClick={() => { setAddingCat(false); setNewCatValue(""); }}>
                    Отмена
                  </Button>
                </div>
              </div>
            ) : (
              <div className={styles.panelActions}>
                <Button size="sm" variant="outline" block className={styles.panelBtn} onClick={() => setAddingCat(true)}>
                  + Добавить
                </Button>
                {selectedCategory && (
                  <Button
                    size="sm"
                    variant="danger"
                    block
                    className={styles.panelBtn}
                    disabled={removeCatMutation.isPending}
                    onClick={() => {
                      const cat = categories.find((c) => c.value === selectedCategory);
                      if (cat) handleDeleteCat(cat);
                    }}
                  >
                    Удалить
                  </Button>
                )}
              </div>
            )}
          </aside>

          {/* ── Middle: product list ────────────────────────── */}
          <aside className={`${styles.panel} ${styles.prodPanel}`}>
            <span className={styles.panelLabel}>
              {selectedSubcategory
                ? (subcategories.find((s) => s.value === selectedSubcategory)?.label ?? selectedSubcategory)
                : selectedCategory
                ? (categories.find((c) => c.value === selectedCategory)?.label ?? selectedCategory)
                : "Все товары"}{" "}
              ({filteredProducts.length})
            </span>

            <FadeList>
              {filteredProducts.length === 0 ? (
                <span className={styles.panelEmpty}>Нет товаров</span>
              ) : selectedCategory === null ? (
                categories.map((cat) => {
                  const catProducts = filteredProducts.filter(
                    (r) => r.raw["category"] === cat.value
                  );
                  if (catProducts.length === 0) return null;
                  return (
                    <div key={cat.value} className={styles.prodGroup}>
                      <span className={styles.prodGroupLabel}>{cat.label}</span>
                      {catProducts.map((row) => {
                        const id = String(row.raw["id"]);
                        return (
                          <ProdItem
                            key={id}
                            row={row}
                            selected={activeId === id}
                            onClick={() => navigate(`/products/${id}`)}
                          />
                        );
                      })}
                    </div>
                  );
                })
              ) : (
                filteredProducts.map((row) => {
                  const id = String(row.raw["id"]);
                  return (
                    <ProdItem
                      key={id}
                      row={row}
                      selected={activeId === id}
                      onClick={() => navigate(`/products/${id}`)}
                    />
                  );
                })
              )}
            </FadeList>

            <div className={styles.panelActions}>
              <Button
                size="sm"
                variant="outline"
                block
                className={styles.panelBtn}
                onClick={() => {
                  const params = new URLSearchParams();
                  if (selectedCategory) params.set("category", selectedCategory);
                  if (selectedSubcategory) params.set("subcategory", selectedSubcategory);
                  navigate(`/products/new?${params.toString()}`);
                }}
              >
                + Добавить
              </Button>
              {activeId && (
                <Button
                  size="sm"
                  variant="danger"
                  block
                  className={styles.panelBtn}
                  disabled={deleteMutation.isPending}
                  onClick={handleDeleteProduct}
                >
                  Удалить
                </Button>
              )}
            </div>
          </aside>

          </div>{/* /navPanels */}

          {/* ── Right: product hero + edit/create (nested outlet) ── */}
          {(activeId || isCreating) && (
            <div className={styles.detailPanel}>
              {activeId && activeProduct && (
                <ProductHeroCard
                  row={activeProduct}
                  catLabel={
                    categories.find((c) => c.value === String(activeProduct.raw["category"] ?? ""))?.label
                    ?? String(activeProduct.raw["category"] ?? "")
                  }
                  subcatLabel={
                    subcategories.find((s) => s.value === String(activeProduct.raw["subcategory"] ?? ""))?.label
                  }
                  onCopyLink={handleCopyLink}
                  onDuplicate={() => duplicateMutation.mutate()}
                />
              )}
              <Outlet />
            </div>
          )}

        </div>
      )}
    </>
  );
}
