import * as yup from 'yup';
import i18n from 'i18next';

// Translation helper function for validation messages
const t = (key: string) => i18n.t(key);

// Regex patterns
const phoneRegex = /^\+?1?\d{9,15}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const employeeNumberRegex = /^EMP\d{6}$/;

// Service validation schema
export const serviceSchema = yup.object({
  titre: yup
    .string()
    .required(t('validation.title_required'))
    .min(2, t('validation.title_min'))
    .max(255, t('validation.title_max_500')),
  code: yup
    .string()
    .required(t('validation.code_required'))
    .min(2, t('validation.code_min'))
    .max(100, t('validation.code_max_100'))
    .matches(/^[A-Z0-9_-]+$/, t('validation.code_format')),
  description: yup
    .string()
    .max(1000, t('validation.description_max_1000')),
});

// Poste validation schema
export const posteSchema = yup.object({
  titre: yup
    .string()
    .required(t('validation.title_required'))
    .min(2, t('validation.title_min'))
    .max(100, t('validation.title_max_100')),
  code: yup
    .string()
    .required(t('validation.code_required'))
    .min(2, t('validation.code_min'))
    .max(100, t('validation.code_max_100'))
    .matches(/^[A-Z0-9_-]+$/, t('validation.code_format')),
  description: yup
    .string()
    .max(1000, t('validation.description_max_1000')),
  service_id: yup
    .number()
    .required(t('validation.service_id_required'))
    .positive(t('validation.service_id_positive')),
});

// Employee validation schema
export const employeSchema = yup.object({
  // Informations personnelles
  prenom: yup
    .string()
    .required(t('validation.first_name_required'))
    .min(2, t('validation.first_name_min'))
    .max(255, t('validation.first_name_max')),
  nom: yup
    .string()
    .required(t('validation.last_name_required'))
    .min(2, t('validation.last_name_min'))
    .max(255, t('validation.last_name_max')),
  postnom: yup
    .string()
    .max(255, t('validation.middle_name_max')),
  date_naissance: yup
    .date()
    .required(t('validation.birth_date_required'))
    .max(new Date(), t('validation.birth_date_future'))
    .test('age', t('validation.employee_age_min'), function(value) {
      if (!value) return false;
      const today = new Date();
      const birthDate = new Date(value);
      const age = today.getFullYear() - birthDate.getFullYear();
      return age >= 16;
    }),
  sexe: yup
    .string()
    .required(t('validation.gender_required'))
    .oneOf(['M', 'F', 'O'], t('validation.gender_invalid')),
  statut_matrimonial: yup
    .string()
    .oneOf(['S', 'M', 'D', 'W'], t('validation.marital_status_invalid')),
  nationalite: yup
    .string()
    .required(t('validation.nationality_required'))
    .max(100, t('validation.nationality_max')),

  // Informations financières
  banque: yup
    .string()
    .max(255, t('validation.bank_max')),
  numero_compte: yup
    .string()
    .max(255, t('validation.number_account_max')),
  numero_inss: yup
    .string()
    .max(255, t('validation.inss_number_max')),
  niveau_etude: yup
    .string()
    .required(t('validation.education_level_required'))
    .max(255, t('validation.education_level_max')),

  // Informations de contact
  email_personnel: yup
    .string()
    .required(t('validation.personal_email_required'))
    .matches(emailRegex, t('validation.personal_email_invalid')),
  email_professionnel: yup
    .string()
    .matches(emailRegex, t('validation.professional_email_invalid')),
  telephone_personnel: yup
    .string()
    .required(t('validation.personal_phone_required'))
    .matches(phoneRegex, t('validation.personal_phone_invalid')),
  telephone_professionnel: yup
    .string()
    .matches(phoneRegex, t('validation.professional_phone_invalid')).notRequired(),

  // Adresse
  adresse_ligne1: yup
    .string()
    .required(t('validation.address_required'))
    .max(200, t('validation.address_max')),
  adresse_ligne2: yup
    .string()
    .max(200, t('validation.address_line2_max')),
  ville: yup
    .string()
    .max(100, t('validation.city_max')),
  province: yup
    .string()
    .max(100, t('validation.province_max')),
  code_postal: yup
    .string()
    .max(20, t('validation.postal_code_max')),
  pays: yup
    .string()
    .max(100, t('validation.country_max')),

  // Informations d'emploi
  matricule: yup
    .string()
    .max(100, t('validation.code_max_100')),
  poste_id: yup
    .number()
    .positive(t('validation.position_id_positive')),
  responsable_id: yup
    .number()
    .positive(t('validation.manager_id_positive')),
  date_embauche: yup
    .date()
    .required(t('validation.hire_date_required'))
    .max(new Date(), t('validation.hire_date_future')),
  statut_emploi: yup
    .string()
    .required(t('validation.employment_status_required'))
    .oneOf(['ACTIVE', 'INACTIVE', 'TERMINATED', 'SUSPENDED'], t('validation.employment_status_invalid')),

  // Informations familiales
  nombre_enfants: yup
    .number()
    .required(t('validation.children_count_required'))
    .min(0, t('validation.children_count_min'))
    .max(20, t('validation.children_count_max')),
  nom_conjoint: yup
    .string()
    .max(100, t('validation.spouse_name_max')),
  biographie: yup
    .string()
    .max(2000, t('validation.biography_max')),

  // Contact d'urgence
  nom_contact_urgence: yup
    .string()
    .required(t('validation.emergency_contact_required'))
    .max(100, t('validation.emergency_contact_max')),
  lien_contact_urgence: yup
    .string()
    .required(t('validation.emergency_relationship_required'))
    .max(50, t('validation.emergency_relationship_max')),
  telephone_contact_urgence: yup
    .string()
    .required(t('validation.emergency_phone_required'))
    .matches(phoneRegex, t('validation.emergency_phone_invalid')),
});

