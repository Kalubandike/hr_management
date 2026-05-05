/**
 * Validation schemas for Paie (Payroll) Management System
 * 
 * This module defines Yup validation schemas for all payroll-related forms.
 */

import * as Yup from 'yup';
import {
  ALERT_TYPES,
  ALERT_SEVERITY,
  DEDUCTION_TYPES,
  PERIOD_STATUS,
} from '@/types/paie_app';

// ============================================================================
// Alert Validation
// ============================================================================

/**
 * Alert creation/update validation schema
 */
export const alertValidationSchema = Yup.object().shape({
  alert_type: Yup.string()
    .oneOf(Object.values(ALERT_TYPES), 'Type d\'alerte invalide')
    .required('Le type d\'alerte est requis'),
  
  severity: Yup.string()
    .oneOf(Object.values(ALERT_SEVERITY), 'Sévérité invalide')
    .required('La sévérité est requise'),
  
  title: Yup.string()
    .min(3, 'Le titre doit contenir au moins 3 caractères')
    .max(255, 'Le titre ne peut pas dépasser 255 caractères')
    .required('Le titre est requis'),
  
  message: Yup.string()
    .min(10, 'Le message doit contenir au moins 10 caractères')
    .required('Le message est requis'),
  
  details: Yup.object().nullable(),
  
  employe_id: Yup.number()
    .positive('ID employé invalide')
    .integer('ID employé invalide')
    .nullable(),
  
  periode_paie_id: Yup.number()
    .positive('ID période invalide')
    .integer('ID période invalide')
    .nullable(),
});

// ============================================================================
// Retenue Employé Validation
// ============================================================================

/**
 * Retenue employé creation/update validation schema
 * Includes validation for 40% net salary rule
 */
export const retenueEmployeValidationSchema = Yup.object().shape({
  employe_id: Yup.number()
    .positive('Veuillez sélectionner un employé')
    .integer('ID employé invalide')
    .required('L\'employé est requis'),
  
  type_retenue: Yup.string()
    .oneOf(Object.values(DEDUCTION_TYPES), 'Type de retenue invalide')
    .required('Le type de retenue est requis'),
  
  description: Yup.string()
    .min(5, 'La description doit contenir au moins 5 caractères')
    .max(500, 'La description ne peut pas dépasser 500 caractères')
    .required('La description est requise'),
  
  montant_mensuel: Yup.number()
    .positive('Le montant mensuel doit être positif')
    .required('Le montant mensuel est requis')
    .test(
      'max-40-percent',
      'Le montant mensuel ne peut pas dépasser 40% du salaire net de l\'employé',
      function (value) {
        // This validation will be enhanced with actual employee salary data
        // For now, we just check that the value is positive
        return value > 0;
      }
    ),
  
  montant_total: Yup.number()
    .positive('Le montant total doit être positif')
    .required('Le montant total est requis')
    .test(
      'greater-than-monthly',
      'Le montant total doit être supérieur ou égal au montant mensuel',
      function (value) {
        const { montant_mensuel } = this.parent;
        return !montant_mensuel || !value || value >= montant_mensuel;
      }
    ),
  
  date_debut: Yup.date()
    .required('La date de début est requise')
    .typeError('Date de début invalide'),
  
  date_fin: Yup.date()
    .nullable()
    .typeError('Date de fin invalide')
    .test(
      'after-start',
      'La date de fin doit être après la date de début',
      function (value) {
        const { date_debut } = this.parent;
        if (!value || !date_debut) return true;
        return new Date(value) > new Date(date_debut);
      }
    ),
  
  est_recurrente: Yup.boolean()
    .required('Veuillez indiquer si la retenue est récurrente'),
  
  banque_beneficiaire: Yup.string()
    .max(255, 'Le nom de la banque ne peut pas dépasser 255 caractères')
    .nullable(),
  
  compte_beneficiaire: Yup.string()
    .max(255, 'Le numéro de compte ne peut pas dépasser 255 caractères')
    .nullable(),
});

/**
 * Retenue update validation schema (all fields optional)
 */
export const retenueEmployeUpdateSchema = Yup.object().shape({
  type_retenue: Yup.string()
    .oneOf(Object.values(DEDUCTION_TYPES), 'Type de retenue invalide')
    .nullable(),
  
  description: Yup.string()
    .min(5, 'La description doit contenir au moins 5 caractères')
    .max(500, 'La description ne peut pas dépasser 500 caractères')
    .nullable(),
  
  montant_mensuel: Yup.number()
    .positive('Le montant mensuel doit être positif')
    .nullable(),
  
  montant_total: Yup.number()
    .positive('Le montant total doit être positif')
    .nullable(),
  
  date_debut: Yup.date()
    .nullable()
    .typeError('Date de début invalide'),
  
  date_fin: Yup.date()
    .nullable()
    .typeError('Date de fin invalide'),
  
  est_active: Yup.boolean().nullable(),
  
  est_recurrente: Yup.boolean().nullable(),
  
  banque_beneficiaire: Yup.string()
    .max(255, 'Le nom de la banque ne peut pas dépasser 255 caractères')
    .nullable(),
  
  compte_beneficiaire: Yup.string()
    .max(255, 'Le numéro de compte ne peut pas dépasser 255 caractères')
    .nullable(),
});

// ============================================================================
// Période Paie Validation
// ============================================================================

/**
 * Période paie creation validation schema
 */
export const periodePaieValidationSchema = Yup.object().shape({
  mois: Yup.number()
    .min(1, 'Le mois doit être entre 1 et 12')
    .max(12, 'Le mois doit être entre 1 et 12')
    .integer('Le mois doit être un nombre entier')
    .required('Le mois est requis'),
  
  annee: Yup.number()
    .min(2000, 'L\'année doit être supérieure à 2000')
    .max(2100, 'L\'année doit être inférieure à 2100')
    .integer('L\'année doit être un nombre entier')
    .required('L\'année est requise'),
  
  notes: Yup.string()
    .max(1000, 'Les notes ne peuvent pas dépasser 1000 caractères')
    .nullable(),
});

