import { createBrowserRouter } from "react-router";
import { Shell } from "./Shell";
import { LoginPage } from "@/pages/login/ui/LoginPage";
import { DashboardPage } from "@/pages/dashboard/ui/DashboardPage";
import { LeadsPage } from "@/pages/leads/ui/LeadsPage";
import { ProductsPage } from "@/pages/products/ui/ProductsPage";
import { ProjectsPage } from "@/pages/projects/ui/ProjectsPage";
import { SettingsPage } from "@/pages/settings/ui/SettingsPage";
import { AuthGuard } from "./AuthGuard";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    element: <AuthGuard />,
    children: [
      {
        element: <Shell />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: "leads", element: <LeadsPage /> },
          { path: "products", element: <ProductsPage /> },
          { path: "projects", element: <ProjectsPage /> },
          { path: "settings", element: <SettingsPage /> },
        ],
      },
    ],
  },
]);
