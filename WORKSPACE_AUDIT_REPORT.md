# HR Management Workspace – Full-Stack Audit Report

**Date:** 2025-02-20  
**Scope:** Workspace structure, Frontend (hr_management), Backend (rhBackFast inferred from frontend), Alignment & Implementation Guidelines

---

## PHASE 1 – WORKSPACE AUDIT

### 1.1 Workspace Structure

| Item | Finding |
|------|--------|
| **Root** | Single application at repo root (no monorepo). |
| **Package** | One `package.json`: app name `"hr"`, private, `"type": "module"`. |
| **Build** | Vite 7.x, TypeScript 5.9, React 19. |
| **Backend location** | **Backend "rhBackFast" is not present in this workspace.** Docker Compose references `../rhBack` (Django) and is commented; no `rhBackFast` or `rhBack` directory under current workspace. Backend expectations below are inferred from frontend API usage and types. |

### 1.2 Applications & Packages

| Application | Path | Role |
|-------------|------|------|
| **hr_management (frontend)** | `.` (root) | React SPA – HR management UI. |
| **Shared modules** | `src/services`, `src/hooks`, `src/store`, `src/types`, `src/utils` | Services, React Query hooks, Redux, types, helpers. |

No separate shared npm packages; everything lives inside `src/`.

### 1.3 Architectural Patterns & Conventions

| Area | Pattern / Convention |
|------|----------------------|
| **Routing** | React Router 7 – `createBrowserRouter`, route config in `src/routes/` (e.g. `routesProvider`, `admin_routes`, `hr_routes`, `administration_routes`, `auth_routes`, `standalone_routes`). |
| **State** | **Redux (RTK)** for user + app state; **TanStack React Query** for server state (CRUD, lists, permissions). |
| **Auth** | JWT in localStorage; `AuthService` (login/refresh/logout); `AuthContext` + `useAuth`; axios interceptors for Bearer and 401 refresh. |
| **API** | Central `axiosInstance` (baseURL from `config.API_ROUTE`); services in `userAppService.ts`, `UserManagementApiService.ts`, `rbacService.ts`, `authService.ts`, etc. |
| **i18n** | react-i18next; locales under `public/locales/`. |
| **UI** | PrimeReact, Tailwind, MUI (partial), custom layouts (`AdminLayout`, `HRLayout`, `AdministrationLayout`). |
| **Path alias** | `@/*` → `./src/*` (Vite + tsconfig). |
| **Validation** | Yup in `schemas/userAppSchemas.ts`, `schemas/multiStepEmployeeValidation.ts`. |

### 1.4 Unused, Duplicated, or Dead Code

| Type | Item | Evidence / Action |
|------|------|-------------------|
| **Dead** | `PermissionProvider` (PermissionContext) | Never mounted in `main.tsx` or any layout. Only `AuthProvider`, `PreferencesProvider`, `SecurityProvider` are used. Permission checks use `usePermissions` from `@/hooks/usePermissions` (React Query + userGroupService). |
| **Duplicate naming** | `usePermissions` | Two different hooks: (1) `@/hooks/useUserApp` – list permissions with optional resource filter; (2) `@/hooks/usePermissions` – current user permission checks (hasPermission, canCreate, etc.). No import conflict; different files. |
| **Unused config** | `openaiconfig.yaml` | Points to external spec (`https://metebusiness.com:6780/station/api/V2/schema/`), not HR backend. No `src/api` generated code found. HR app uses manual axios services. |
| **Commented logic** | Protected route redirect | `protectedRoute.tsx`: redirect when `!user` is commented; unauthenticated users can reach admin routes. |
| **Inconsistency** | `userGroupService.getUserEffectivePermissions` | Calls `/api/user-group/user/${userId}/effective-permissions/` (wrong). Correct endpoint used elsewhere: `/api/user/${userId}/effective-permissions/` (UserManagementApiService). **Bug:** permission checks for current user will fail unless backend also exposes the user-group path. |

---

## PHASE 2 – FRONTEND ANALYSIS (hr_management)

