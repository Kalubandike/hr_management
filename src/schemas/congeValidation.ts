import * as yup from 'yup';
import i18n from 'i18next';

// Translation helper function for validation messages
const t = (key: string) => i18n.t(key);

// Regex patterns
const codeRegex = /^[A-Z0-9_-]+$/;
const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;

// ============================================================================
// TypeConge Validation Schema (Exigence 1.1)
// ============================================================================

export const typeCongeValidationSchema = yup.object({
  nom: yup
    .string()
    .required(t('validation.name_required'))
    .min(2, t('validation.name_min'))
    .max(100, t('validation.name_max')),
  code: yup
    .string()
    .required(t('validation.code_required'))
    .min(2, t('validation.code_min'))
    .max(20, t('validation.code_max_20'))
    .matches(codeRegex, t('validation.code_format')),
  nb_jours_max_par_an: yup
    .number()
    .required(t('validation.max_days_required'))
    .positive(t('validation.max_days_positive'))
    .max(365, t('validation.max_days_max')),
  report_autorise: yup
    .boolean()
    .required(t('validation.report_autorise_required')),
  niveaux_validation: yup
    .number()
    .required(t('validation.validation_levels_required'))
    .min(0, t('validation.validation_levels_min'))
    .max(5, t('validation.validation_levels_max')),
  couleur: yup
    .string()
    .required(t('validation.color_required')),
  description: yup
    .string()
    .max(1000, t('validation.description_max_1000')),
});

// ============================================================================
// DemandeConge Validation Schema (Exigence 2.1)
// ============================================================================

export const demandeCongeValidationSchema = yup.object({
  employe_id: yup
    .number()
    .required(t('validation.employee_id_required'))
    .positive(t('validation.employee_id_positive')),
  type_conge_id: yup
    .number()
    .required(t('validation.type_conge_id_required'))
    .positive(t('validation.type_conge_id_positive')),
  date_debut: yup
    .date()
    .required(t('validation.start_date_required'))
    .min(new Date(new Date().setHours(0, 0, 0, 0)), t('validation.start_date_past')),
  date_fin: yup
    .date()
    .required(t('validation.end_date_required'))
    .min(yup.ref('date_debut'), t('validation.end_date_after_start')),
  demi_journee_debut: yup
    .string()
    .oneOf(['MATIN', 'APRES_MIDI'], t('validation.half_day_invalid'))
    .notRequired(),
  demi_journee_fin: yup
    .string()
    .oneOf(['MATIN', 'APRES_MIDI'], t('validation.half_day_invalid'))
    .notRequired(),
  motif: yup
    .string()
    .max(2000, t('validation.motif_max')),
  statut: yup
    .string()
    .oneOf(['BROUILLON', 'EN_ATTENTE', 'APPROUVEE', 'REJETEE', 'ANNULEE'], t('validation.status_invalid'))
    .notRequired(),
  commentaire_refus: yup
    .string()
    .max(1000, t('validation.comment_max')),
});

// ============================================================================
// SoldeConge Validation Schema (Exigence 4.1)
// ============================================================================

export const soldeCongeValidationSchema = yup.object({
  employe_id: yup
    .number()
    .required(t('validation.employee_id_required'))
    .positive(t('validation.employee_id_positive')),
  type_conge_id: yup
    .number()
    .required(t('validation.type_conge_id_required'))
    .positive(t('validation.type_conge_id_positive')),
  annee: yup
    .number()
    .required(t('validation.year_required'))
    .min(2000, t('validation.year_min'))
    .max(2100, t('validation.year_max')),
  jours_acquis: yup
    .number()
    .required(t('validation.acquired_days_required'))
    .min(0, t('validation.acquired_days_min'))
    .max(365, t('validation.acquired_days_max')),
  jours_utilises: yup
    .number()
    .min(0, t('validation.used_days_min'))
    .max(yup.ref('jours_acquis'), t('validation.used_days_max'))
    .notRequired(),
  jours_reportes: yup
    .number()
    .min(0, t('validation.carried_days_min'))
    .max(365, t('validation.carried_days_max'))
    .notRequired(),
});

// ============================================================================
// JourFerie Validation Schema (Exigence 5.1)
// ============================================================================

export const jourFerieValidationSchema = yup.object({
  date: yup
    .date()
    .required(t('validation.date_required')),
  nom: yup
    .string()
    .required(t('validation.name_required'))
    .min(2, t('validation.name_min'))
    .max(200, t('validation.name_max_200')),
  pays: yup
    .string()
    .required(t('validation.country_required'))
    .max(100, t('validation.country_max')),
  recurrent: yup
    .boolean()
    .required(t('validation.recurrent_required')),
  description: yup
    .string()
    .max(1000, t('validation.description_max_1000')),
});

// ============================================================================
// HistoriqueConge Validation Schema (Exigence 3.4)
// ============================================================================

export const historiqueCongeValidationSchema = yup.object({
  demande_conge_id: yup
    .number()
    .required(t('validation.demande_id_required'))
    .positive(t('validation.demande_id_positive')),
  validateur_id: yup
    .number()
    .required(t('validation.validator_id_required'))
    .positive(t('validation.validator_id_positive')),
  niveau_validation: yup
    .number()
    .required(t('validation.validation_level_required'))
    .min(1, t('validation.validation_level_min'))
    .max(5, t('validation.validation_level_max')),
  action: yup
    .string()
    .required(t('validation.action_required'))
    .oneOf(['SOUMISE', 'APPROUVEE', 'REJETEE', 'ANNULEE', 'MODIFIEE'], t('validation.action_invalid')),
  commentaire: yup
    .string()
    .max(1000, t('validation.comment_max')),
  date_action: yup
    .date()
    .required(t('validation.action_date_required')),
});

