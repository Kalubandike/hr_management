import i18n from 'i18next';
import { BaseModel, Employe } from './user_app';

// Translation helper function for validation messages
const t = (key: string) => i18n.t(key);

// ============================================================================
// Core Leave Management Types
// ============================================================================

// TypeConge - Leave Type with specific rules (Exigence 1.1)
export interface TypeConge extends BaseModel {
  nom: string;
  code: string;
  nb_jours_max_par_an: number;
  report_autorise: boolean;
  niveaux_validation: number;
  couleur: string; // Hex color for calendar display
  description?: string;
  is_active?: boolean;
}

// DemandeConge - Leave Request with validation workflow (Exigence 2.1)
export interface DemandeConge extends BaseModel {
  employe_id: number;
  type_conge_id: number;
  date_debut: string;
  date_fin: string;
  demi_journee_debut?: 'MATIN' | 'APRES_MIDI';
  demi_journee_fin?: 'MATIN' | 'APRES_MIDI';
  nb_jours_ouvrables: number;
  motif?: string;
  statut: DemandeStatut;
  niveau_validation_actuel: number;
  commentaire_refus?: string;
  employe?: Employe; // Will be expanded from backend
  type_conge?: TypeConge; // Will be expanded from backend
  validations?: HistoriqueConge[];
}

// SoldeConge - Leave Balance per employee and type (Exigence 4.1)
export interface SoldeConge extends BaseModel {
  employe_id: number;
  type_conge_id: number;
  annee: number;
  jours_acquis: number;
  jours_utilises: number;
  jours_reportes: number;
  jours_disponibles?: number; // Calculated: acquis + reportes - utilises
  employe?: Employe; // Will be expanded from backend
  type_conge?: TypeConge; // Will be expanded from backend
}

// HistoriqueConge - Validation history and modifications (Exigence 3.4)
export interface HistoriqueConge extends BaseModel {
  demande_conge_id: number;
  validateur_id: number;
  niveau_validation: number;
  action: ValidationAction;
  commentaire?: string;
  date_action: string;
  validateur?: Employe; // Will be expanded from backend
  demande_conge?: DemandeConge;
}

// JourFerie - Official holiday excluded from leave calculations (Exigence 5.1)
export interface JourFerie extends BaseModel {
  date: string;
  nom: string;
  pays: string;
  recurrent: boolean;
  description?: string;
}

// ============================================================================
// Enumerations and Constants
// ============================================================================

export type DemandeStatut = 
  | 'BROUILLON'      // Draft
  | 'EN_ATTENTE'     // Pending validation
  | 'APPROUVEE'      // Approved
  | 'REJETEE'        // Rejected
  | 'ANNULEE';       // Cancelled

export type ValidationAction = 
  | 'SOUMISE'        // Submitted
  | 'APPROUVEE'      // Approved
  | 'REJETEE'        // Rejected
  | 'ANNULEE'        // Cancelled
  | 'MODIFIEE';      // Modified

export type DemiJournee = 'MATIN' | 'APRES_MIDI';

// ============================================================================
// Filter Types (Exigence 1.6, 2.6, 4.7, 5.5)
// ============================================================================

export interface DemandeFilters {
  search?: string;
  employe_id?: number;
  type_conge_id?: number;
  statut?: DemandeStatut;
  date_debut_min?: string;
  date_debut_max?: string;
  date_fin_min?: string;
  date_fin_max?: string;
  niveau_validation?: number;
  ordering?: string;
  expand?: string;
  no_pagination?: boolean;
  page?: number;
  limit?: number;
}

export interface SoldeFilters {
  employe_id?: number;
  type_conge_id?: number;
  annee?: number;
  jours_disponibles_min?: number;
  ordering?: string;
  expand?: string;
  no_pagination?: boolean;
  page?: number;
  limit?: number;
}

export interface JourFerieFilters {
  pays?: string;
  annee?: number;
  recurrent?: boolean;
  date_min?: string;
  date_max?: string;
  ordering?: string;
  no_pagination?: boolean;
  page?: number;
  limit?: number;
}

export interface TypeCongeFilters {
  search?: string;
  report_autorise?: boolean;
  ordering?: string;
  no_pagination?: boolean;
  page?: number;
  limit?: number;
}