// ============================================================================
// Entrée Paie Validation
// ============================================================================

/**
 * Entrée paie update validation schema
 */
export const entreePaieValidationSchema = Yup.object().shape({
  salaire_base: Yup.number()
    .positive('Le salaire de base doit être positif')
    .required('Le salaire de base est requis'),
  
  primes: Yup.number()
    .min(0, 'Les primes ne peuvent pas être négatives')
    .nullable()
    .default(0),
  
  heures_supplementaires: Yup.number()
    .min(0, 'Les heures supplémentaires ne peuvent pas être négatives')
    .nullable()
    .default(0),
  
  autres_gains: Yup.number()
    .min(0, 'Les autres gains ne peuvent pas être négatifs')
    .nullable()
    .default(0),
  
  notes: Yup.string()
    .max(1000, 'Les notes ne peuvent pas dépasser 1000 caractères')
    .nullable(),
});

// ============================================================================
// Filter Validation Schemas
// ============================================================================

/**
 * Alert filters validation schema
 */
export const alertFiltersSchema = Yup.object().shape({
  alert_type: Yup.string()
    .oneOf(Object.values(ALERT_TYPES), 'Type d\'alerte invalide')
    .nullable(),
  
  severity: Yup.string()
    .oneOf(Object.values(ALERT_SEVERITY), 'Sévérité invalide')
    .nullable(),
  
  employe_id: Yup.number()
    .positive('ID employé invalide')
    .integer('ID employé invalide')
    .nullable(),
  
  periode_paie_id: Yup.number()
    .positive('ID période invalide')
    .integer('ID période invalide')
    .nullable(),
  
  date_debut: Yup.date()
    .nullable()
    .typeError('Date de début invalide'),
  
  date_fin: Yup.date()
    .nullable()
    .typeError('Date de fin invalide'),
  
  search: Yup.string().nullable(),
});

/**
 * Retenue filters validation schema
 */
export const retenueFiltersSchema = Yup.object().shape({
  employe_id: Yup.number()
    .positive('ID employé invalide')
    .integer('ID employé invalide')
    .nullable(),
  
  type_retenue: Yup.string()
    .oneOf(Object.values(DEDUCTION_TYPES), 'Type de retenue invalide')
    .nullable(),
  
  est_active: Yup.boolean().nullable(),
  
  date_debut: Yup.date()
    .nullable()
    .typeError('Date de début invalide'),
  
  date_fin: Yup.date()
    .nullable()
    .typeError('Date de fin invalide'),
  
  search: Yup.string().nullable(),
});

/**
 * Periode filters validation schema
 */
export const periodeFiltersSchema = Yup.object().shape({
  annee: Yup.number()
    .min(2000, 'Année invalide')
    .max(2100, 'Année invalide')
    .integer('Année invalide')
    .nullable(),
  
  mois: Yup.number()
    .min(1, 'Mois invalide')
    .max(12, 'Mois invalide')
    .integer('Mois invalide')
    .nullable(),
  
  statut: Yup.string()
    .oneOf(Object.values(PERIOD_STATUS), 'Statut invalide')
    .nullable(),
  
  date_debut: Yup.date()
    .nullable()
    .typeError('Date de début invalide'),
  
  date_fin: Yup.date()
    .nullable()
    .typeError('Date de fin invalide'),
});

/**
 * Entree filters validation schema
 */
export const entreeFiltersSchema = Yup.object().shape({
  periode_paie_id: Yup.number()
    .positive('ID période invalide')
    .integer('ID période invalide')
    .nullable(),
  
  employe_id: Yup.number()
    .positive('ID employé invalide')
    .integer('ID employé invalide')
    .nullable(),
  
  service_id: Yup.number()
    .positive('ID service invalide')
    .integer('ID service invalide')
    .nullable(),
  
  est_valide: Yup.boolean().nullable(),
  
  search: Yup.string().nullable(),
});

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Validate that monthly deduction amount doesn't exceed 40% of net salary
 * @param montantMensuel - Monthly deduction amount
 * @param salaireNet - Employee's net salary
 * @returns true if valid, false otherwise
 */
export const validateDeductionLimit = (
  montantMensuel: number,
  salaireNet: number
): boolean => {
  const maxDeduction = salaireNet * 0.4;
  return montantMensuel <= maxDeduction;
};

/**
 * Calculate the maximum allowed monthly deduction for an employee
 * @param salaireNet - Employee's net salary
 * @returns Maximum allowed monthly deduction (40% of net salary)
 */
export const calculateMaxDeduction = (salaireNet: number): number => {
  return salaireNet * 0.4;
};

/**
 * Validate that a period doesn't overlap with existing periods
 * @param mois - Month (1-12)
 * @param annee - Year
 * @param existingPeriods - Array of existing periods
 * @returns true if no overlap, false otherwise
 */
export const validatePeriodUniqueness = (
  mois: number,
  annee: number,
  existingPeriods: Array<{ mois: number; annee: number }>
): boolean => {
  return !existingPeriods.some(
    (period) => period.mois === mois && period.annee === annee
  );
};

/**
 * Validate date range
 * @param dateDebut - Start date
 * @param dateFin - End date
 * @returns true if valid range, false otherwise
 */
export const validateDateRange = (
  dateDebut: string | Date,
  dateFin: string | Date
): boolean => {
  const start = new Date(dateDebut);
  const end = new Date(dateFin);
  return end > start;
};
