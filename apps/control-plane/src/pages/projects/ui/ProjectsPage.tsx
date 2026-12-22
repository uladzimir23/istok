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
import type { Project } from "@istok/pb-schemas";
import { getProjects } from "@/shared/lib/readers/projects";

const COLUMNS: DataTableColumn<Project>[] = [
  {
    key: "objectType",
    header: "Объект",
    render: (p) => p.objectType,
    sortable: true,
    sortAccessor: (p) => p.objectType,
  },
  {
    key: "city",
    header: "Город",
    render: (p) => p.city,
    sortable: true,
    sortAccessor: (p) => p.city,
  },
  {
    key: "year",
    header: "Год",
    render: (p) => p.year,
    sortable: true,
    sortAccessor: (p) => p.year,
    numeric: true,
  },
  {
    key: "published",
    header: "Статус",
    render: (p) =>
      p.published ? (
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
      {data && data.length === 0 && (
        <Empty title="Проектов нет" description="Добавьте проекты через PocketBase." />
      )}
      {data && data.length > 0 && (
        <DataTable
          rows={data}
          columns={COLUMNS}
          rowKey={(p) => p.slug}
          pageSize={25}
        />
      )}
    </>
  );
}
