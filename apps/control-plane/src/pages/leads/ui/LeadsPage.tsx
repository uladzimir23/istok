import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Badge,
  Callout,
  DataTable,
  type DataTableColumn,
  Empty,
  PageHeader,
  Segmented,
  Spinner,
  toast,
} from "@istok/design-system";
import { getLeads, updateLeadStatus, type LeadRow } from "@/shared/lib/readers/leads";
import { LeadSheet } from "./LeadSheet";
import styles from "./LeadsPage.module.scss";

const STATUS_OPTIONS = [
  { value: "all", label: "Все" },
  { value: "new", label: "Новые" },
  { value: "progress", label: "В работе" },
  { value: "done", label: "Завершены" },
];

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

const COLUMNS: DataTableColumn<LeadRow>[] = [
  {
    key: "name",
    header: "Имя",
    render: (row) => String(row.raw["name"] ?? "—"),
    sortable: true,
    sortAccessor: (row) => String(row.raw["name"] ?? ""),
  },
  {
    key: "phone",
    header: "Телефон",
    render: (row) => (
      <a href={`tel:${row.raw["phone"]}`} className={styles.phone} onClick={(e) => e.stopPropagation()}>
        {String(row.raw["phone"] ?? "—")}
      </a>
    ),
  },
  {
    key: "productSlug",
    header: "Товар",
    render: (row) =>
      row.raw["productSlug"] ? (
        <span className={styles.slug}>{String(row.raw["productSlug"])}</span>
      ) : (
        <span className={styles.muted}>—</span>
      ),
  },
  {
    key: "status",
    header: "Статус",
    width: "130px",
    render: (row) => {
      const s = String(row.raw["status"] ?? "new");
      return <Badge variant={STATUS_VARIANT[s] ?? "neutral"}>{STATUS_LABEL[s] ?? s}</Badge>;
    },
  },
  {
    key: "created",
    header: "Дата",
    width: "140px",
    sortable: true,
    sortAccessor: (row) => String(row.raw["created"] ?? ""),
    render: (row) =>
      row.raw["created"]
        ? new Date(String(row.raw["created"])).toLocaleDateString("ru-RU", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })
        : "—",
  },
];

export function LeadsPage() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<LeadRow | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["leads"],
    queryFn: getLeads,
  });

  const mutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      updateLeadStatus(id, status as LeadRow["parsed"] extends { status: infer S } ? S : never),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["leads"] });
      toast.success("Статус обновлён");
    },
    onError: () => toast.error("Не удалось обновить статус"),
  });

  const rows = data
    ? filter === "all"
      ? data
      : data.filter((r) => r.raw["status"] === filter)
    : [];

  const counts = data
    ? {
        new: data.filter((r) => r.raw["status"] === "new").length,
        progress: data.filter((r) => r.raw["status"] === "progress").length,
        done: data.filter((r) => r.raw["status"] === "done").length,
      }
    : null;

  return (
    <>
      <PageHeader
        title="Заявки"
        subtitle={data ? `${data.length} всего` : undefined}
      />

      {isLoading && <Spinner size="lg" />}

      {error && (
        <Callout variant="danger" label="Не удалось загрузить заявки">
          {String(error)}
        </Callout>
      )}

      {data && (
        <>
          <div className={styles.toolbar}>
            <Segmented
              value={filter}
              onChange={setFilter}
              options={STATUS_OPTIONS.map((o) => ({
                ...o,
                label:
                  o.value === "all"
                    ? `Все${data ? ` (${data.length})` : ""}`
                    : o.value === "new"
                    ? `Новые${counts ? ` (${counts.new})` : ""}`
                    : o.value === "progress"
                    ? `В работе${counts ? ` (${counts.progress})` : ""}`
                    : `Завершены${counts ? ` (${counts.done})` : ""}`,
              }))}
            />
            <div className={styles.actions}>
              {selected && (
                <div className={styles.statusRow}>
                  <span className={styles.statusLabel}>Статус:</span>
                  {["new", "progress", "done"].map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={styles.statusBtn}
                      data-active={selected.raw["status"] === s || undefined}
                      disabled={mutation.isPending}
                      onClick={() =>
                        mutation.mutate({ id: String(selected.raw["id"]), status: s })
                      }
                    >
                      {STATUS_LABEL[s]}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {rows.length === 0 ? (
            <Empty
              title="Заявок нет"
              description={
                filter === "all"
                  ? "Заявки появятся здесь когда клиенты отправят форму."
                  : "Нет заявок с таким статусом."
              }
            />
          ) : (
            <DataTable
              rows={rows}
              columns={COLUMNS}
              rowKey={(row) => String(row.raw["id"])}
              pageSize={25}
              defaultSort={{ key: "created", dir: "desc" }}
              onRowClick={setSelected}
            />
          )}
        </>
      )}

      <LeadSheet
        lead={selected}
        onClose={() => setSelected(null)}
      />
    </>
  );
}