// Contract validation schema
export const contratSchema = yup.object({
  employe_id: yup
    .number()
    .required(t('validation.employee_id_required'))
    .positive(t('validation.employee_id_positive')),
  type_contrat: yup
    .string()
    .required(t('validation.contract_type_required'))
    .oneOf(['PERMANENT', 'TEMPORARY', 'INTERNSHIP', 'CONSULTANT'], t('validation.contract_type_invalid')),
  date_debut: yup
    .date()
    .required(t('validation.start_date_required')),
  date_fin: yup
    .date()
    .when('type_contrat', {
      is: 'TEMPORARY',
      then: (schema) => schema.required(t('validation.end_date_required_temporary'))
        .min(yup.ref('date_debut'), t('validation.end_date_after_start')),
      otherwise: (schema) => schema.min(yup.ref('date_debut'), t('validation.end_date_after_start')),
    }),
  type_salaire: yup
    .string()
    .required(t('validation.salary_type_required'))
    .oneOf(['H', 'M'], t('validation.salary_type_invalid')),
  salaire_base: yup
    .number()
    .required(t('validation.salary_base_required'))
    .positive(t('validation.salary_base_positive'))
    .max(10000000, t('validation.salary_base_max')),
  devise: yup
    .string()
    .required(t('validation.currency_required'))
    .length(3, t('validation.currency_length')),

  // Indemnités (en pourcentage)
  indemnite_logement: yup
    .number()
    .required(t('validation.housing_allowance_required'))
    .min(0, t('validation.housing_allowance_min'))
    .max(100, t('validation.housing_allowance_max')),
  indemnite_deplacement: yup
    .number()
    .required(t('validation.transport_allowance_required'))
    .min(0, t('validation.transport_allowance_min'))
    .max(100, t('validation.transport_allowance_max')),
  prime_fonction: yup
    .number()
    .required(t('validation.prime_fonction_required'))
    .min(0, t('validation.prime_fonction_min'))
    .max(100, t('validation.prime_fonction_max')),
  autre_avantage: yup
    .number()
    .required(t('validation.autre_avantage_required'))
    .min(0, t('validation.autre_avantage_min')),

  // Cotisations (en pourcentage)
  assurance_patronale: yup
    .number()
    .required(t('validation.assurance_patronale_required'))
    .min(0, t('validation.assurance_patronale_min'))
    .max(100, t('validation.assurance_patronale_max')),
  assurance_salariale: yup
    .number()
    .required(t('validation.assurance_salariale_required'))
    .min(0, t('validation.assurance_salariale_min'))
    .max(100, t('validation.assurance_salariale_max')),
  fpc_patronale: yup
    .number()
    .required(t('validation.fpc_patronale_required'))
    .min(0, t('validation.fpc_patronale_min'))
    .max(100, t('validation.fpc_patronale_max')),
  fpc_salariale: yup
    .number()
    .required(t('validation.fpc_salariale_required'))
    .min(0, t('validation.fpc_salariale_min'))
    .max(100, t('validation.fpc_salariale_max')),

  statut: yup
    .string()
    .required(t('validation.status_required'))
    .max(50, t('validation.status_max')),
  commentaire: yup
    .string()
    .max(2000, t('validation.comment_max')),
});