### 2.1 Pages & Routes

| Section | Path(s) | Page / Component |
|--------|---------|-------------------|
| **Standalone** | (from standalone_routes) | — |
| **Auth** | `/auth/login`, `/auth/forgot-password` | Login, Forgot password (request, verify OTP, reset, resend OTP) |
| **Admin shell** | `/` | `ProtectedRoute` → `AdminLayout` → `HomePage` |
| **Profile** | `/profil` | User profile |
| **HR** | `/hr` | `HRLayout` |
| **HR – Dashboard** | `/hr/dashboard` | HRDashboard |
| **HR – Employees** | `/hr/employees`, `/hr/employees/create`, `/hr/employees/create-complete`, `/hr/employees/:id`, `/hr/employees/:id/edit` | List, create, multi-step create, detail, edit |
| **HR – Contracts** | `/hr/contracts`, `/hr/contracts/create`, `/hr/contracts/:id`, `/hr/contracts/:id/edit` | List, create, detail, edit |
| **HR – Documents** | `/hr/documents`, `/hr/documents/upload`, `/hr/documents/:id` | List, upload, detail |
| **HR – Reports** | `/hr/reports`, `/hr/reports/builder`, `/hr/reports/salary` | Reports list, report builder, salary reports |
| **Administration** | `/administration` | AdministrationLayout |
| **Admin – Config** | `/administration/services`, `/administration/positions` | Services, Postes (positions) |
| **Admin – Users** | `/administration/users`, `/administration/users/create`, `/administration/users/:id/edit`, `/administration/users/:id/detail` | Users list, create, edit, detail |
| **Admin – RBAC** | `/administration/rbac/groups-management`, `permissions-management`, `groups`, `groups/:id/detail`, `permissions`, `user-groups`, `group-permissions` | Groups/permissions management; some legacy redirects to management pages |
| **Admin – Audit** | `/administration/audit`, `/administration/audit/export` | Audit logs, audit export |
| **Errors** | `*` | 404 Not Found |

### 2.2 State Management Strategy

| Layer | Technology | Usage |
|-------|------------|--------|
| **Server state** | TanStack React Query | CRUD lists, filters, single-entity fetches; cache keys in `QUERY_KEYS` (useUserApp); mutations invalidate relevant queries. |
| **Global client state** | Redux (RTK) | `user` (from token/auth), `app` (e.g. toast); slices: employees, contracts, documents, rbac, organization, audit. |
| **Auth/session** | AuthService + Redux user | Login/refresh/logout; user in store; session warning and refresh in AuthContext. |
| **Permissions** | React Query + usePermissions | Effective permissions and user groups fetched via `userGroupService.getByUser` and `userGroupService.getUserEffectivePermissions` (latter has wrong URL – see 1.4). |

### 2.3 API Service Layer & Endpoints Consumed

**Base URL:** `config.API_ROUTE` (e.g. `http://localhost:8000`). All requests go through `axiosInstance` (Bearer token, 401 refresh, security middleware).

**Services and endpoints:**

- **authService:**  
  `POST /api/login/fa2a3293-533b-4788-a2f0-0b04f7fdf260`,  
  `POST /api/refresh/token/4788-a2f0-0b04f7fdf260-fa2a3293-533b`  
  (hardcoded UUIDs in path; logout endpoint commented.)
- **userAppService:**  
  `/api/service/`, `/api/poste/`, `/api/employe/`, `/api/contrat/`, `/api/document/`, `/api/user/`, `/api/audit_log/`, `/api/historique_contrat/`, `/api/group/`, `/api/permission/`, `/api/user-group/`, `/api/group-permission/`;  
  plus: employe statistics, contrat calculate-salary, payroll-report, statistics, document upload/download/expiring/versions/access-logs/log-access/restore-version/compare-versions, audit export/resource-types/action-types/user-activity/resource-activity, dashboard `hr-statistics`, `recent-activity`, group with-users/with-permissions, user-group by-user/by-group/bulk-assign/bulk-remove, user effective-permissions (wrong path – see 1.4), group-permission by-group/by-permission/bulk-update/matrix.
