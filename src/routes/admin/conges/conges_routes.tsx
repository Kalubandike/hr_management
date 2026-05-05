import React, { lazy } from "react";
import { Navigate } from "react-router";
import CongeLayout from "@/pages/admin/conges/layout";

const TypesCongesPage = lazy(
  () => import("@/pages/admin/conges/types/TypesCongesPage"),
);
const CongesPage = lazy(() => import("@/pages/admin/conges/demandes/CongesPage"));
const DemandeFormPage = lazy(
  () => import("@/pages/admin/conges/demandes/DemandeFormPage"),
);
const DemandeDetailPage = lazy(
  () => import("@/pages/admin/conges/demandes/DemandeDetailPage"),
);
const SoldesPage = lazy(() => import("@/pages/admin/conges/soldes/SoldesPage"));
const SoldeFormPage = lazy(
  () => import("@/pages/admin/conges/soldes/SoldeFormPage"),
);
const JoursFeriesPage = lazy(
  () => import("@/pages/admin/conges/jours-feries/JoursFeriesPage"),
);
const StatistiquesPage = lazy(
  () => import("@/pages/admin/conges/statistiques/StatistiquesPage"),
);
const CalendrierPage = lazy(
  () => import("@/pages/admin/conges/calendrier/CalendrierPage"),
);

export const congesRoutes = [
  {
    path: "/conges",
    element: <CongeLayout />,
    handle: { label: "Conges" },
    children: [
      { index: true, element: <Navigate to="/conges/demandes/" replace /> },
      {
        path: "demandes",
        handle: { label: "Demandes de congés" },
        children: [
          {
            index: true,
            element: <CongesPage />,
          },
          {
            path: "new",
            element: <DemandeFormPage />,
            handle: { label: "Nouvelle demande" },
          },
          {
            path: ":id",
            element: <DemandeDetailPage />,
            handle: { label: "Détails de la demande" },
          },
        ],
      },
      {
        path: "types",
        element: <TypesCongesPage />,
        handle: { label: "Types de congés" },
      },
      {
        path: "soldes",
        handle: { label: "Soldes de congés" },
        children: [
          { index: true, element: <SoldesPage /> },
          {
            path: "new",
            element: <SoldeFormPage />,
            handle: { label: "Nouveau solde" },
          },
          {
            path: ":id/edit",
            element: <SoldeFormPage />,
            handle: { label: "Modifier solde" },
          },
        ],
      },
      {
        path: "jours-feries",
        element: <JoursFeriesPage />,
        handle: { label: "Jours fériés" },
      },
      {
        path: "calendrier",
        element: <CalendrierPage />,
        handle: { label: "Calendrier" },
      },
      {
        path: "statistiques",
        element: <StatistiquesPage />,
        handle: { label: "Statistiques et rapports" },
      },
    ],
  },
];
