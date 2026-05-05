import NotFound from "@/pages/404";
import Forbidden from "@/pages/403";
import ServerError from "@/pages/500";
import { standaloneRoutes } from "./standalone/standalone_routes";
import { authRoutes } from "./auth/auth_routes";
import { adminRoutes } from "./admin/admin_routes";

export const routes = [
  ...standaloneRoutes,
  ...authRoutes,
  ...adminRoutes,
  { path: "/403", element: <Forbidden /> },
  { path: "/500", element: <ServerError /> },
  { path: "*", element: <NotFound /> },
];