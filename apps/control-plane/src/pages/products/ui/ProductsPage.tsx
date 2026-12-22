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
  getProducts,
  deleteProduct,
  type ProductRow,
} from "@/shared/lib/readers/products";
import { ProductSheet } from "./ProductSheet";

const COLUMNS: DataTableColumn<ProductRow>[] = [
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
    key: "name",
    header: "Название",
    render: (row) => row.raw["name"] ?? "—",
    sortable: true,
    sortAccessor: (row) => String(row.raw["name"] ?? ""),
  },
  {
    key: "category",
    header: "Категория",
    render: (row) => row.raw["category"] ?? <span style={{ color: "var(--danger)" }}>пусто</span>,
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

export function ProductsPage() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<ProductRow | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["products"],
    queryFn: getProducts,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success("Товар удалён");
    },
    onError: () => toast.error("Не удалось удалить товар"),
  });

  const handleDelete = async (row: ProductRow) => {
    const ok = await confirm({
      title: `Удалить «${String(row.raw["name"])}»?`,
      description: "Это действие необратимо. Товар будет удалён из PocketBase.",
      variant: "danger",
      confirmLabel: "Удалить",
    });
    if (ok) deleteMutation.mutate(String(row.raw["id"]));
  };

  const invalidCount = data?.filter((r) => r.errors.length > 0).length ?? 0;

  return (
    <>
      <PageHeader
        title="Товары"
        subtitle={data ? `${data.length} позиций` : undefined}
      />

      {isLoading && <Spinner size="lg" />}

      {error && (
        <Callout variant="danger" label="Не удалось загрузить товары">
          {String(error)}
        </Callout>
      )}

      {data && invalidCount > 0 && (
        <Callout variant="warn" label={`${invalidCount} из ${data.length} записей не прошли валидацию`}>
          Данные отображаются. Красный бейдж = количество ошибок, hover — детали.
        </Callout>
      )}

      {data && data.length === 0 && (
        <Empty title="Товаров нет" description="Добавьте товары через PocketBase." />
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

      <ProductSheet row={editing} onClose={() => setEditing(null)} />
    </>
  );
}
