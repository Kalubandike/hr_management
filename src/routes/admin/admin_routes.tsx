import AdminLayout from "@/layouts/AdminLayout";

import UserProfile from "@/pages/admin/profil/page";
import HomePage from "@/pages/admin/page";
import ProtectedRoute from "../protectedRoute";
import { administrationRoutes } from "./administration/administration_routes";
import { hrRoutes } from "./hr/hr_routes";
import { congesRoutes } from "./conges/conges_routes";
import { paieRoutes } from "./paie/paie_routes";

export const adminRoutes = [
  {
    path: "/",
    element: <ProtectedRoute />,
    handle: { label: "Accueil" },
    children: [
      {
        element: <AdminLayout />,
        children: [
          {
            index: true,
            element: <HomePage />,
            handle: { label: "Accueil" },
          },
          {
            path: "profil",
            element: <UserProfile />,
            handle: { label: "profil" },
          },
          ...administrationRoutes,
          ...hrRoutes,
          ...congesRoutes,
          ...paieRoutes
        ],
      },
    ],
  },
];