- **UserManagementApiService:**  
  `POST /api/employees/create-complete/`;  
  user: permissions, has-permission, effective-permissions, permissions/by-resource, permission-sources, activity-statistics, resource-access, active-sessions, revoke-session, revoke-all-sessions, search, permission-matrix;  
  group: hierarchy, set-parent, permissions/by-resource, activity-statistics, permission-matrix, apply-template;  
  user-group, group-permission (CRUD + bulk), permission-template, permission hierarchy, rbac statistics/audit-trail/compliance-report, export/import user-permissions and group-permissions.
- **rbacService:**  
  Subset of above (permission-template, group hierarchy, user validate-permissions, resource-access, permission-matrix, bulk ops, rbac statistics/audit-trail/compliance-report, sessions, user/group search, export/import, permission hierarchy/by-resource/dependencies, validate-assignment, orphaned/unused/without-groups, usage-statistics).
- **notificationService:** `/api/notifications/`.
- **contractNotificationService:** `/api/notifications/contracts/`.
- **auditReportService:** Uses audit log API (filters, export).
- **auditLogger (utils):** `POST /api/audit_log/`.
- **Forgot password:** `/api/forgot-password/request/`, `verify-otp/`, `reset/`, `resend-otp/`.

### 2.4 Authentication & Authorization Logic

- **Auth:** JWT access + refresh; stored in localStorage; decoded for expiry and user id.  
- **Login:** `AuthService.login()` → POST login URL with email/password; on success store tokens + user, optional audit log.  
- **Refresh:** Axios response interceptor on 401 + `code === "token_not_valid"`; `AuthService.refreshToken()`; retry with new access token.  
- **Logout:** Clear tokens/user (optional backend logout commented).  
- **Session:** AuthContext checks expiry, shows warning, extends session (refresh), inactivity logout.

### 2.5 Role-Based Access Control (Frontend)

- **Permission checks:** `usePermissions()` from `@/hooks/usePermissions` → `hasPermission(resource, action)`, `canCreate`/`canRead`/`canUpdate`/`canDelete`, `useHRPermissions()`.  
- **Data source:** `userGroupService.getByUser(user.id)` and `userGroupService.getUserEffectivePermissions(user.id)` (latter URL wrong in userAppService).  
- **Guards:** `PermissionGuard` / `MultiPermissionGuard` (from `@/hooks/usePermissions`) used to hide/redirect by permission.  
- **Superuser:** `user.is_superuser` bypasses permission checks in `usePermissions`.  
- **Route protection:** Protected route does **not** redirect unauthenticated users (commented in `protectedRoute.tsx`).

### 2.6 Forms, Validations, UI Workflows

- **Validation:** Yup in `userAppSchemas.ts` (service, poste, employe, contrat, document, user, audit filters) and `multiStepEmployeeValidation.ts` (multi-step employee creation).  
- **Forms:** React Hook Form + Formik referenced; PrimeReact components; multi-step employee creation with steps (e.g. info, contract, documents).  
- **Flow:** Create/Edit flows for employe, contrat, document, user; RBAC group/permission assignment; audit export with filters and formats.

### 2.7 Current Functional Scope (Implemented in Frontend)

- Auth: login, refresh, logout, forgot password (request, OTP, reset, resend).  
- HR: dashboard (aggregated from employes, contrats, documents, audit logs); employees CRUD + multi-step create; contracts CRUD + salary calc; documents CRUD + upload/download/expiring; reports list, builder, salary.  
- Administration: services & postes CRUD; users CRUD + detail; RBAC (groups, permissions, user-groups, group-permissions, templates, hierarchy, bulk, audit trail, compliance, sessions, search, export/import, permission matrix).  
- Audit: logs list, filters, export (CSV/Excel/PDF).  
- Profile and security (SecurityContext, security settings).  
- Notifications (notification + contract notification services).  
- i18n (fr/en), theme/preferences.

