import { Toaster } from "@/components/ui/sonner";
import { createRootRoute, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import "@xyflow/react/dist/style.css";

const RootLayout = () => (
  <>
    <Outlet />
    <TanStackRouterDevtools />
    <Toaster />
  </>
);

export const Route = createRootRoute({ component: RootLayout });
