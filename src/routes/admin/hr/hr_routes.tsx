import React, { lazy } from "react";
import { Navigate } from "react-router";
import HRLayout from "@/pages/admin/hr/layout";

// Lazy load components for better performance
const HRDashboard = lazy(() => import("@/pages/admin/hr/dashboard/HRDashboard"));

const EmployeesPage = lazy(() => import("@/pages/admin/hr/employees/EmployeesPage"));
const OrganigrammePage = lazy(() => import("@/pages/admin/hr/organigramme/OrganigrammePage"));
const EmployeeDetailPage = lazy(() => import("@/pages/admin/hr/employees/EmployeeDetailPage"));
const EmployeeFormPage = lazy(() => import("@/pages/admin/hr/employees/EmployeeFormPage"));
const EmployeeMultiStepCreationPage = lazy(() => import("@/pages/admin/hr/employees/EmployeeMultiStepCreationPage"));

const ContractsPage = lazy(() => import("@/pages/admin/hr/contracts/ContractsPage"));
const ContractFormPage = lazy(() => import("@/pages/admin/hr/contracts/ContractFormPage"));
const ContractDetailPage = lazy(() => import("@/pages/admin/hr/contracts/ContractDetailPage"));

const DocumentsPage = lazy(() => import("@/pages/admin/hr/documents/DocumentsPage"));
const DocumentUploadPage = lazy(() => import("@/pages/admin/hr/documents/DocumentUploadPage"));
const DocumentDetailPage = lazy(() => import("@/pages/admin/hr/documents/DocumentDetailPage"));
const DocumentComparisonPage = lazy(() => import("@/pages/admin/hr/documents/DocumentComparisonPage"));

const ReportsPage = lazy(() => import("@/pages/admin/hr/reports/ReportsPage"));
const ReportBuilderPage = lazy(() => import("@/pages/admin/hr/reports/ReportBuilderPage"));
const SalaryReportsPage = lazy(() => import("@/pages/admin/hr/reports/SalaryReportsPage"));
const PayrollReportPage = lazy(() => import("@/pages/admin/hr/reports/PayrollReportPage"));

export const hrRoutes = [
  {
    path: "/hr",
    element: <HRLayout />,
    handle: { label: "Ressources Humaines" },
    children: [
      {
        index: true,
        element: <Navigate to="/hr/dashboard/" replace />,
      },
      
      // Dashboard
      {
        path: "dashboard",
        element: <HRDashboard />,
        handle: { label: "Tableau de bord" },
      },

      // Organigramme
      {
        path: "organigramme",
        element: <OrganigrammePage />,
        handle: { label: "Organigramme" },
      },

      // Employés
      {
        path: "employees",
        handle: { label: "Employés" },
        children: [
          {
            index: true,
            element: <EmployeesPage />,
            handle: { label: "Liste des employés" },
          },
          {
            path: "create",
            element: <EmployeeFormPage />,
            handle: { label: "Nouvel employé" },
          },
          {
            path: "create-complete",
            element: <EmployeeMultiStepCreationPage />,
            handle: { label: "Création complète employé" },
          },
          {
            path: ":id",
            element: <EmployeeDetailPage/>,
            handle: { label: "Détails employé" },
          },
          {
            path: ":id/edit",
            element: <EmployeeFormPage />,
            handle: { label: "Modifier employé" },
          },
        ],
      },

      // Contrats
      {
        path: "contracts",
        handle: { label: "Contrats" },
        children: [
          {
            index: true,
            element: <ContractsPage />,
            handle: { label: "Liste des contrats" },
          },
          {
            path: "create",
            element: <ContractFormPage />,
            handle: { label: "Nouveau contrat" },
          },
          {
            path: ":id",
            element: <ContractDetailPage />,
            handle: { label: "Détails contrat" },
          },
          {
            path: ":id/edit",
            element: <ContractFormPage />,
            handle: { label: "Modifier contrat" },
          },
        ],
      },

      // Documents
      {
        path: "documents",
        handle: { label: "Documents" },
        children: [
          {
            index: true,
            element: <DocumentsPage />,
            handle: { label: "Gestion des documents" },
          },
          {
            path: "upload",
            element: <DocumentUploadPage />,
            handle: { label: "Télécharger document" },
          },
          {
            path: ":id",
            element: <DocumentDetailPage />,
            handle: { label: "Détails document" },
          },
          {
            path: ":id/compare",
            element: <DocumentComparisonPage />,
            handle: { label: "Comparaison de versions" },
          },
        ],
      },

      // Reports
      {
        path: "reports",
        handle: { label: "Rapports" },
        children: [
          {
            index: true,
            element: <ReportsPage />,
            handle: { label: "Liste des rapports" },
          },
          {
            path: "builder",
            element: <ReportBuilderPage />,
            handle: { label: "Constructeur de rapport" },
          },
          {
            path: "salary",
            element: <SalaryReportsPage />,
            handle: { label: "Rapports de salaire" },
          },
          {
            path: "payroll",
            element: <PayrollReportPage />,
            handle: { label: "Rapport de paie" },
          },
        ],
      },

    ],
  },
];
