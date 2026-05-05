import i18n from 'i18next';

// Translation helper function for validation messages
const t = (key: string) => i18n.t(key);

// LoginCredentials interface
export interface LoginCredentials {
  email: string;
  password: string;
}

// Types pour le module user_app - Aligned with rhBack backend
export interface BaseModel {
  id: number;
  created_at: string;
  updated_at: string;
}

// API Response wrapper
export interface ApiResponse<T> {
  results: T[];
  count: number;
  next?: string;
  previous?: string;
}

// User Management Types - Aligned with backend models
export interface Group {
  id: number;
  code: string;
  name: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  user_count?: number;
  permission_count?: number;
}

export interface Permission {
  id: number;
  codename: string;
  name: string;
  content_type: number;
  resource: string;
  action: PermissionAction;
  description?: string;
}

export interface UserGroup {
  id: number;
  user_id: number;
  group_id: number;
  assigned_by_id?: number;
  assigned_at: string;
  is_active: boolean;
  group?: Group;
  user?: User;
  assigned_by?: User;
}

export interface GroupPermission {
  id: number;
  group_id: number;
  permission_id: number;
  granted: boolean;
  created_at: string;
  created_by?: number;
  group?: Group;
  permission?: Permission;
}

// Updated User Type - Aligned with backend
export interface User {
  id: number;
  email: string;
  phone?: string;
  nom?: string;
  prenom?: string;
  is_active: boolean;
  is_staff: boolean;
  is_superuser: boolean;
  photo?: string;
  employe_id?: number;
  last_login?: string;
  date_joined: string;
  created_at: string;
  updated_at: string;
  employe?: Employe;
  groups?: Group[];
  permissions?: Permission[];
}

// Authentication Response Types - Aligned with backend
export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  user: User;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

// Service (3 colonnes - Dialog CRUD)
export interface Service {
  id: number;
  titre: string;
  code: string;
  description?: string;
}

// ServiceGroup - Many-to-many relationship between Service and Group
export interface ServiceGroup {
  id: number;
  service_id: number;
  group_id: number;
  created_at: string;
  updated_at: string;
  service?: Service;
  group?: Group;
}

// Poste (4 colonnes - Dialog CRUD)
// Note: Poste is now a wrapper around ServiceGroup + Group
export interface Poste {
  id: number;  // This is the service_group.id
  titre: string;
  code: string;
  description?: string;
  service_id: number;
  group_id: number;  // The underlying group ID
  service?: Service;
  created_at?: string;
  updated_at?: string;
}

// Employé (25+ colonnes - Page CRUD)
export interface Employe extends BaseModel {
  prenom: string;
  nom: string;
  postnom?: string;
  date_naissance: string;
  sexe: Gender;
  statut_matrimonial: MaritalStatus;
  nationalite: string;
  banque: string;
  numero_compte: string;
  niveau_etude: string;
  numero_inss: string;
  email_personnel: string;
  email_professionnel?: string;
  telephone_personnel: string;
  telephone_professionnel?: string;
  adresse_ligne1: string;
  adresse_ligne2?: string;
  ville?: string;
  province?: string;
  code_postal?: string;
  pays?: string;
  matricule?: string;
  poste_id?: number;
  responsable_id?: number;
  date_embauche: string;
  statut_emploi: EmploymentStatus;
  nombre_enfants: number;
  nom_conjoint?: string;
  biographie?: string;
  nom_contact_urgence: string;
  lien_contact_urgence: string;
  telephone_contact_urgence: string;
  poste?: ServiceGroup;
  responsable?: Employe;
  full_name?: string;
}

// Contrat (15+ colonnes - Page CRUD)
export interface Contrat {
  id: number;
  employe_id: number;
  type_contrat: ContractType;
  date_debut: string;
  date_fin?: string;
  type_salaire: SalaryType;
  salaire_base: number;
  devise: string;
  indemnite_logement: number;
  indemnite_deplacement: number;
  prime_fonction: number;
  autre_avantage: number;
  assurance_patronale: number;
  assurance_salariale: number;
  fpc_patronale: number;
  fpc_salariale: number;
  statut: string;
  commentaire?: string;
  employe?: Employe;
}

// Options pour les dropdowns
export const SEXE_OPTIONS = [
  { label: t("employee.male"), value: "M" },
  { label: t("employee.female"), value: "F" },
  { label: t("employee.other"), value: "O" },
];

export const STATUT_MATRIMONIAL_OPTIONS = [
  { label: t("employee.single"), value: "S" },
  { label: t("employee.married"), value: "M" },
  { label: t("employee.divorced"), value: "D" },
  { label: t("employee.widowed"), value: "W" },
];

