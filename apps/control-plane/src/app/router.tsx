import { createBrowserRouter, Navigate } from "react-router";
import { Shell } from "./Shell";
import { LoginPage } from "@/pages/login/ui/LoginPage";
import { ProductsPage } from "@/pages/products/ui/ProductsPage";
import { ProjectsPage } from "@/pages/projects/ui/ProjectsPage";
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
          { index: true, element: <Navigate to="/products" replace /> },
          { path: "products", element: <ProductsPage /> },
          { path: "projects", element: <ProjectsPage /> },
        ],
      },
    ],
  },
]);
