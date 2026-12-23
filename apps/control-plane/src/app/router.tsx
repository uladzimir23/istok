import { createBrowserRouter } from "react-router";
import { Shell } from "./Shell";
import { LoginPage } from "@/pages/login/ui/LoginPage";
import { DashboardPage } from "@/pages/dashboard/ui/DashboardPage";
import { LeadsPage } from "@/pages/leads/ui/LeadsPage";
import { LeadDetailPage } from "@/pages/leads/ui/LeadDetailPage";
import { LeadCreatePage } from "@/pages/leads/ui/LeadCreatePage";
import { ProductsPage } from "@/pages/products/ui/ProductsPage";
import { ProductEditPage } from "@/pages/products/ui/ProductEditPage";
import { ProductCreatePage } from "@/pages/products/ui/ProductCreatePage";
import { ProjectsPage } from "@/pages/projects/ui/ProjectsPage";
import { ProjectEditPage } from "@/pages/projects/ui/ProjectEditPage";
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
          {
            path: "leads",
            element: <LeadsPage />,
            children: [
              { path: "new", element: <LeadCreatePage /> },
              { path: ":id", element: <LeadDetailPage /> },
            ],
          },
          {
            path: "products",
            element: <ProductsPage />,
            children: [
              { path: "new", element: <ProductCreatePage /> },
              { path: ":id", element: <ProductEditPage /> },
            ],
          },
          { path: "projects", element: <ProjectsPage /> },
          { path: "projects/:id", element: <ProjectEditPage /> },
          { path: "settings", element: <SettingsPage /> },
        ],
      },
    ],
  },
]);