export interface HistoriqueFilters {
  demande_conge_id?: number;
  validateur_id?: number;
  action?: ValidationAction;
  niveau_validation?: number;
  date_action_min?: string;
  date_action_max?: string;
  ordering?: string;
  expand?: string;
  no_pagination?: boolean;
  page?: number;
  limit?: number;
}

// ============================================================================
// Statistics Types (Exigence 6)
// ============================================================================

export interface CongeStats {
  total_demandes: number;
  demandes_approuvees: number;
  demandes_en_attente: number;
  demandes_rejetees: number;
  demandes_annulees: number;
  jours_total_pris: number;
  taux_approbation: number;
  demandes_par_type: Array<{
    type_conge_id: number;
    type_conge_nom: string;
    count: number;
    jours_total: number;
  }>;
  demandes_par_mois: Array<{
    mois: string;
    count: number;
    jours_total: number;
  }>;
}

export interface EmployeStats {
  employe_id: number;
  employe_nom: string;
  jours_pris: number;
  jours_disponibles: number;
  demandes_en_cours: number;
  soldes_par_type: Array<{
    type_conge_id: number;
    type_conge_nom: string;
    jours_acquis: number;
    jours_utilises: number;
    jours_reportes: number;
    jours_disponibles: number;
  }>;
  historique_demandes: Array<{
    date: string;
    type_conge: string;
    nb_jours: number;
    statut: DemandeStatut;
  }>;
}

export interface ServiceStats {
  service_id: number;
  service_nom: string;
  total_employes: number;
  taux_absence: number;
  jours_moyens_par_employe: number;
  demandes_en_cours: number;
  employes_absents_aujourdhui: number;
  periode_pic_absences?: {
    debut: string;
    fin: string;
    nb_absents: number;
  };
}

// ============================================================================
// Request/Response Types for API
// ============================================================================

export interface CreateTypeCongeRequest {
  nom: string;
  code: string;
  nb_jours_max_par_an: number;
  report_autorise: boolean;
  niveaux_validation: number;
  couleur: string;
  description?: string;
}

export interface UpdateTypeCongeRequest extends Partial<CreateTypeCongeRequest> {
  id: number;
}

export interface CreateDemandeCongeRequest {
  employe_id: number;
  type_conge_id: number;
  date_debut: string;
  date_fin: string;
  demi_journee_debut?: DemiJournee;
  demi_journee_fin?: DemiJournee;
  motif?: string;
}

export interface UpdateDemandeCongeRequest extends Partial<CreateDemandeCongeRequest> {
  id: number;
  statut?: DemandeStatut;
  commentaire_refus?: string;
}

export interface ValidationDemandeRequest {
  demande_id: number;
  action: 'APPROUVER' | 'REJETER';
  commentaire?: string;
}

export interface CreateSoldeCongeRequest {
  employe_id: number;
  type_conge_id: number;
  annee: number;
  jours_acquis: number;
  jours_reportes?: number;
}

export interface UpdateSoldeCongeRequest extends Partial<CreateSoldeCongeRequest> {
  id: number;
}

export interface BulkCreateSoldesRequest {
  annee: number;
  employe_ids?: number[]; // If empty, create for all employees
  type_conge_id?: number; // If empty, create for all leave types
  jours_acquis: number;
}

export interface CreateJourFerieRequest {
  date: string;
  nom: string;
  pays: string;
  recurrent: boolean;
  description?: string;
}

export interface UpdateJourFerieRequest extends Partial<CreateJourFerieRequest> {
  id: number;
}

export interface BulkImportJoursFeriesRequest {
  jours_feries: Array<{
    date: string;
    nom: string;
    pays: string;
    recurrent: boolean;
    description?: string;
  }>;
}

export interface CalculateJoursOuvrablesRequest {
  date_debut: string;
  date_fin: string;
  demi_journee_debut?: DemiJournee;
  demi_journee_fin?: DemiJournee;
  pays?: string;
}

export interface CalculateJoursOuvrablesResponse {
  nb_jours_ouvrables: number;
  jours_feries_exclus: JourFerie[];
  weekends_exclus: number;
}

// ============================================================================
// Calendar and Dashboard Types
// ============================================================================