### 2.8 Missing, Partial, or Inconsistent Features

- **Protected route:** Not enforced (redirect commented).  
- **Effective permissions:** Wrong URL in `userAppService.getUserEffectivePermissions` → `/api/user-group/user/...` instead of `/api/user/.../effective-permissions/`.  
- **Auth URLs:** Login/refresh paths contain hardcoded UUIDs; not configurable.  
- **PermissionProvider:** Unused; permission logic lives in hooks only.  
- **Dashboard:** Uses client-side aggregation from lists (employes, contrats, documents, auditLogs) rather than dedicated dashboard API in all cases; `dashboardService.getHRStatistics()` and `getRecentActivity()` exist but may not be used everywhere (e.g. HRDashboard uses hooks for lists).

### 2.9 UI/UX Structure & Component Reusability

- **Layout hierarchy:** `ProtectedRoute` → `AdminLayout` (Sidebar + SidebarMob + Outlet) → section layouts (`HRLayout`, `AdministrationLayout`) → page components.  
- **Sidebar:** Menu groups and items; nav by path; mobile variant.  
- **Reusable:** TablePagination, BreadCumb, Loading, PermissionGuard, RBAC dialogs (UserGroup, Group, Permission, BulkUserAssignment), DocumentUploader, ContractHistoryView, ExpirationTracker, etc.  
- **Design:** PrimeReact + Tailwind; some MUI; consistent card/button/tag usage.

### 2.10 Data Flow (API → State → UI)

- **Lists:** Page/hook calls service (e.g. employeService.getWithFilters) → React Query `queryFn` → response stored in query cache → component reads from hook (e.g. `useEmployes().employes`).  
- **Mutations:** Form submit → mutation (e.g. employeService.create) → onSuccess invalidate queries → list/detail refetch.  
- **User:** App init and login → AuthService stores user → Redux `setUserAction` → selectors (e.g. userSelector) → AuthContext and layout.  
- **Permissions:** On load, usePermissions runs queries for user groups and effective permissions → derived `hasPermission` → PermissionGuard and UI visibility.

---

## PHASE 3 – BACKEND ANALYSIS (rhBackFast)

**Note:** The backend codebase **rhBackFast** (or rhBack) was **not found in this workspace**. The following is inferred from frontend consumption (endpoints, types, and docker-compose comments).

### 3.1 Inferred API Architecture

- **Expected base:** Django (docker-compose: `DJANGO_SETTINGS_MODULE=rhBack.settings.production`). Name "rhBackFast" may indicate a FastAPI service or a different project; frontend is written for REST with Django-style trailing slashes and pagination (`results`, `count`, `next`, `previous`).  
- **Auth:** JWT (access + refresh); frontend expects `access`, `refresh`, `user` in login response; 401 with `code: "token_not_valid"` for refresh.

### 3.2 Expected Core Entities (from frontend types)

- **HR:** Service, Poste, Employe, Contrat, Document, HistoriqueContrat.  
- **Identity & RBAC:** User, Group, Permission, UserGroup, GroupPermission, PermissionTemplate.  
- **System:** AuditLog.

### 3.3 Expected API Endpoints (from frontend usage)

Grouped by resource; all under `/api/` with trailing slashes where used.

