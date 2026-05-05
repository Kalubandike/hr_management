import React, { lazy } from "react";
import { Navigate } from "react-router";
import PaieLayout from "@/pages/admin/paie/layout";

const DashboardPage = lazy(
  () => import("@/pages/admin/paie/dashboard/DashboardPage"),
);
const PeriodesPage = lazy(
  () => import("@/pages/admin/paie/periodes/PeriodesPage"),
);
const PeriodeDetailPage = lazy(
  () => import("@/pages/admin/paie/periodes/PeriodeDetailPage"),
);
const EntreesPage = lazy(
  () => import("@/pages/admin/paie/entrees/EntreesPage"),
);
const EntreeDetailPage = lazy(
  () => import("@/pages/admin/paie/entrees/EntreeDetailPage"),
);
const EntreeEditPage = lazy(
  () => import("@/pages/admin/paie/entrees/EntreeFormPage"),
);
const RetenuesPage = lazy(
  () => import("@/pages/admin/paie/retenues/RetenuesPage"),
);
const RetenueFormPage = lazy(
  () => import("@/pages/admin/paie/retenues/RetenueFormPage"),
);
const AlertesPage = lazy(
  () => import("@/pages/admin/paie/alertes/AlertesPage"),
);
const ExportsPage = lazy(
  () => import("@/pages/admin/paie/exports/ExportsPage"),
);
const StatistiquesPage = lazy(
  () => import("@/pages/admin/paie/statistiques/StatistiquesPage"),
);

export const paieRoutes = [
  {
    path: "/paie",
    element: <PaieLayout />,
    handle: { label: "Paie" },
    children: [
      { index: true, element: <Navigate to="/paie/dashboard/" replace /> },
      {
        path: "dashboard",
        element: <DashboardPage />,
        handle: { label: "Dashboard" },
      },
      {
        path: "periodes",
        handle: { label: "Périodes de paie" },
        children: [
          {
            index: true,
            element: <PeriodesPage />,
          },
          {
            path: ":id",
            element: <PeriodeDetailPage />,
            handle: { label: "Détails de la période" },
          },
        ],
      },
      {
        path: "entrees",
        handle: { label: "Entrées de paie" },
        children: [
          {
            index: true,
            element: <EntreesPage />,
          },
          {
            path: ":id",
            element: <EntreeDetailPage />,
            handle: { label: "Détails de l'entrée" },
          },
          {
            path: ":id/edit",
            element: <EntreeEditPage />,
            handle: { label: "Modifier l'entrée" },
          },
        ],
      },
      {
        path: "retenues",
        handle: { label: "Retenues employés" },
        children: [
          {
            index: true,
            element: <RetenuesPage />,
          },
          {
            path: "new",
            element: <RetenueFormPage />,
            handle: { label: "Nouvelle retenue" },
          },
          {
            path: ":id/edit",
            element: <RetenueFormPage />,
            handle: { label: "Modifier retenue" },
          },
        ],
      },
      {
        path: "alertes",
        element: <AlertesPage />,
        handle: { label: "Alertes" },
      },
      {
        path: "exports",
        element: <ExportsPage />,
        handle: { label: "Exports" },
      },
      {
        path: "statistiques",
        element: <StatistiquesPage />,
        handle: { label: "Statistiques et rapports" },
      },
    ],
  },
];