export const STATUT_EMPLOI_OPTIONS = [
  { label: t("employee.status.active"), value: 'ACTIVE' },
  { label: t("employee.status.inactive"), value: 'INACTIVE' },
  { label: t("employee.status.terminated"), value: 'TERMINATED' },
  { label: t("employee.status.suspended"), value: 'SUSPENDED' },
];

export const TYPE_CONTRAT_OPTIONS = [
  { label: t('contract.permanent'), value: 'PERMANENT' },
  { label: t('contract.temporary'), value: 'TEMPORARY' },
  { label: t('contract.internship'), value: 'INTERNSHIP' },
  { label: t('contract.consultant'), value: 'CONSULTANT' }
];

export const TYPE_SALAIRE_OPTIONS = [
  { label: t('contract.hourly'), value: 'H' },
  { label: t('contract.monthly'), value: 'M' }
];

export const DOCUMENT_TYPE_OPTIONS = [
  { label: t('documents.types.contract'), value: 'CONTRACT' },
  { label: t('documents.types.id'), value: 'ID' },
  { label: t('documents.types.resume'), value: 'RESUME' },
  { label: t('documents.types.certificate'), value: 'CERTIFICATE' },
  { label: t('documents.types.performance'), value: 'PERFORMANCE' },
  { label: t('documents.types.disciplinary'), value: 'DISCIPLINARY' },
  { label: t('documents.types.medical'), value: 'MEDICAL' },
  { label: t('documents.types.training'), value: 'TRAINING' },
  { label: t('documents.types.other'), value: 'OTHER' }
];

// Salary calculation types
export interface SalaryComponent {
  name: string;
  amount: number;
  percentage?: number;
  type: 'benefit' | 'deduction';
}

export interface SalaryCalculation {
  salaire_base: number;
  indemnite_logement: number;
  indemnite_deplacement: number;
  indemnite_fonction: number;
  allocation_familiale: number;
  autres_avantages: number;
  salaire_brut: number;
  mfp_patron: number;
  inss_pa_pension: number;
  inss_pa_risque: number;
  mfp_employe: number;
  inss_employe: number;
  base_fpc: number;
  fpc_patron: number;
  fpc_employe: number;
  total_charge_salariale: number;
  base_imposable: number;
  ire: number;
  autres_retenues: number;
  salaire_net: number;
}

// Document Management Types
export interface Document extends BaseModel {
  employe_id: number;
  document_type: DocumentType;
  titre: string;
  description?: string;
  file: string; // File path/URL
  uploaded_by: string;
  expiry_date?: string;
  employe?: Employe;
}

// Contract History Types
export interface HistoriqueContrat {
  id: number;
  contrat_id: number;
  date_modification: string;
  ancien_salaire: number;
  nouveau_salaire: number;
  prime_fonction: number;
  indemnites: Record<string, number>;
  cotisations: Record<string, number>;
  allocation_familiale: number;
  autres_avantages: number;
  commentaire?: string;
}

// Audit Log Types
export interface AuditLog {
  id: number;
  user_id?: number;
  user?: User;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'LOGOUT' | 'VIEW' | 'EXPORT' | 'BULK_OPERATION';
  type_ressource: string;
  id_ressource?: string;
  anciennes_valeurs?: Record<string, unknown>;
  nouvelles_valeurs?: Record<string, unknown>;
  adresse_ip?: string;
  user_agent?: string;
  timestamp: string;
}

// Utility Types and Enumerations
export type EmploymentStatus = 'ACTIVE' | 'INACTIVE' | 'TERMINATED' | 'SUSPENDED';
export type ContractType = 'PERMANENT' | 'TEMPORARY' | 'INTERNSHIP' | 'CONSULTANT';
export type SalaryType = 'H' | 'M'; // Hourly or Monthly
export type Gender = 'M' | 'F' | 'O';
export type MaritalStatus = 'S' | 'M' | 'D' | 'W'; // Single, Married, Divorced, Widowed
export type DocumentType = 'CONTRACT' | 'ID' | 'RESUME' | 'CERTIFICATE' | 'PERFORMANCE' | 'DISCIPLINARY' | 'MEDICAL' | 'TRAINING' | 'OTHER';
export type PermissionAction = 'CREATE' | 'READ' | 'UPDATE' | 'DELETE';
export type AuditAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'LOGOUT' | 'VIEW' | 'EXPORT' | 'BULK_OPERATION';

