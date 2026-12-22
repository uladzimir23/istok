import { useQuery } from "@tanstack/react-query";
import { getProjects } from "@/shared/lib/readers/projects";

export function ProjectsPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["projects"],
    queryFn: getProjects,
  });

  if (isLoading) return <p>Загрузка...</p>;
  if (error) return <p style={{ color: "red" }}>Ошибка: {String(error)}</p>;

  return (
    <div>
      <h1 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>Проекты</h1>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            {["Объект", "Город", "Год", "Опубликован"].map((h) => (
              <th key={h} style={{ textAlign: "left", padding: "8px 12px", borderBottom: "2px solid #e5e7eb" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data?.map((p) => (
            <tr key={p.slug}>
              <td style={{ padding: "8px 12px", borderBottom: "1px solid #f3f4f6" }}>{p.objectType}</td>
              <td style={{ padding: "8px 12px", borderBottom: "1px solid #f3f4f6" }}>{p.city}</td>
              <td style={{ padding: "8px 12px", borderBottom: "1px solid #f3f4f6" }}>{p.year}</td>
              <td style={{ padding: "8px 12px", borderBottom: "1px solid #f3f4f6" }}>{p.published ? "✓" : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
