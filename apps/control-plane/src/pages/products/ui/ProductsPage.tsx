import { useQuery } from "@tanstack/react-query";
import { getProducts } from "@/shared/lib/readers/products";

export function ProductsPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["products"],
    queryFn: getProducts,
  });

  if (isLoading) return <p>Загрузка...</p>;
  if (error) return <p style={{ color: "red" }}>Ошибка: {String(error)}</p>;

  return (
    <div>
      <h1 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>Товары</h1>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            {["Название", "Категория", "Опубликован"].map((h) => (
              <th key={h} style={{ textAlign: "left", padding: "8px 12px", borderBottom: "2px solid #e5e7eb" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data?.map((p) => (
            <tr key={p.slug}>
              <td style={{ padding: "8px 12px", borderBottom: "1px solid #f3f4f6" }}>{p.name}</td>
              <td style={{ padding: "8px 12px", borderBottom: "1px solid #f3f4f6" }}>{p.category}</td>
              <td style={{ padding: "8px 12px", borderBottom: "1px solid #f3f4f6" }}>{p.published ? "✓" : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
