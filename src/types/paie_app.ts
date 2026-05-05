/**
 * Type definitions for Paie (Payroll) Management System
 * 
 * This module defines all TypeScript interfaces and types for the payroll system,
 * including alerts, deductions, payroll periods, and payroll entries.
 */

// ============================================================================
// Constants and Enums
// ============================================================================

/**
 * Payroll period status workflow
 * DRAFT → PROCESSING → COMPLETED → FINALIZED → APPROVED → PAID → ARCHIVED
 */
export const PERIOD_STATUS = {
  DRAFT: 'DRAFT',
  PROCESSING: 'PROCESSING',
  COMPLETED: 'COMPLETED',
  FINALIZED: 'FINALIZED',
  APPROVED: 'APPROVED',
  PAID: 'PAID',
  ARCHIVED: 'ARCHIVED',
} as const;

export type PeriodStatus = typeof PERIOD_STATUS[keyof typeof PERIOD_STATUS];

/**
 * Types of employee deductions
 */
export const DEDUCTION_TYPES = {
  AVANCE_SALAIRE: 'AVANCE_SALAIRE',  // Salary advance
  PRET: 'PRET',                      // Loan
  ASSURANCE: 'ASSURANCE',            // Insurance
  SYNDICAT: 'SYNDICAT',              // Union dues
  AUTRE: 'AUTRE',                    // Other
} as const;

export type DeductionType = typeof DEDUCTION_TYPES[keyof typeof DEDUCTION_TYPES];

/**
 * Alert types in the payroll system
 */
export const ALERT_TYPES = {
  MISSING_DATA: 'MISSING_DATA',
  CALCULATION_ERROR: 'CALCULATION_ERROR',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  THRESHOLD_EXCEEDED: 'THRESHOLD_EXCEEDED',
  APPROVAL_REQUIRED: 'APPROVAL_REQUIRED',
  PAYMENT_DUE: 'PAYMENT_DUE',
} as const;

export type AlertType = typeof ALERT_TYPES[keyof typeof ALERT_TYPES];

/**
 * Alert severity levels
 */
export const ALERT_SEVERITY = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL',
} as const;

export type AlertSeverity = typeof ALERT_SEVERITY[keyof typeof ALERT_SEVERITY];

/**
 * Alert status
 */
export const ALERT_STATUS = {
  ACTIVE: 'ACTIVE',
  ACKNOWLEDGED: 'ACKNOWLEDGED',
  RESOLVED: 'RESOLVED',
  DISMISSED: 'DISMISSED',
} as const;

export type AlertStatus = typeof ALERT_STATUS[keyof typeof ALERT_STATUS];

// ============================================================================
// Core Interfaces
// ============================================================================

/**
 * Alert interface
 * Represents system alerts for payroll issues
 */
export interface Alert {
  id: number;
  alert_type: AlertType;
  severity: AlertSeverity;
  status: AlertStatus;
  title: string;
  message: string;
  details?: Record<string, any>;
  
  // Relations
  employe_id?: number;
  employe?: any; // Will be expanded if needed
  periode_paie_id?: number;
  periode_paie?: any; // Will be expanded if needed
  
  // Tracking
  created_by_id?: number;
  created_by?: any;
  acknowledged_by_id?: number;
  acknowledged_by?: any;
  acknowledged_at?: string;
  resolved_by_id?: number;
  resolved_by?: any;
  resolved_at?: string;
  
  // Email notification
  email_sent: boolean;
  email_sent_at?: string;
  
  // Timestamps
  created_at: string;
  updated_at: string;
}

/**
 * Employee deduction interface
 * Represents deductions from employee salary (advances, loans, etc.)
 */
export interface RetenueEmploye {
  id: number;
  employe_id: number;
  employe?: any; // Will be expanded if needed
  
  type_retenue: DeductionType;
  description: string;
  
  // Amounts
  montant_mensuel: number;
  montant_total: number;
  montant_deja_deduit: number;
  
  // Dates
  date_debut: string;
  date_fin?: string;
  
  // Status
  est_active: boolean;
  est_recurrente: boolean;
  
