import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useMatch, Outlet } from "react-router";
import {
  Badge,
  Callout,
  Chip,
  HiChevronDown,
  HiChevronUp,
  Spinner,
} from "@istok/design-system";
import { PageHeader } from "@/widgets/page-header";
import { Hero } from "@/shared/ui/Hero";
import { getLeads, type LeadRow } from "@/shared/lib/readers/leads";
import styles from "./LeadsPage.module.scss";

const STATUS_VARIANT: Record<string, "warn" | "ok" | "neutral"> = {
  new: "warn",
  progress: "neutral",
  done: "ok",
};

const STATUS_LABEL: Record<string, string> = {
  new: "Новые",
  progress: "В работе",
  done: "Завершены",
};

const STATUS_FILTERS = [
  { value: "new",      label: "Новые" },
  { value: "progress", label: "В работе" },
  { value: "done",     label: "Завершены" },
];

// ── Scroll-fade + arrow wrapper (same pattern as ProductsPage) ────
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
    const ro = new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(check); });
    if (el) ro.observe(el);
    return () => { cancelAnimationFrame(raf); el?.removeEventListener("scroll", check); ro.disconnect(); };
  }, [check]);

  const scrollBy = (dir: "up" | "down") =>
    ref.current?.scrollBy({ top: dir === "down" ? 120 : -120, behavior: "smooth" });

  let mask = "";
  if (edge.top && edge.bottom)
    mask = "linear-gradient(to bottom, transparent 0%, black 36px, black calc(100% - 36px), transparent 100%)";
  else if (edge.top)
    mask = "linear-gradient(to bottom, transparent 0%, black 36px)";
  else if (edge.bottom)
    mask = "linear-gradient(to top, transparent 0%, black 36px)";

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
        <button type="button" className={`${styles.scrollArrow} ${styles.scrollArrowUp}`}
          onClick={() => scrollBy("up")} tabIndex={-1} aria-hidden="true">
          <HiChevronUp size={10} />
        </button>
      )}
      {edge.bottom && (
        <button type="button" className={`${styles.scrollArrow} ${styles.scrollArrowDown}`}
          onClick={() => scrollBy("down")} tabIndex={-1} aria-hidden="true">
          <HiChevronDown size={10} />
        </button>
      )}
    </div>
  );
}

// ── Lead list item ────────────────────────────────────────────────
function LeadItem({ row, selected, onClick }: { row: LeadRow; selected: boolean; onClick: () => void }) {
  const status = String(row.raw["status"] ?? "new");
  const created = row.raw["created"]
    ? new Date(String(row.raw["created"])).toLocaleDateString("ru-RU", { day: "2-digit", month: "short" })
    : "";

  return (
    <button type="button" className={styles.leadItem} data-active={selected || undefined} onClick={onClick}>
      <span className={styles.leadDot} data-status={status} />
      <span className={styles.leadInfo}>
        <span className={styles.leadName}>{String(row.raw["name"] ?? "—")}</span>
        <span className={styles.leadMeta}>
          <span className={styles.leadPhone}>{String(row.raw["phone"] ?? "")}</span>
          {created && <span className={styles.leadDate}>{created}</span>}
        </span>
      </span>
    </button>
  );
}