| Resource | Endpoints (inferred) |
|----------|----------------------|
| **Auth** | POST login (path with UUID), POST refresh (path with UUID), optional POST logout. |
| **Service** | GET/POST `/api/service/`, GET/PUT/DELETE `/api/service/:id/`. |
| **Poste** | GET/POST `/api/poste/`, GET/PUT/DELETE `/api/poste/:id/`, filter by service. |
| **Employe** | GET/POST `/api/employe/`, GET/PUT/DELETE `/api/employe/:id/`, statistics, filters (search, poste_id, service, statut_emploi). |
| **Employees (composite)** | POST `/api/employees/create-complete/` (FormData: employee, contract, documents). |
| **Contrat** | GET/POST `/api/contrat/`, GET/PUT/DELETE `/api/contrat/:id/`, by employe/poste/service, calculate-salary, payroll-report, statistics, filters. |
| **Document** | GET/POST `/api/document/`, GET/PUT/DELETE `/api/document/:id/`, by employe, upload, download, expiring, preview, versions, access-logs, log-access, restore-version, compare-versions. |
| **User** | CRUD `/api/user/`, permissions, has-permission, effective-permissions, permissions/by-resource, permission-sources, activity-statistics, resource-access, active-sessions, revoke-session, revoke-all-sessions, search, permission-matrix. |
| **Group** | CRUD `/api/group/`, hierarchy, set-parent, children, ancestors, with-users, with-permissions, permissions/by-resource, activity-statistics, permission-matrix, apply-template. |
| **UserGroup** | CRUD `/api/user-group/`, by-user, by-group, bulk-assign, bulk-remove, bulk-update-status. |
| **GroupPermission** | CRUD `/api/group-permission/`, by-group, bulk-update, bulk-grant, bulk-revoke. |
| **Permission** | GET `/api/permission/`, by-resource, resources, hierarchy, by-resource, dependencies, orphaned, usage-statistics. |
| **PermissionTemplate** | CRUD `/api/permission-template/`. |
| **Audit** | GET/POST `/api/audit_log/`, statistics, export, resource-types, action-types, user-activity, resource-activity. |
| **Dashboard** | GET `/api/dashboard/hr-statistics/`, `/api/dashboard/recent-activity/`. |
| **RBAC** | `/api/rbac/statistics/`, audit-trail, compliance-report, export/user-permissions, import/user-permissions, export/group-permissions, import/group-permissions. |
| **Notifications** | `/api/notifications/`, `/api/notifications/contracts/`. |
| **Forgot password** | request, verify-otp, reset, resend-otp. |

### 3.4 Inconsistencies / Risks (from frontend only)

- **Effective permissions:** Frontend calls both `/api/user/:id/effective-permissions/` (UserManagementApiService, usePermissions via userAppService) and, incorrectly in userAppService, `/api/user-group/user/:id/effective-permissions/`. Backend should expose one canonical endpoint; frontend must use it consistently.  
- **Login/refresh paths:** Hardcoded UUIDs in URL; backend may expect different paths or no UUIDs.  
- **Pagination:** Frontend expects `{ results, count, next?, previous? }`; backend must match.  
- **Employee create:** Two entry points – `/api/employe/` (single) and `/api/employees/create-complete/` (composite); backend must support both if frontend is unchanged.

---

## PHASE 4 – FRONTEND ↔ BACKEND ALIGNMENT

### 4.1 Feature Mapping (Backend vs Frontend)

| Backend feature (inferred) | Frontend status | Notes |
|----------------------------|-----------------|--------|
| JWT login/refresh | ✅ Implemented | Hardcoded path UUIDs; refresh in interceptor. |
| Logout | ⚠️ Partial | Client-only; backend logout commented. |
| Forgot password (request, OTP, reset, resend) | ✅ Implemented | Dedicated page and endpoints. |
| Service CRUD | ✅ Implemented | userAppService + useServices. |
| Poste CRUD | ✅ Implemented | userAppService + usePostes. |
| Employe CRUD + filters/statistics | ✅ Implemented | userAppService + hooks; list/detail/create/edit. |
| Create-complete employee | ✅ Implemented | UserManagementApiService + multi-step page. |
| Contrat CRUD + calculate-salary, payroll-report, statistics | ✅ Implemented | userAppService + hooks. |
| Document CRUD + upload/download/expiring/preview/versions/access | ✅ Implemented | userAppService; some endpoints may be optional. |
| User CRUD | ✅ Implemented | userService + admin users section. |
| User permissions / effective-permissions / has-permission / matrix / activity / sessions | ✅ Implemented | UserManagementApiService / rbacService; effective-permissions URL bug in userAppService. |
| Group CRUD + hierarchy / set-parent / with-users / with-permissions / apply-template | ✅ Implemented | userAppService + UserManagementApiService + rbacService. |
| UserGroup / GroupPermission CRUD + bulk | ✅ Implemented | userAppService + UserManagementApiService. |
| Permission list / hierarchy / by-resource / dependencies / orphaned / usage | ✅ Implemented | rbacService / UserManagementApiService. |
| Permission template CRUD + apply | ✅ Implemented | rbacService + UserManagementApiService. |
| RBAC statistics, audit-trail, compliance, export/import | ✅ Implemented | rbacService + UserManagementApiService. |
| Audit log list/filters/export/statistics/resource-types/action-types/user-activity/resource-activity | ✅ Implemented | userAppService.auditLogService + auditReportService. |
| Dashboard hr-statistics, recent-activity | ✅ Implemented | dashboardService; HRDashboard also uses list hooks. |
| Notifications (general + contracts) | ✅ Implemented | notificationService, contractNotificationService. |
| HistoriqueContrat | ✅ Implemented | userAppService + ContractHistoryView. |
| Route protection (redirect when unauthenticated) | ❌ Missing | Redirect in protectedRoute commented. |
| Permission-based UI (guards) | ✅ Implemented | PermissionGuard; depends on correct effective-permissions URL. |

