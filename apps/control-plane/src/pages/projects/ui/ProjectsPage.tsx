import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Badge,
  Button,
  Callout,
  DataTable,
  type DataTableColumn,
  Empty,
  PageHeader,
  Spinner,
  confirm,
  toast,
} from "@istok/design-system";
import {
  getProjects,
  deleteProject,
  type ProjectRow,
} from "@/shared/lib/readers/projects";
import { ProjectSheet } from "./ProjectSheet";

const COLUMNS: DataTableColumn<ProjectRow>[] = [
  {
    key: "status",
    header: "",
    width: "36px",
    render: (row) =>
      row.errors.length === 0 ? (
        <Badge variant="ok">OK</Badge>
      ) : (
        <span title={row.errors.join("\n")}><Badge variant="danger">{row.errors.length}</Badge></span>
      ),
  },
  {
    key: "slug",
    header: "Slug",
    render: (row) => row.raw["slug"] ?? "—",
    sortable: true,
    sortAccessor: (row) => String(row.raw["slug"] ?? ""),
  },
  {
    key: "objectType",
    header: "Объект",
    render: (row) => row.raw["objectType"] ?? "—",
    sortable: true,
    sortAccessor: (row) => String(row.raw["objectType"] ?? ""),
  },
  {
    key: "city",
    header: "Город",
    render: (row) => row.raw["city"] ?? "—",
    sortable: true,
    sortAccessor: (row) => String(row.raw["city"] ?? ""),
  },
  {
    key: "year",
    header: "Год",
    render: (row) => row.raw["year"] ?? "—",
    sortable: true,
    sortAccessor: (row) => Number(row.raw["year"] ?? 0),
    numeric: true,
  },
  {
    key: "published",
    header: "Статус",
    render: (row) =>
      row.raw["published"] ? (
        <Badge variant="ok">Опубликован</Badge>
      ) : (
        <Badge variant="warn">Черновик</Badge>
      ),
  },
];

export function ProjectsPage() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<ProjectRow | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["projects"],
    queryFn: getProjects,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProject,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Проект удалён");
    },
    onError: () => toast.error("Не удалось удалить проект"),
  });

  const handleDelete = async (row: ProjectRow) => {
    const ok = await confirm({
      title: `Удалить «${row.raw["objectType"]}, ${row.raw["city"]}»?`,
      description: "Это действие необратимо.",
      variant: "danger",
      confirmLabel: "Удалить",
    });
    if (ok) deleteMutation.mutate(String(row.raw["id"]));
  };

  const invalidCount = data?.filter((r) => r.errors.length > 0).length ?? 0;

  return (
    <>
      <PageHeader
        title="Проекты"
        subtitle={data ? `${data.length} проектов` : undefined}
      />

      {isLoading && <Spinner size="lg" />}

      {error && (
        <Callout variant="danger" label="Не удалось загрузить проекты">
          {String(error)}
        </Callout>
      )}

      {data && invalidCount > 0 && (
        <Callout variant="warn" label={`${invalidCount} из ${data.length} записей не прошли валидацию`}>
          Данные отображаются. Красный бейдж = количество ошибок, hover — детали.
        </Callout>
      )}

      {data && data.length === 0 && (
        <Empty title="Проектов нет" description="Добавьте проекты через PocketBase." />
      )}

      {data && data.length > 0 && (
        <DataTable
          rows={data}
          columns={COLUMNS}
          rowKey={(row) => String(row.raw["id"])}
          pageSize={25}
          onRowClick={setEditing}
          actionsRender={(row) => (
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => { e.stopPropagation(); handleDelete(row); }}
            >
              Удалить
            </Button>
          )}
        />
      )}

      <ProjectSheet row={editing} onClose={() => setEditing(null)} />
    </>
  );
}