export interface CalendarEvent {
  id: number;
  title: string;
  start: string;
  end: string;
  color: string;
  type: 'CONGE' | 'FERIE';
  employe_id?: number;
  employe_nom?: string;
  type_conge?: string;
  statut?: DemandeStatut;
  demande?: DemandeConge;
}

export interface DashboardData {
  stats_globales: CongeStats;
  mes_demandes_recentes: DemandeConge[];
  demandes_a_valider: DemandeConge[];
  mes_soldes: SoldeConge[];
  absences_aujourdhui: Array<{
    employe_id: number;
    employe_nom: string;
    type_conge: string;
    date_debut: string;
    date_fin: string;
  }>;
  prochains_jours_feries: JourFerie[];
}

// ============================================================================
// Dropdown Options (for UI)
// ============================================================================

export const DEMANDE_STATUT_OPTIONS = [
  { label: t('conge.status.draft'), value: 'BROUILLON' },
  { label: t('conge.status.pending'), value: 'EN_ATTENTE' },
  { label: t('conge.status.approved'), value: 'APPROUVEE' },
  { label: t('conge.status.rejected'), value: 'REJETEE' },
  { label: t('conge.status.cancelled'), value: 'ANNULEE' },
];

export const VALIDATION_ACTION_OPTIONS = [
  { label: t('conge.action.submitted'), value: 'SOUMISE' },
  { label: t('conge.action.approved'), value: 'APPROUVEE' },
  { label: t('conge.action.rejected'), value: 'REJETEE' },
  { label: t('conge.action.cancelled'), value: 'ANNULEE' },
  { label: t('conge.action.modified'), value: 'MODIFIEE' },
];

export const DEMI_JOURNEE_OPTIONS = [
  { label: t('conge.half_day.morning'), value: 'MATIN' },
  { label: t('conge.half_day.afternoon'), value: 'APRES_MIDI' },
];

// ============================================================================
// Export Types
// ============================================================================

export interface ExportCongesOptions {
  format: 'json' | 'csv' | 'excel' | 'pdf';
  filters: DemandeFilters;
  expand?: string;
  include_stats?: boolean;
}

export interface ExportSoldesOptions {
  format: 'json' | 'csv' | 'excel' | 'pdf';
  filters: SoldeFilters;
  expand?: string;
  annee: number;
}

// ============================================================================
// Notification Types
// ============================================================================

export interface CongeNotification {
  id: number;
  type: 'NOUVELLE_DEMANDE' | 'VALIDATION_REQUISE' | 'DEMANDE_APPROUVEE' | 'DEMANDE_REJETEE' | 'SOLDE_FAIBLE';
  demande_id?: number;
  employe_id: number;
  validateur_id?: number;
  message: string;
  is_read: boolean;
  created_at: string;
}

// ============================================================================
// Delegation Types (Exigence 3.5)
// ============================================================================

export interface Delegation {
  id: number;
  validateur_id: number;
  delegue_id: number;
  date_debut: string;
  date_fin: string;
  type_conge_ids?: number[]; // If empty, all leave types
  is_active: boolean;
  validateur?: Employe;
  delegue?: Employe;
}

export interface CreateDelegationRequest {
  validateur_id: number;
  delegue_id: number;
  date_debut: string;
  date_fin: string;
  type_conge_ids?: number[];
}

// ============================================================================
// Helper Functions for UI
// ============================================================================

export type StatutDemande = DemandeStatut;

export const getStatutLabel = (statut: DemandeStatut): string => {
  const labels: Record<DemandeStatut, string> = {
    BROUILLON: t('conge.status.draft'),
    EN_ATTENTE: t('conge.status.pending'),
    APPROUVEE: t('conge.status.approved'),
    REJETEE: t('conge.status.rejected'),
    ANNULEE: t('conge.status.cancelled'),
  };
  return labels[statut] || statut;
};

export const getStatutSeverity = (statut: DemandeStatut): 'success' | 'warning' | 'danger' | 'info' | 'secondary' => {
  const severities: Record<DemandeStatut, 'success' | 'warning' | 'danger' | 'info' | 'secondary'> = {
    BROUILLON: 'secondary',
    EN_ATTENTE: 'warning',
    APPROUVEE: 'success',
    REJETEE: 'danger',
    ANNULEE: 'info',
  };
  return severities[statut] || 'info';
};
