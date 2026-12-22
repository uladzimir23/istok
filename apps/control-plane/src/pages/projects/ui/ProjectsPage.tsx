import { useQuery } from "@tanstack/react-query";
import {
  Badge,
  Callout,
  DataTable,
  type DataTableColumn,
  Empty,
  PageHeader,
  Spinner,
} from "@istok/design-system";
import { getProjects, type ProjectRow } from "@/shared/lib/readers/projects";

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
  const { data, isLoading, error } = useQuery({
    queryKey: ["projects"],
    queryFn: getProjects,
  });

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
        />
      )}
    </>
  );
}
