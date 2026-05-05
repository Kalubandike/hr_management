import { lazy } from 'react';
import { Navigate } from 'react-router';
import AdministrationLayout from '@/pages/admin/administration/layout';

// Lazy load components for better performance
const ServicesPage = lazy(() => import('@/pages/admin/administration/config/ServicesPage'));
const PostesPage = lazy(() => import('@/pages/admin/administration/config/PostesPage'));

const UsersPage = lazy(() => import('@/pages/admin/administration/users/UsersPage'));
const UserFormPage = lazy(() => import('@/pages/admin/administration/users/UserFormPage'));

const PermissionsManagementPage = lazy(() => import('@/pages/admin/administration/rbac/PermissionsManagementPage'));
const GroupsManagementPage = lazy(() => import('@/pages/admin/administration/rbac/GroupsManagementPage'));
const GroupDetailPage = lazy(() => import('@/pages/admin/administration/rbac/GroupDetailPage'));
const GroupPermissionMatrixPage = lazy(() => import('@/pages/admin/administration/rbac/GroupPermissionMatrixPage'));
const UserDetailPage = lazy(() => import('@/pages/admin/administration/users/UserDetailPage'));

const AuditLogsPage = lazy(() => import('@/pages/admin/administration/audit/AuditLogsPage'));
const AuditExportPage = lazy(() => import('@/pages/admin/administration/audit/AuditExportPage'));

export const administrationRoutes = [
  {
    path: '/administration',
    element: <AdministrationLayout />,
    handle: { label: 'Administration' },
    children: [
      // Configuration
      {
            index: true,
            element: <Navigate to="/administration/users/" replace />,
          },
          {
            path: 'services',
            element: <ServicesPage />,
            handle: { label: 'Services' },
          },
          {
            path: 'positions',
            element: <PostesPage />,
            handle: { label: 'Postes' },
          },

      // Utilisateurs
      {
        path: 'users',
        handle: { label: 'Utilisateurs' },
        children: [
          {
            index: true,
            element: <UsersPage />,
            handle: { label: 'Gestion des utilisateurs' },
          },
          {
            path: 'create',
            element: <UserFormPage />,
            handle: { label: 'Nouvel utilisateur' },
          },
          {
            path: ':id/edit',
            element: <UserFormPage />,
            handle: { label: 'Modifier utilisateur' },
          },
          {
            path: ':id/detail',
            element: <UserDetailPage />,
            handle: { label: 'Détail utilisateur' },
          },
        ],
      },

      // RBAC
      {
        path: 'rbac',
        handle: { label: 'RBAC' },
        children: [
          // Unified pages (new primary routes)
          {
            path: 'groups-management',
            element: <GroupsManagementPage />,
            handle: { label: 'Gestion des Groupes' },
          },
          {
            path: 'permissions-management',
            handle: { label: 'Gestion des Permissions' },
            children: [
          {
            index: true,
            element: <PermissionsManagementPage />,
          },
          {
            path: 'group-permission-matrix',
            element: <GroupPermissionMatrixPage />,
            handle: { label: 'Matrice des Permissions' },
          },
        ],
          },
          
          // Individual pages (legacy routes with redirections)
          {
            path: 'groups',
            element: <Navigate to="/administration/rbac/groups-management" replace />,
            handle: { label: 'Groupes RBAC' },
          },
          {
            path: 'groups/:id/detail',
            element: <GroupDetailPage />,
            handle: { label: 'Détail groupe' },
          },
          {
            path: 'permissions',
            element: <Navigate to="/administration/rbac/permissions-management" replace />,
            handle: { label: 'Permissions' },
          },
          {
            path: 'user-groups',
            element: <Navigate to="/administration/rbac/groups-management" replace />,
            handle: { label: 'Assignations utilisateur-groupe' },
          },
          {
            path: 'group-permissions',
            element: <Navigate to="/administration/rbac/permissions-management" replace />,
            handle: { label: 'Permissions de groupe' },
          },
        ],
      },

      // Audit
      {
        path: 'audit',
        handle: { label: 'Audit' },
        children: [
          {
            index: true,
            element: <AuditLogsPage />,
            handle: { label: 'Logs d\'audit' },
          },
          {
            path: 'export',
            element: <AuditExportPage />,
            handle: { label: 'Export d\'audit' },
          },
        ],
      },
    ],
  },
];