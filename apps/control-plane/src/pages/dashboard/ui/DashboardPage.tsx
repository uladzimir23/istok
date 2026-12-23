import { useQuery } from "@tanstack/react-query";
import { KpiCard, Badge, Spinner } from "@istok/design-system";
import { PageHeader } from "@/widgets/page-header";
import { getProducts } from "@/shared/lib/readers/products";
import { getProjects } from "@/shared/lib/readers/projects";
import { getLeads } from "@/shared/lib/readers/leads";
import styles from "./DashboardPage.module.scss";

const STATUS_VARIANT: Record<string, "warn" | "ok" | "neutral"> = {
  new: "warn",
  progress: "neutral",
  done: "ok",
};

const STATUS_LABEL: Record<string, string> = {
  new: "Новая",
  progress: "В работе",
  done: "Завершена",
};

export function DashboardPage() {
  const products = useQuery({ queryKey: ["products"], queryFn: getProducts });
  const projects = useQuery({ queryKey: ["projects"], queryFn: getProjects });
  const leads    = useQuery({ queryKey: ["leads"],    queryFn: getLeads });

  const newLeads = leads.data?.filter((r) => r.raw["status"] === "new").length ?? 0;
  const recentLeads = leads.data?.slice(0, 5) ?? [];

  return (
    <>
      <PageHeader title="Обзор" />

      <div className={styles.kpis}>
        <KpiCard
          label="ТОВАРЫ"
          value={products.isLoading ? <Spinner size="sm" /> : (products.data?.length ?? 0)}
        />
        <KpiCard
          label="ПРОЕКТЫ"
          value={projects.isLoading ? <Spinner size="sm" /> : (projects.data?.length ?? 0)}
        />
        <KpiCard
          label="НОВЫЕ ЗАЯВКИ"
          value={leads.isLoading ? <Spinner size="sm" /> : newLeads}
        />
      </div>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Последние заявки</h3>
        {leads.isLoading && <Spinner size="sm" />}
        {!leads.isLoading && recentLeads.length === 0 && (
          <p className={styles.empty}>Заявок пока нет</p>
        )}
        {recentLeads.length > 0 && (
          <div className={styles.leadList}>
            {recentLeads.map((lead) => {
              const s = String(lead.raw["status"] ?? "new");
              return (
                <div key={String(lead.raw["id"])} className={styles.leadRow}>
                  <div className={styles.leadMeta}>
                    <span className={styles.leadName}>{String(lead.raw["name"] ?? "—")}</span>
                    <span className={styles.leadPhone}>{String(lead.raw["phone"] ?? "")}</span>
                  </div>
                  <div className={styles.leadRight}>
                    <Badge variant={STATUS_VARIANT[s] ?? "neutral"}>
                      {STATUS_LABEL[s] ?? s}
                    </Badge>
                    <span className={styles.leadDate}>
                      {lead.raw["created"]
                        ? new Date(String(lead.raw["created"])).toLocaleDateString("ru-RU")
                        : ""}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