  // Bank information (optional)
  banque_beneficiaire?: string;
  compte_beneficiaire?: string;
  
  // Tracking
  cree_par_id?: number;
  cree_par?: any;
  modification_history?: Record<string, any>;
  
  // Timestamps
  created_at: string;
  updated_at: string;
}

/**
 * Payroll period interface
 * Represents a monthly payroll period
 */
export interface PeriodePaie {
  id: number;
  mois: number; // 1-12
  annee: number;
  statut: PeriodStatus;
  
  // Dates
  date_debut: string;
  date_fin: string;
  date_traitement?: string;
  date_finalisation?: string;
  date_approbation?: string;
  date_paiement?: string;
  
  // Statistics
  nombre_employes: number;
  montant_total_brut: number;
  montant_total_net: number;
  montant_total_inss_employeur: number;
  montant_total_inss_employe: number;
  montant_total_ire: number;
  montant_total_retenues: number;
  
  // Tracking
  cree_par_id?: number;
  cree_par?: any;
  traite_par_id?: number;
  traite_par?: any;
  finalise_par_id?: number;
  finalise_par?: any;
  approuve_par_id?: number;
  approuve_par?: any;
  
  // Notes
  notes?: string;
  
  // Timestamps
  created_at: string;
  updated_at: string;
}

/**
 * Payroll entry interface
 * Represents an individual employee's payroll calculation for a period
 */
export interface EntreePaie {
  id: number;
  periode_paie_id: number;
  periode_paie?: PeriodePaie;
  employe_id: number;
  employe?: any; // Will be expanded if needed
  
  // Base salary
  salaire_base: number;
  
  // Additional earnings
  primes: number;
  heures_supplementaires: number;
  allocations_familiales: number;
  autres_gains: number;
  
  // Gross salary
  salaire_brut: number;
  
  // Employer contributions (INSS)
  inss_pension_employeur: number;
  inss_risque_employeur: number;
  inss_total_employeur: number;
  
  // Employee deductions
  inss_employe: number;
  ire: number;
  retenues_diverses: number;
  total_retenues: number;
  
  // Net salary
  salaire_net: number;
  
  // Validation
  est_valide: boolean;
  date_validation?: string;
  valide_par_id?: number;
  valide_par?: any;
  
  // Calculation details (JSON)
  details_calcul?: Record<string, any>;
  
  // Notes
  notes?: string;
  
  // Modification tracking
  modification_history?: Record<string, any>;
  
  // Timestamps
  created_at: string;
  updated_at: string;
}

// ============================================================================
// Filter Interfaces
// ============================================================================

/**
 * Alert filters
 */
export interface AlertFilters {
  alert_type?: AlertType;
  severity?: AlertSeverity;
  status?: AlertStatus;
  employe_id?: number;
  periode_paie_id?: number;
  date_debut?: string;
  date_fin?: string;
  search?: string;
}

/**
 * Retenue filters
 */
export interface RetenueFilters {
  employe_id?: number;
  type_retenue?: DeductionType;
  est_active?: boolean;
  date_debut?: string;
  date_fin?: string;
  search?: string;
}

/**
 * Periode filters
 */
export interface PeriodeFilters {
  annee?: number;
  mois?: number;
  statut?: PeriodStatus;
  date_debut?: string;
  date_fin?: string;
}

/**
 * Entree filters
 */
export interface EntreeFilters {
  periode_paie_id?: number;
  employe_id?: number;
  service_id?: number;
  est_valide?: boolean;
  search?: string;
}

// ============================================================================
// Statistics Interfaces
// ============================================================================

/**
 * Payroll statistics
 */
export interface PaieStats {
  total_alerts: number;
  active_alerts: number;
  critical_alerts: number;
  total_retenues: number;
  active_retenues: number;
  montant_total_retenues: number;
  total_periodes: number;
  periodes_en_cours: number;
}

/**
 * Period summary statistics
 */
export interface PeriodeSummary {
  periode_id: number;
  mois: number;
  annee: number;
  nombre_employes: number;
  montant_total_brut: number;
  montant_total_net: number;
  montant_total_inss_employeur: number;
  montant_total_inss_employe: number;
  montant_total_ire: number;
  montant_total_retenues: number;
  salaire_moyen: number;
  salaire_median: number;
}