// ── Lead hero card ────────────────────────────────────────────────
function LeadHeroCard({ row }: { row: LeadRow }) {
  const r = row.raw;
  const status = String(r["status"] ?? "new");

  return (
    <div className={styles.leadHero}>
      <div className={styles.leadHeroBody}>
        <div className={styles.leadHeroEyebrow}>
          CRM · {new Date(String(r["created"] ?? "")).toLocaleString("ru-RU", {
            day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
          })}
        </div>
        <h2 className={styles.leadHeroName}>{String(r["name"] ?? "—")}</h2>
        <div className={styles.leadHeroMeta}>
          <a href={`tel:${r["phone"]}`} className={styles.leadHeroPhone}>{String(r["phone"] ?? "")}</a>
          <Badge variant={STATUS_VARIANT[status] ?? "neutral"}>{STATUS_LABEL[status] ?? status}</Badge>
          {r["productSlug"] && (
            <span className={styles.leadHeroSlug}>{String(r["productSlug"])}</span>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────
export function LeadsPage() {
  const navigate = useNavigate();
  const detailMatch = useMatch("/leads/:id");
  const createMatch = useMatch("/leads/new");
  const activeId = detailMatch?.params?.id ?? null;
  const isCreating = createMatch !== null;

  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);

  // ── Dynamic panel max-height ──────────────────────────────────
  const [navPanelsEl, setNavPanelsEl] = useState<HTMLDivElement | null>(null);
  const navPanelsCbRef = useCallback((el: HTMLDivElement | null) => setNavPanelsEl(el), []);

  const applyPanelH = useCallback((el: HTMLDivElement) => {
    const { top } = el.getBoundingClientRect();
    el.style.setProperty("--panel-max-h", `calc(100dvh - ${top}px - 24px)`);
  }, []);

  useLayoutEffect(() => {
    if (!navPanelsEl) return;
    applyPanelH(navPanelsEl);
    const onScroll = () => applyPanelH(navPanelsEl);
    document.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll, { passive: true });
    return () => { document.removeEventListener("scroll", onScroll, true); window.removeEventListener("resize", onScroll); };
  }, [navPanelsEl, applyPanelH]);

  // ── Query ─────────────────────────────────────────────────────
  const { data, isLoading, error } = useQuery({
    queryKey: ["leads"],
    queryFn: getLeads,
  });

  // ── Counts ────────────────────────────────────────────────────
  const counts: Record<string, number> = {};
  for (const row of data ?? []) {
    const s = String(row.raw["status"] ?? "new");
    counts[s] = (counts[s] ?? 0) + 1;
  }
  const totalCount = data?.length ?? 0;

  const filteredLeads = selectedStatus
    ? (data ?? []).filter((r) => r.raw["status"] === selectedStatus)
    : (data ?? []);

  const activeLead = data?.find((r) => String(r.raw["id"]) === activeId);
  const activeLeadName = activeLead ? String(activeLead.raw["name"] ?? "Заявка") : null;

  return (
    <>
      <PageHeader
        eyebrow={activeId ? [{ label: "CRM" }, { label: "Заявки", to: "/leads" }] : "CRM"}
        title={activeLeadName ?? "Заявки"}
        meta={activeId ? `#${activeId.slice(0, 8)}` : data ? `${totalCount} заявок` : undefined}
      />

      <Hero
        eyebrow="CRM"
        title="Заявки"
        meta={data ? `${totalCount} всего · ${counts["new"] ?? 0} новых` : undefined}
      />

      {isLoading && <Spinner size="lg" />}

      {error && (
        <Callout variant="danger" label="Не удалось загрузить заявки">
          {String(error)}
        </Callout>
      )}

      {data && (
        <div className={styles.layout}>

          {/* ── Nav panels wrapper ────────────────────────────── */}
          <div className={styles.navPanels} ref={navPanelsCbRef}>

            {/* ── Left: status filter ───────────────────────── */}
            <aside className={`${styles.panel} ${styles.statusPanel}`}>
              <span className={styles.panelLabel}>Статус</span>
              <FadeList>
                <Chip
                  block
                  active={selectedStatus === null}
                  count={totalCount}
                  onClick={() => setSelectedStatus(null)}
                >
                  Все
                </Chip>
                {STATUS_FILTERS.map((sf) => (
                  <Chip
                    key={sf.value}
                    block
                    active={selectedStatus === sf.value}
                    count={counts[sf.value] ?? 0}
                    onClick={() => setSelectedStatus((prev) => prev === sf.value ? null : sf.value)}
                  >
                    {sf.label}
                  </Chip>
                ))}
              </FadeList>
            </aside>

            {/* ── Middle: leads list ────────────────────────── */}
            <aside className={`${styles.panel} ${styles.leadsPanel}`}>
              <div className={styles.panelLabelRow}>
                <span className={styles.panelLabel}>
                  {selectedStatus ? (STATUS_LABEL[selectedStatus] ?? selectedStatus) : "Все заявки"}{" "}
                  ({filteredLeads.length})
                </span>
                <button
                  type="button"
                  className={styles.addBtn}
                  onClick={() => navigate("/leads/new")}
                  title="Создать заявку"
                >
                  + Создать
                </button>
              </div>

              <FadeList>
                {filteredLeads.length === 0 ? (
                  <span className={styles.panelEmpty}>Нет заявок</span>
                ) : (
                  filteredLeads.map((row) => {
                    const id = String(row.raw["id"]);
                    return (
                      <LeadItem
                        key={id}
                        row={row}
                        selected={activeId === id}
                        onClick={() => navigate(`/leads/${id}`)}
                      />
                    );
                  })
                )}
              </FadeList>
            </aside>

          </div>{/* /navPanels */}

          {/* ── Right: lead hero + detail (nested outlet) ───── */}
          {(activeId || isCreating) && (
            <div className={styles.detailPanel}>
              {activeLead && <LeadHeroCard row={activeLead} />}
              <Outlet />
            </div>
          )}

        </div>
      )}
    </>
  );
}
