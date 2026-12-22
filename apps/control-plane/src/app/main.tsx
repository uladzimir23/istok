import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";
import { ToastProvider } from "@istok/design-system";
import { QueryProvider } from "./QueryProvider";
import { AuthProvider } from "./auth";
import { router } from "./router";
import "@istok/design-system/styles";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryProvider>
      <AuthProvider>
        <RouterProvider router={router} />
        <ToastProvider />
      </AuthProvider>
    </QueryProvider>
  </StrictMode>,
);