// Request/Response Types for API
export interface CreateEmployeeRequest {
  prenom: string;
  nom: string;
  postnom?: string;
  date_naissance: string;
  sexe: Gender;
  statut_matrimonial: MaritalStatus;
  nationalite: string;
  banque: string;
  numero_compte: string;
  niveau_etude: string;
  numero_inss: string;
  email_personnel: string;
  email_professionnel?: string;
  telephone_personnel: string;
  telephone_professionnel?: string;
  adresse_ligne1: string;
  adresse_ligne2?: string;
  ville?: string;
  province?: string;
  code_postal?: string;
  pays?: string;
  poste_id?: number;
  responsable_id?: number;
  date_embauche: string;
  statut_emploi: EmploymentStatus;
  nombre_enfants: number;
  nom_conjoint?: string;
  biographie?: string;
  nom_contact_urgence: string;
  lien_contact_urgence: string;
  telephone_contact_urgence: string;
}

export interface UpdateEmployeeRequest extends Partial<CreateEmployeeRequest> {
  id: number;
}

export interface CreateContractRequest {
  employe_id: number;
  type_contrat: ContractType;
  date_debut: string;
  date_fin?: string;
  type_salaire: SalaryType;
  salaire_base: number;
  devise: string;
  indemnite_logement: number;
  indemnite_deplacement: number;
  prime_fonction: number;
  autre_avantage: number;
  assurance_patronale: number;
  assurance_salariale: number;
  fpc_patronale: number;
  fpc_salariale: number;
  statut: string;
  commentaire?: string;
}

export interface UpdateContractRequest extends Partial<CreateContractRequest> {
  id: number;
}

export interface DocumentMetadata {
  employe_id: number;
  document_type: DocumentType;
  titre: string;
  description?: string;
  expiry_date?: string;
}

export interface SalaryCalculationRequest {
  salaire_base: number;
  type_salaire: SalaryType;
  indemnite_logement: number;
  indemnite_deplacement: number;
  prime_fonction: number;
  autre_avantage: number;
  assurance_patronale: number;
  assurance_salariale: number;
  fpc_patronale: number;
  fpc_salariale: number;
  nombre_enfants: number;
}

// Filter Types
export interface EmployeeFilters {
  search?: string;
  posteId?: number;
  serviceId?: number;
  statut_emploi?: EmploymentStatus;
  responsable_id?: number;
  ordering?: string;
  expand?: string;
  no_pagination?: boolean;
  page?: number;
  limit?: number;
}

export interface ContractFilters {
  employeId?: number;
  type_contrat?: ContractType;
  statut?: string;
  date_debut_min?: string;
  date_debut_max?: string;
  ordering?: string;
  expand?: string;
  no_pagination?: boolean;
  page?: number;
  limit?: number;
}

export interface DocumentFilters {
  employeId?: number;
  document_type?: DocumentType;
  expiring_soon?: boolean;
  expired?: boolean;
  ordering?: string;
  expand?: string;
  no_pagination?: boolean;
  page?: number;
  limit?: number;
}

export interface AuditLogFilters {
  search?: string;
  user_id?: number;
  action?: AuditAction;
  type_ressource?: string;
  resource_id?: string;
  start_date?: string;
  end_date?: string;
  failed_only?: boolean;
  ordering?: string;
  expand?: string;
  no_pagination?: boolean;
  page?: number;
  limit?: number;
}

// Dashboard and Statistics Types
export interface DashboardStats {
  total_employees: number;
  active_employees: number;
  employees_by_service: Record<string, number>;
  employees_by_contract_type: Record<string, number>;
  expiring_documents_count: number;
  recent_hires_count: number;
}

export interface ServiceStatistics {
  service_id: number;
  service_name: string;
  employee_count: number;
  active_employee_count: number;
  average_salary: number;
}

export interface ContractStatistics {
  contract_type: ContractType;
  count: number;
  percentage: number;
  average_salary: number;
}

// Report Generation Types
export interface ReportConfig {
  title: string;
  type: 'employee' | 'contract' | 'salary' | 'audit';
  filters: Record<string, unknown>;
  columns: string[];
  format: 'pdf' | 'excel';
  date_range?: {
    start: string;
    end: string;
  };
}

export interface ReportResult {
  id: string;
  config: ReportConfig;
  status: 'pending' | 'completed' | 'failed';
  file_url?: string;
  created_at: string;
  completed_at?: string;
  error_message?: string;
}

// Notification Types
export interface Notification {
  id: number;
  type: 'document_expiry' | 'contract_renewal' | 'employee_anniversary' | 'system_alert';
  title: string;
  message: string;
  recipient_id: number;
  is_read: boolean;
  created_at: string;
  expires_at?: string;
  metadata?: Record<string, unknown>;
}

