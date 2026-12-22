import { useQuery } from "@tanstack/react-query";
import {
  Badge,
  DataTable,
  type DataTableColumn,
  Empty,
  PageHeader,
  Spinner,
} from "@istok/design-system";
import type { Product } from "@istok/pb-schemas";
import { getProducts } from "@/shared/lib/readers/products";

const COLUMNS: DataTableColumn<Product>[] = [
  {
    key: "name",
    header: "Название",
    render: (p) => p.name,
    sortable: true,
    sortAccessor: (p) => p.name,
  },
  {
    key: "category",
    header: "Категория",
    render: (p) => p.category,
    sortable: true,
    sortAccessor: (p) => p.category,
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

export function ProductsPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["products"],
    queryFn: getProducts,
  });

  return (
    <>
      <PageHeader
        title="Товары"
        subtitle={data ? `${data.length} позиций` : undefined}
      />

      {isLoading && <Spinner size="lg" />}
      {error && <p style={{ color: "var(--danger)" }}>Ошибка: {String(error)}</p>}
      {data && data.length === 0 && (
        <Empty title="Товаров нет" description="Добавьте товары через PocketBase." />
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