/**
 * Employee pay history
 */
export interface EmployeePayHistory {
  employe_id: number;
  employe_nom: string;
  employe_prenom: string;
  historique: Array<{
    periode_id: number;
    mois: number;
    annee: number;
    salaire_brut: number;
    salaire_net: number;
    inss_employe: number;
    ire: number;
    retenues: number;
  }>;
}

/**
 * Comparative analysis between periods
 */
export interface ComparativeAnalysis {
  periode1: PeriodeSummary;
  periode2: PeriodeSummary;
  differences: {
    nombre_employes: number;
    montant_total_brut: number;
    montant_total_net: number;
    pourcentage_variation_brut: number;
    pourcentage_variation_net: number;
  };
}

/**
 * Top earners
 */
export interface TopEarner {
  employe_id: number;
  employe_nom: string;
  employe_prenom: string;
  service_nom: string;
  poste_nom: string;
  salaire_brut: number;
  salaire_net: number;
}

/**
 * Annual summary
 */
export interface AnnualSummary {
  annee: number;
  nombre_employes_moyen: number;
  montant_total_brut: number;
  montant_total_net: number;
  montant_total_inss_employeur: number;
  montant_total_inss_employe: number;
  montant_total_ire: number;
  montant_total_retenues: number;
  par_mois: Array<PeriodeSummary>;
}

/**
 * Dashboard statistics
 */
export interface DashboardStats {
  periode_courante?: PeriodeSummary;
  periode_precedente?: PeriodeSummary;
  alertes_critiques: number;
  alertes_actives: number;
  retenues_actives: number;
  montant_retenues_a_deduire: number;
  evolution_12_mois: Array<{
    mois: number;
    annee: number;
    montant_brut: number;
    montant_net: number;
  }>;
  repartition_par_service: Array<{
    service_id: number;
    service_nom: string;
    nombre_employes: number;
    montant_total: number;
  }>;
}

// ============================================================================
// Create/Update Interfaces
// ============================================================================

/**
 * Alert creation data
 */
export interface AlertCreate {
  alert_type: AlertType;
  severity: AlertSeverity;
  title: string;
  message: string;
  details?: Record<string, any>;
  employe_id?: number;
  periode_paie_id?: number;
}

/**
 * Alert update data
 */
export interface AlertUpdate {
  status?: AlertStatus;
  acknowledged_by_id?: number;
  resolved_by_id?: number;
  email_sent?: boolean;
}

/**
 * Retenue creation data
 */
export interface RetenueEmployeCreate {
  employe_id: number;
  type_retenue: DeductionType;
  description: string;
  montant_mensuel: number;
  montant_total: number;
  date_debut: string;
  date_fin?: string;
  est_recurrente: boolean;
  banque_beneficiaire?: string;
  compte_beneficiaire?: string;
}

/**
 * Retenue update data
 */
export interface RetenueEmployeUpdate {
  type_retenue?: DeductionType;
  description?: string;
  montant_mensuel?: number;
  montant_total?: number;
  date_debut?: string;
  date_fin?: string;
  est_active?: boolean;
  est_recurrente?: boolean;
  banque_beneficiaire?: string;
  compte_beneficiaire?: string;
}

/**
 * Periode creation data
 */
export interface PeriodePaieCreate {
  mois: number;
  annee: number;
  notes?: string;
}

/**
 * Entree update data
 */
export interface EntreePaieUpdate {
  salaire_base?: number;
  primes?: number;
  heures_supplementaires?: number;
  autres_gains?: number;
  notes?: string;
}

// ============================================================================
// Response Interfaces
// ============================================================================

/**
 * Paginated response
 */
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  skip: number;
  limit: number;
}

/**
 * Export response
 */
export interface ExportResponse {
  filename: string;
  url: string;
  size: number;
}

/**
 * Bulk operation response
 */
export interface BulkOperationResponse {
  success: number;
  failed: number;
  errors: Array<{
    item_id: number;
    error: string;
  }>;
}