// ============================================================================
// Validation Demande Request Schema (Exigence 3.1, 3.2, 3.3)
// ============================================================================

export const validationDemandeSchema = yup.object({
  demande_id: yup
    .number()
    .required(t('validation.demande_id_required'))
    .positive(t('validation.demande_id_positive')),
  action: yup
    .string()
    .required(t('validation.action_required'))
    .oneOf(['APPROUVER', 'REJETER'], t('validation.action_invalid')),
  commentaire: yup
    .string()
    .when('action', {
      is: 'REJETER',
      then: (schema) => schema.required(t('validation.comment_required_rejection')),
      otherwise: (schema) => schema.max(1000, t('validation.comment_max')),
    }),
});

// ============================================================================
// Bulk Create Soldes Schema (Exigence 4.5)
// ============================================================================

export const bulkCreateSoldesSchema = yup.object({
  annee: yup
    .number()
    .required(t('validation.year_required'))
    .min(2000, t('validation.year_min'))
    .max(2100, t('validation.year_max')),
  employe_ids: yup
    .array()
    .of(yup.number().positive(t('validation.employee_id_positive')))
    .notRequired(),
  type_conge_id: yup
    .number()
    .positive(t('validation.type_conge_id_positive'))
    .notRequired(),
  jours_acquis: yup
    .number()
    .required(t('validation.acquired_days_required'))
    .min(0, t('validation.acquired_days_min'))
    .max(365, t('validation.acquired_days_max')),
});

// ============================================================================
// Bulk Import Jours Feries Schema (Exigence 5.4)
// ============================================================================

export const bulkImportJoursFeriesSchema = yup.object({
  jours_feries: yup
    .array()
    .of(
      yup.object({
        date: yup.date().required(t('validation.date_required')),
        nom: yup.string().required(t('validation.name_required')).max(200, t('validation.name_max_200')),
        pays: yup.string().required(t('validation.country_required')).max(100, t('validation.country_max')),
        recurrent: yup.boolean().required(t('validation.recurrent_required')),
        description: yup.string().max(1000, t('validation.description_max_1000')),
      })
    )
    .required(t('validation.jours_feries_required'))
    .min(1, t('validation.jours_feries_min')),
});

// ============================================================================
// Calculate Jours Ouvrables Schema (Exigence 2.1, 2.2)
// ============================================================================

export const calculateJoursOuvrablesSchema = yup.object({
  date_debut: yup
    .date()
    .required(t('validation.start_date_required')),
  date_fin: yup
    .date()
    .required(t('validation.end_date_required'))
    .min(yup.ref('date_debut'), t('validation.end_date_after_start')),
  demi_journee_debut: yup
    .string()
    .oneOf(['MATIN', 'APRES_MIDI'], t('validation.half_day_invalid'))
    .notRequired(),
  demi_journee_fin: yup
    .string()
    .oneOf(['MATIN', 'APRES_MIDI'], t('validation.half_day_invalid'))
    .notRequired(),
  pays: yup
    .string()
    .max(100, t('validation.country_max'))
    .notRequired(),
});

// ============================================================================
// Delegation Validation Schema (Exigence 3.5)
// ============================================================================

export const delegationValidationSchema = yup.object({
  validateur_id: yup
    .number()
    .required(t('validation.validator_id_required'))
    .positive(t('validation.validator_id_positive')),
  delegue_id: yup
    .number()
    .required(t('validation.delegate_id_required'))
    .positive(t('validation.delegate_id_positive'))
    .notOneOf([yup.ref('validateur_id')], t('validation.delegate_not_same')),
  date_debut: yup
    .date()
    .required(t('validation.start_date_required')),
  date_fin: yup
    .date()
    .required(t('validation.end_date_required'))
    .min(yup.ref('date_debut'), t('validation.end_date_after_start')),
  type_conge_ids: yup
    .array()
    .of(yup.number().positive(t('validation.type_conge_id_positive')))
    .notRequired(),
});

// ============================================================================
// Export Options Validation Schemas (Exigence 2.8, 6.5)
// ============================================================================

export const exportCongesOptionsSchema = yup.object({
  format: yup
    .string()
    .required(t('validation.format_required'))
    .oneOf(['json', 'csv', 'excel', 'pdf'], t('validation.format_invalid')),
  filters: yup.object().notRequired(),
  expand: yup.string().notRequired(),
  include_stats: yup.boolean().notRequired(),
});

export const exportSoldesOptionsSchema = yup.object({
  format: yup
    .string()
    .required(t('validation.format_required'))
    .oneOf(['json', 'csv', 'excel', 'pdf'], t('validation.format_invalid')),
  filters: yup.object().notRequired(),
  expand: yup.string().notRequired(),
  annee: yup
    .number()
    .required(t('validation.year_required'))
    .min(2000, t('validation.year_min'))
    .max(2100, t('validation.year_max')),
});