// User Preferences Types
export interface UserPreferences {
  user_id: number;
  theme: 'light' | 'dark' | 'auto';
  language: 'fr' | 'en';
  timezone: string;
  date_format: string;
  currency_format: string;
  notifications_enabled: boolean;
  email_notifications: boolean;
  dashboard_layout: Record<string, unknown>;
}

// RBAC Extended Types for Advanced Functionality
export interface PermissionTemplate {
  id: number;
  name: string;
  description: string;
  permissions: Permission[];
  category: string;
  created_at: string;
  updated_at: string;
}

export interface GroupHierarchy {
  id: number;
  name: string;
  parent_id?: number;
  children: Array<{
    id: number;
    name: string;
    user_count: number;
  }>;
  inherited_permissions: Permission[];
  direct_permissions: Permission[];
  level: number;
}

export interface PermissionAuditEntry {
  id: number;
  timestamp: string;
  action: 'granted' | 'revoked' | 'modified' | 'bulk_update';
  user_id?: number;
  group_id?: number;
  permission_id?: number;
  changed_by: User;
  details: Record<string, unknown>;
  ip_address?: string;
  user_agent?: string;
  resource_affected?: string;
}

export interface UserSession {
  session_id: string;
  ip_address: string;
  user_agent: string;
  login_time: string;
  last_activity: string;
  is_current: boolean;
  location?: string;
  device_type?: string;
}

export interface PermissionValidationResult {
  resource: string;
  action: string;
  has_permission: boolean;
  source: 'direct' | 'group' | 'inherited' | 'none';
  source_details?: string;
  group_name?: string;
}

export interface ResourceAccessInfo {
  has_access: boolean;
  available_actions: string[];
  denied_actions: string[];
  access_level: 'none' | 'read' | 'write' | 'admin';
  restrictions?: Record<string, unknown>;
}

export interface PermissionSource {
  type: 'direct' | 'group' | 'inherited';
  source_id?: number;
  source_name?: string;
  granted: boolean;
  can_revoke: boolean;
}

export interface UserPermissionMatrix {
  user: User;
  groups: Group[];
  effective_permissions: Permission[];
  permission_sources: Record<string, PermissionSource[]>;
  access_summary: {
    total_permissions: number;
    direct_permissions: number;
    group_permissions: number;
    inherited_permissions: number;
  };
}

export interface GroupPermissionMatrix {
  group: Group;
  permissions: Permission[];
  users: User[];
  permission_details: Record<string, GroupPermission>;
  inheritance_info: {
    parent_group?: Group;
    inherited_permissions: Permission[];
    direct_permissions: Permission[];
  };
}

export interface RBACStatistics {
  total_users: number;
  total_groups: number;
  total_permissions: number;
  active_assignments: number;
  users_with_groups: number;
  groups_with_permissions: number;
  permission_distribution: Array<{
    resource: string;
    permission_count: number;
    user_count: number;
    group_count: number;
  }>;
  group_distribution: Array<{
    group_name: string;
    user_count: number;
    permission_count: number;
    activity_score: number;
  }>;
  access_patterns: Array<{
    resource: string;
    action: string;
    usage_count: number;
    unique_users: number;
  }>;
}

export interface UserActivityStatistics {
  user: User;
  total_actions: number;
  actions_by_resource: Array<{
    resource: string;
    action_count: number;
    last_action: string;
    success_rate: number;
  }>;
  permission_usage: Array<{
    permission: string;
    usage_count: number;
    last_used: string;
    frequency: 'high' | 'medium' | 'low' | 'unused';
  }>;
  group_changes: Array<{
    group_name: string;
    action: 'added' | 'removed' | 'modified';
    date: string;
    changed_by: string;
  }>;
  login_patterns: {
    total_logins: number;
    unique_ips: number;
    average_session_duration: number;
    last_login: string;
  };
}

export interface GroupActivityStatistics {
  group: Group;
  total_users: number;
  active_users: number;
  permission_changes: Array<{
    permission_name: string;
    action: 'granted' | 'revoked';
    date: string;
    changed_by: string;
    affected_users: number;
  }>;
  user_changes: Array<{
    user_email: string;
    action: 'added' | 'removed';
    date: string;
    changed_by: string;
  }>;
  usage_statistics: Array<{
    resource: string;
    access_count: number;
    unique_users: number;
    success_rate: number;
  }>;
  compliance_score: number;
}

// Search and Filter Types
export interface UserSearchQuery {
  search?: string;
  group_ids?: number[];
  permission_ids?: number[];
  is_active?: boolean;
  has_groups?: boolean;
  last_login_before?: string;
  last_login_after?: string;
  page?: number;
  limit?: number;
  ordering?: string;
}