### 4.2 Missing or Misaligned Functionality

1. **Unenforced protected route** – Unauthenticated users can open admin routes.  
2. **Wrong effective-permissions URL** – `userAppService.getUserEffectivePermissions` → `/api/user-group/user/${userId}/effective-permissions/`; should be `/api/user/${userId}/effective-permissions/` to match backend and UserManagementApiService.  
3. **Configurable auth endpoints** – Login/refresh paths should come from config/env, not hardcoded UUIDs.  
4. **Optional backend logout** – Decide whether to call backend logout and re-enable it.  
5. **Dashboard data source** – Align HR dashboard with backend: use `dashboardService.getHRStatistics()` and `getRecentActivity()` where appropriate instead of only client-side aggregation.  
6. **Pagination/filtering/sorting** – Ensure frontend params (page, limit, ordering, filter names) match backend exactly.

### 4.3 Alignment Checklist

- **API contracts:** Types in `user_app.ts` are aligned with backend comments; keep DTOs in sync when backend changes.  
- **Error handling:** Frontend uses `handleAPIError`, `parseApiError` (errorHandling.ts); ensure backend error shape (e.g. detail, code) is consistent.  
- **Pagination:** Use `ApiResponse<T>` (results, count, next, previous) everywhere list endpoints are used.  
- **RBAC:** Frontend expects resource/action model; backend must return effective permissions in the shape used by `usePermissions` (resource, action).  
- **Role-based UI:** Keep using PermissionGuard and useHRPermissions so that when effective-permissions is fixed, all guarded UI respects backend permissions.

---

## PHASE 5 – IMPLEMENTATION GUIDELINES

### 5.1 Step-by-Step Plan to Align Frontend with Backend

1. **Fix effective-permissions URL (critical)**  
   - In `userAppService.ts`, change `getUserEffectivePermissions` to call `/api/user/${userId}/effective-permissions/` (e.g. use `API_ENDPOINTS.USERS` + `${userId}/effective-permissions/`).  
   - Verify no other code relies on `/api/user-group/user/.../effective-permissions/`.

2. **Re-enforce protected route**  
   - In `protectedRoute.tsx`, uncomment and apply redirect when `!user`: `<Navigate to="/auth/login" state={{ from: location }} replace />`.  
   - Ensure login redirects back to `location.state?.from` after successful login if desired.

3. **Configurable auth endpoints**  
   - Move login and refresh URL paths to `config.tsx` or env (e.g. `VITE_LOGIN_PATH`, `VITE_REFRESH_PATH`) and use in `authService.ts`.  
   - Remove or parameterize hardcoded UUIDs in paths.

4. **Optional: Backend logout**  
   - If backend exposes POST `/api/logout/`, uncomment and use it in `AuthService.logout()` before clearing local storage.

