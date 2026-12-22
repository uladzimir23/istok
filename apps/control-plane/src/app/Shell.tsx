import { NavLink, Outlet } from "react-router";
import { useAuth } from "./auth";

export function Shell() {
  const { logout } = useAuth();

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <nav style={{ width: 220, padding: "24px 16px", borderRight: "1px solid #e5e7eb", display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>Исток — Панель</div>
        <NavLink to="/products" style={({ isActive }) => ({ fontWeight: isActive ? 700 : 400 })}>
          Товары
        </NavLink>
        <NavLink to="/projects" style={({ isActive }) => ({ fontWeight: isActive ? 700 : 400 })}>
          Проекты
        </NavLink>
        <button onClick={logout} style={{ marginTop: "auto", cursor: "pointer" }}>
          Выйти
        </button>
      </nav>
      <main style={{ flex: 1, padding: 32 }}>
        <Outlet />
      </main>
    </div>
  );
}