// Document validation schema
export const documentSchema = yup.object({
  employe_id: yup
    .number()
    .required(t('validation.employee_id_required'))
    .positive(t('validation.employee_id_positive')),
  document_type: yup
    .string()
    .required(t('validation.document_type_required'))
    .oneOf(['CONTRACT', 'ID', 'RESUME', 'CERTIFICATE', 'PERFORMANCE', 'DISCIPLINARY', 'MEDICAL', 'TRAINING', 'OTHER'], t('validation.document_type_invalid')),
  titre: yup
    .string()
    .required(t('validation.title_required'))
    .min(2, t('validation.title_min'))
    .max(500, t('validation.title_max_500')),
  description: yup
    .string()
    .max(2000, t('validation.description_max_2000')),
  uploaded_by: yup
    .string()
    .max(100, t('validation.uploaded_by_max')),
  expiry_date: yup
    .date()
    .min(new Date(), t('validation.expiry_date_future')).notRequired(),
});

// User validation schema
export const userSchema = yup.object({
  email: yup
    .string()
    .required(t('validation.email_required'))
    .matches(emailRegex, t('validation.email_invalid')),
  phone: yup
    .string()
    .matches(phoneRegex, t('validation.phone_invalid')),
  nom: yup
    .string()
    .max(200, t('validation.user_name_max')),
  prenom: yup
    .string()
    .max(200, t('validation.user_name_max')),
  employe_id: yup
    .number()
    .positive(t('validation.employee_id_positive')),
  is_active: yup
    .boolean()
    .required(t('validation.is_active_required')),
  is_staff: yup
    .boolean()
    .required(t('validation.is_staff_required')),
  is_superuser: yup
    .boolean()
    .required(t('validation.is_superuser_required')),
});

// Group validation schema
export const groupSchema = yup.object({
  code: yup
    .string()
    .required(t('validation.code_required'))
    .min(2, t('validation.code_min'))
    .max(10, t('validation.code_max_10'))
    .matches(/^[A-Z0-9_-]+$/, t('validation.code_format')),
  name: yup
    .string()
    .required(t('validation.name_required'))
    .min(2, t('validation.name_min'))
    .max(255, t('validation.name_max')),
  description: yup
    .string()
    .max(2000, t('validation.description_max_2000')),
  is_active: yup
    .boolean()
    .required(t('validation.is_active_required')),
});

// User Group validation schema
export const userGroupSchema = yup.object({
  user: yup
    .number()
    .required(t('validation.user_id_required'))
    .positive(t('validation.user_id_positive')),
  group: yup
    .number()
    .required(t('validation.group_id_required'))
    .positive(t('validation.group_id_positive')),
  is_active: yup
    .boolean()
    .required(t('validation.is_active_required')),
});

// Group Permission validation schema
export const groupPermissionSchema = yup.object({
  group: yup
    .number()
    .required(t('validation.group_id_required'))
    .positive(t('validation.group_id_positive')),
  permission: yup
    .number()
    .required(t('validation.permission_id_required'))
    .positive(t('validation.permission_id_positive')),
  granted: yup
    .boolean()
    .required(t('validation.granted_required')),
});

// Historique Contrat validation schema
export const historiqueContratSchema = yup.object({
  contrat_id: yup
    .number()
    .required(t('validation.contract_id_required'))
    .positive(t('validation.contract_id_positive')),
  ancien_salaire: yup
    .number()
    .required(t('validation.ancien_salaire_required'))
    .positive(t('validation.ancien_salaire_positive')),
  nouveau_salaire: yup
    .number()
    .required(t('validation.nouveau_salaire_required'))
    .positive(t('validation.nouveau_salaire_positive')),
  prime_fonction: yup
    .number()
    .required(t('validation.prime_fonction_required'))
    .min(0, t('validation.prime_fonction_min')),
  allocation_familiale: yup
    .number()
    .required(t('validation.allocation_familiale_required'))
    .min(0, t('validation.allocation_familiale_min')),
  autres_avantages: yup
    .number()
    .required(t('validation.autres_avantages_required'))
    .min(0, t('validation.autres_avantages_min')),
  commentaire: yup
    .string()
    .max(2000, t('validation.comment_max')),
});

// Login validation schema
export const loginSchema = yup.object({
  email: yup
    .string()
    .required(t('validation.email_required'))
    .matches(emailRegex, t('validation.email_invalid')),
  password: yup
    .string()
    .required(t('validation.password_required'))
    .min(6, t('validation.password_min')),
});

// Password change validation schema
export const passwordChangeSchema = yup.object({
  current_password: yup
    .string()
    .required(t('validation.current_password_required')),
  new_password: yup
    .string()
    .required(t('validation.new_password_required'))
    .min(8, t('validation.new_password_min'))
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, t('validation.new_password_complexity')),
  confirm_password: yup
    .string()
    .required(t('validation.confirm_password_required'))
    .oneOf([yup.ref('new_password')], t('validation.confirm_password_match')),
});