export interface UserSearchResult {
  results: User[];
  count: number;
  next?: string;
  previous?: string;
  facets: {
    groups: Array<{ id: number; name: string; count: number }>;
    permissions: Array<{ id: number; name: string; count: number }>;
    status: Array<{ status: string; count: number }>;
  };
}

export interface GroupSearchQuery {
  search?: string;
  permission_ids?: number[];
  is_active?: boolean;
  has_users?: boolean;
  user_count_min?: number;
  user_count_max?: number;
  page?: number;
  limit?: number;
  ordering?: string;
}

export interface GroupSearchResult {
  results: Group[];
  count: number;
  next?: string;
  previous?: string;
  facets: {
    permissions: Array<{ id: number; name: string; count: number }>;
    user_counts: Array<{ range: string; count: number }>;
  };
}

// Import/Export Types
export interface ImportResult {
  success: boolean;
  processed: number;
  created: number;
  updated: number;
  skipped: number;
  errors: Array<{
    row: number;
    field: string;
    message: string;
    severity: 'error' | 'warning';
  }>;
  preview?: Array<{
    user_email: string;
    groups: string[];
    permissions: string[];
    action: 'create' | 'update' | 'skip';
    conflicts?: string[];
  }>;
}

export interface ExportOptions {
  user_ids?: number[];
  group_ids?: number[];
  include_effective?: boolean;
  include_audit_trail?: boolean;
  format: 'csv' | 'excel' | 'json' | 'pdf';
  date_range?: {
    start: string;
    end: string;
  };
}

export interface ImportOptions {
  update_existing?: boolean;
  create_missing_groups?: boolean;
  create_missing_permissions?: boolean;
  dry_run?: boolean;
  validate_only?: boolean;
  batch_size?: number;
}

// Compliance and Audit Types
export interface ComplianceReport {
  report_type: 'user_permissions' | 'group_permissions' | 'access_review' | 'orphaned_permissions';
  generated_at: string;
  generated_by: User;
  summary: {
    total_users: number;
    total_groups: number;
    total_permissions: number;
    compliance_score: number;
    issues_found: number;
  };
  findings: Array<{
    type: 'warning' | 'error' | 'info';
    category: string;
    description: string;
    affected_entities: Array<{
      type: 'user' | 'group' | 'permission';
      id: number;
      name: string;
    }>;
    recommendation: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
  }>;
  recommendations: string[];
}

// Bulk Operation Types
export interface BulkUserGroupOperation {
  user_ids: number[];
  group_ids: number[];
  operation: 'assign' | 'remove' | 'replace';
  is_active?: boolean;
  replace_existing?: boolean;
}

export interface BulkGroupPermissionOperation {
  group_id: number;
  permission_ids: number[];
  operation: 'grant' | 'revoke' | 'replace';
  granted?: boolean;
}

export interface BulkOperationResult {
  success: boolean;
  processed: number;
  successful: number;
  failed: number;
  results: Array<{
    entity_id: number;
    entity_type: string;
    status: 'success' | 'failed' | 'skipped';
    message?: string;
    details?: Record<string, unknown>;
  }>;
  errors: Array<{
    entity_id: number;
    error_code: string;
    error_message: string;
  }>;
}

// Permission Hierarchy Types
export interface PermissionHierarchy {
  resources: Array<{
    name: string;
    display_name: string;
    actions: Array<{
      name: string;
      display_name: string;
      dependencies: string[];
      implies: string[];
    }>;
    dependencies: string[];
    category: string;
  }>;
  categories: Array<{
    name: string;
    display_name: string;
    description: string;
    order: number;
  }>;
}

// Error Types for RBAC Operations
export interface RBACError {
  error_code: 'PERMISSION_DENIED' | 'INVALID_ASSIGNMENT' | 'CIRCULAR_DEPENDENCY' | 'CONSTRAINT_VIOLATION';
  affected_entities?: Array<{
    type: 'user' | 'group' | 'permission';
    id: number;
    name: string;
  }>;
}

// Validation Types
export interface PermissionValidationError {
  permission_id: number;
  permission_name: string;
  error_type: 'missing_dependency' | 'circular_reference' | 'invalid_resource' | 'duplicate_assignment';
  message: string;
  suggestions: string[];
}

export interface GroupValidationError {
  group_id: number;
  group_name: string;
  error_type: 'circular_hierarchy' | 'invalid_parent' | 'permission_conflict' | 'user_limit_exceeded';
  message: string;
  affected_users?: number[];
  conflicting_permissions?: number[];
}