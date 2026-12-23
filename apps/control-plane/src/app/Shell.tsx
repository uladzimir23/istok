import { Outlet, useLocation } from "react-router";
import {
  AppSidebar,
  IconMenu,
  IconX,
  Logo,
  useSidebar,
} from "@istok/design-system";
import { useAuth } from "./auth";
import { NAV_GROUPS } from "./nav-config";
import { usePbHealth } from "@/shared/lib/usePbHealth";
import { PbStatus } from "@/widgets/pb-status/PbStatus";
import styles from "./Shell.module.scss";

export function Shell() {
  const { logout } = useAuth();
  const location = useLocation();
  const sidebar = useSidebar({ defaultCollapsed: false });
  const health = usePbHealth();

  return (
    <div
      className={styles.shell}
      data-collapsed={sidebar.collapsed || undefined}
      data-mobile-open={sidebar.mobileOpen || undefined}
    >
      {sidebar.mobileOpen && (
        <button
          type="button"
          className={styles.scrim}
          aria-label="Закрыть меню"
          onClick={sidebar.closeMobile}
        />
      )}

      <AppSidebar
        navGroups={NAV_GROUPS}
        collapsed={sidebar.collapsed}
        mobileOpen={sidebar.mobileOpen}
        onToggleCollapse={sidebar.toggle}
        topSlot={
          <div className={styles.brand}>
            <Logo size={20} className={styles.brandLogo} />
            {!sidebar.collapsed && <span>Исток</span>}
          </div>
        }
        footerSlot={
          <div className={styles.footerCol}>
            <PbStatus health={health} collapsed={sidebar.collapsed} />
            <button
              type="button"
              className={styles.logoutBtn}
              onClick={logout}
            >
              {!sidebar.collapsed && "Выйти"}
            </button>
          </div>
        }
        showRecents={false}
      />

      <main className={styles.main}>
        <div className={styles.mobileBar}>
          <button
            type="button"
            className={styles.burger}
            aria-label={sidebar.mobileOpen ? "Закрыть меню" : "Открыть меню"}
            aria-expanded={sidebar.mobileOpen}
            onClick={sidebar.toggleMobile}
          >
            {sidebar.mobileOpen ? <IconX size={18} /> : <IconMenu size={18} />}
          </button>
          <div className={styles.mobileBrand}>
            <Logo size={18} />
            <span>Исток — Панель</span>
          </div>
        </div>

        <div className={styles.content} key={location.pathname.split("/")[1]} data-layout-content>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