5. **Dashboard**  
   - In HRDashboard, consider using `dashboardService.getHRStatistics()` and `getRecentActivity()` as primary source and use list hooks only for supplementary or fallback data, so backend remains single source of truth for dashboard metrics.

6. **API contract and errors**  
   - When backend is available, compare response shapes (list, error, validation) with `user_app.ts` and `errorHandling.ts`; adjust types and parsers if needed.  
   - Confirm pagination and filter query parameter names with backend.

7. **Remove or use PermissionProvider**  
   - Either remove `PermissionContext` / `PermissionProvider` if unused, or integrate it and migrate to a single permission source to avoid confusion.

### 5.2 What to Keep

- Existing UI/UX and design system (PrimeReact, Tailwind, layout structure).  
- Component structure and business logic philosophy (services + React Query + Redux for user/app).  
- Naming and route structure; extend only where new backend features are added.

### 5.3 What to Avoid

- Full rewrite; extend and align only.  
- Changing design system or breaking existing flows.  
- Introducing new state patterns (keep React Query + Redux as is).

### 5.4 Technical Risks & Mitigation

| Risk | Mitigation |
|------|------------|
| Backend not in repo | Keep frontend contract (types + endpoints) documented; validate against backend when available (e.g. OpenAPI or manual tests). |
| Effective-permissions wrong | Fix URL once; run permission-guarded flows and verify with real backend. |
| Auth path changes | Centralize auth URLs in config so one change updates login and refresh. |
| Pagination/query mismatch | Document expected query params per endpoint; add integration tests when backend is available. |

---

## DELIVERABLES SUMMARY

### Feature mapping table (high level)

| Area | Backend (inferred) | Frontend | Status |
|------|--------------------|----------|--------|
| Auth | Login, refresh, optional logout | authService, AuthContext | ✅ Partial (URLs, logout) |
| Forgot password | request, OTP, reset, resend | Forgot password page | ✅ |
| HR core | Service, Poste, Employe, Contrat, Document, HistoriqueContrat | userAppService, hooks, pages | ✅ |
| Employee create-complete | POST /api/employees/create-complete/ | UserManagementApiService, multi-step page | ✅ |
| Users & RBAC | User, Group, Permission, UserGroup, GroupPermission, templates, RBAC APIs | UserManagementApiService, rbacService, userAppService, pages | ✅ (bug: effective-permissions URL) |
| Audit | Logs, export, statistics, filters | auditLogService, auditReportService | ✅ |
| Dashboard | hr-statistics, recent-activity | dashboardService; HRDashboard | ✅ (align usage) |
| Notifications | notifications, contracts | notificationService, contractNotificationService | ✅ |
| Route protection | N/A | ProtectedRoute | ❌ Redirect disabled |

### Missing or misaligned list

1. Protected route redirect disabled.  
2. Wrong effective-permissions URL in userAppService.  
3. Hardcoded auth path UUIDs.  
4. Optional: backend logout not called.  
5. Dashboard: prefer backend dashboard API over client aggregation where applicable.  
6. Unused PermissionProvider / PermissionContext.

### Actionable roadmap

1. Fix `getUserEffectivePermissions` URL in `userAppService.ts`.  
2. Re-enable redirect in `protectedRoute.tsx` when `!user`.  
3. Move auth endpoint paths to config/env and use in authService.  
4. (Optional) Enable backend logout and dashboard API as primary.  
5. Clean up or integrate PermissionProvider.  
6. When backend is available: validate all endpoints, pagination, and error shapes; update types if needed.

### Architectural recommendations

- **Single permission source:** Keep using one hook (`usePermissions` from `@/hooks/usePermissions`) and one effective-permissions endpoint; fix userAppService so all permission checks use the correct backend URL.  
- **API layer:** Keep services as the single place for endpoint URLs and request/response handling; avoid duplicating endpoint strings across services (e.g. effective-permissions).  
- **Backend in repo:** If possible, add backend (rhBackFast/rhBack) to the same repo or document its API (OpenAPI) and link it from this project for alignment checks.

---

*End of audit report.*
