import * as yup from 'yup';
import i18n from 'i18next';

// Translation helper function for validation messages
const t = (key: string) => i18n.t(key);

// Regex patterns
const phoneRegex = /^\+?1?\d{9,15}$/;

// Validation pour l'étape 1 - Informations Employé (COMPLÈTE)
export const employeeStepValidationSchema = yup.object({
  // Informations personnelles
  prenom: yup.string().required(t('validation.first_name_required')).min(2, t('validation.first_name_min')).max(255, t('validation.first_name_max')),
  nom: yup.string().required(t('validation.last_name_required')).min(2, t('validation.last_name_min')).max(255, t('validation.last_name_max')),
  postnom: yup.string().max(255, t('validation.middle_name_max')),
  date_naissance: yup.date().required(t('validation.birth_date_required')).max(new Date(), t('validation.birth_date_future'))
    .test('age', t('validation.employee_age_min'), function(value) {
      if (!value) return false;
      const today = new Date();
      const birthDate = new Date(value);
      const age = today.getFullYear() - birthDate.getFullYear();
      return age >= 16;
    }),
  sexe: yup.string().oneOf(['M', 'F', 'O'], t('validation.gender_invalid')).required(t('validation.gender_required')),
  statut_matrimonial: yup.string().oneOf(['S', 'M', 'D', 'W'], t('validation.marital_status_invalid')).required(t('validation.marital_status_required')),
  nationalite: yup.string().required(t('validation.nationality_required')).max(100, t('validation.nationality_max')),
  
  // Informations financières et administratives
  banque: yup.string().max(255, t('validation.bank_max')),
  numero_compte: yup.string().max(255, t('validation.number_account_max')),
  numero_inss: yup.string().max(255, t('validation.inss_number_max')),
  niveau_etude: yup.string().required(t('validation.education_level_required')).max(255, t('validation.education_level_max')),
  
  // Informations de contact
  email_personnel: yup.string().email(t('validation.email_invalid')).required(t('validation.personal_email_required')),
  email_professionnel: yup.string().email(t('validation.email_invalid')),
  telephone_personnel: yup.string().required(t('validation.personal_phone_required')).matches(phoneRegex, t('validation.personal_phone_invalid')),
  telephone_professionnel: yup.string().matches(phoneRegex, t('validation.professional_phone_invalid')).notRequired(),
  
  // Adresse
  adresse_ligne1: yup.string().required(t('validation.address_required')).max(200, t('validation.address_max')),
  adresse_ligne2: yup.string().max(200, t('validation.address_line2_max')),
  ville: yup.string().max(100, t('validation.city_max')),
  province: yup.string().max(100, t('validation.province_max')),
  code_postal: yup.string().max(20, t('validation.postal_code_max')),
  pays: yup.string().max(100, t('validation.country_max')),
  
  // Informations d'emploi
  matricule: yup.string().max(100, t('validation.code_max_100')),
  poste_id: yup.number().positive(t('validation.position_id_positive')),
  responsable_id: yup.number().positive(t('validation.manager_id_positive')),
  date_embauche: yup.date().required(t('validation.hire_date_required')).max(new Date(), t('validation.hire_date_future')),
  statut_emploi: yup.string().oneOf(['ACTIVE', 'INACTIVE', 'TERMINATED', 'SUSPENDED'], t('validation.employment_status_invalid')).required(t('validation.employment_status_required')),
  
  // Informations familiales
  nombre_enfants: yup.number().min(0, t('validation.children_count_min')).max(20, t('validation.children_count_max')).required(t('validation.children_count_required')),
  nom_conjoint: yup.string().max(100, t('validation.spouse_name_max')),
  biographie: yup.string().max(2000, t('validation.biography_max')),
  
  // Contact d'urgence
  nom_contact_urgence: yup.string().required(t('validation.emergency_contact_required')).max(100, t('validation.emergency_contact_max')),
  lien_contact_urgence: yup.string().required(t('validation.emergency_relationship_required')).max(50, t('validation.emergency_relationship_max')),
  telephone_contact_urgence: yup.string().required(t('validation.emergency_phone_required')).matches(phoneRegex, t('validation.emergency_phone_invalid')),
});

// Validation pour l'étape 2 - Informations Contrat
export const contractStepValidationSchema = yup.object({
  type_contrat: yup.string().oneOf(['PERMANENT', 'TEMPORARY', 'INTERNSHIP', 'CONSULTANT'], t('validation.contract_type_invalid')).required(t('validation.contract_type_required')),
  date_debut: yup.date().required(t('validation.start_date_required')),
  date_fin: yup.string(),
  type_salaire: yup.string().oneOf(['H', 'M'], t('validation.salary_type_invalid')).required(t('validation.salary_type_required')),
  salaire_base: yup.number().required(t('validation.salary_base_required')).positive(t('validation.salary_base_positive')).max(1000000, t('validation.salary_base_max')),
  devise: yup.string().required(t('validation.currency_required')).length(3, t('validation.currency_length')),
  indemnite_logement: yup.number().min(0, t('validation.housing_allowance_min')).max(100, t('validation.housing_allowance_max')).required(t('validation.housing_allowance_required')),
  indemnite_deplacement: yup.number().min(0, t('validation.transport_allowance_min')).max(100, t('validation.transport_allowance_max')).required(t('validation.transport_allowance_required')),
  prime_fonction: yup.number().min(0, t('validation.prime_fonction_min')).max(100, t('validation.prime_fonction_max')).required(t('validation.prime_fonction_required')),
  autre_avantage: yup.number().min(0, t('validation.autre_avantage_min')).required(t('validation.autre_avantage_required')),
  assurance_patronale: yup.number().min(0, t('validation.assurance_patronale_min')).max(100, t('validation.assurance_patronale_max')).required(t('validation.assurance_patronale_required')),
  assurance_salariale: yup.number().min(0, t('validation.assurance_salariale_min')).max(100, t('validation.assurance_salariale_max')).required(t('validation.assurance_salariale_required')),
  fpc_patronale: yup.number().min(0, t('validation.fpc_patronale_min')).max(100, t('validation.fpc_patronale_max')).required(t('validation.fpc_patronale_required')),
  fpc_salariale: yup.number().min(0, t('validation.fpc_salariale_min')).max(100, t('validation.fpc_salariale_max')).required(t('validation.fpc_salariale_required')),
  commentaire: yup.string().max(500, t('validation.comment_max')),
});

// Validation pour l'étape 3 - Documents
export const documentValidationSchema = yup.object({
  document_type: yup.string().oneOf(['CONTRACT', 'ID', 'RESUME', 'CERTIFICATE', 'PERFORMANCE', 'DISCIPLINARY', 'MEDICAL', 'TRAINING', 'OTHER'], t('validation.document_type_invalid')).required(t('validation.document_type_required')),
  titre: yup.string().required(t('validation.title_required')).min(2, t('validation.title_min')).max(255, t('validation.title_max_500')),
  description: yup.string().max(500, t('validation.description_max_1000')),
  expiry_date: yup.string(),
  file: yup.mixed().required(t('validation.file_required')),
  uploaded_by: yup
    .string()
});

// Interface pour les données complètes de création d'employé
export interface CompleteEmployeeCreationData {
  employee: {
    // Informations personnelles
    prenom: string;
    nom: string;
    postnom?: string;
    date_naissance: string;
    sexe: 'M' | 'F' | 'O';
    statut_matrimonial: 'S' | 'M' | 'D' | 'W';
    nationalite: string;
    
    // Informations financières et administratives
    banque?: string;
    numero_compte?: string;
    numero_inss?: string;
    niveau_etude: string;
    
    // Informations de contact
    email_personnel: string;
    email_professionnel?: string;
    telephone_personnel: string;
    telephone_professionnel?: string;
    
    // Adresse
    adresse_ligne1: string;
    adresse_ligne2?: string;
    ville?: string;
    province?: string;
    code_postal?: string;
    pays?: string;
    
    // Informations d'emploi
    matricule?: string;
    poste_id?: number;
    responsable_id?: number;
    date_embauche: string;
    statut_emploi: 'ACTIVE' | 'INACTIVE' | 'TERMINATED' | 'SUSPENDED';
    
    // Informations familiales
    nombre_enfants: number;
    nom_conjoint?: string;
    biographie?: string;
    
    // Contact d'urgence
    nom_contact_urgence: string;
    lien_contact_urgence: string;
    telephone_contact_urgence: string;
  };
  contract: {
    type_contrat: 'PERMANENT' | 'TEMPORARY' | 'INTERNSHIP' | 'CONSULTANT';
    date_debut: string;
    date_fin?: string;
    type_salaire: 'H' | 'M';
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
    commentaire?: string;
  };
  documents: DocumentUploadItem[];
}

export interface DocumentUploadItem {
  file: File;
  document_type: 'CONTRACT' | 'ID' | 'RESUME' | 'CERTIFICATE' | 'PERFORMANCE' | 'DISCIPLINARY' | 'MEDICAL' | 'TRAINING' | 'OTHER';
  titre: string;
  description?: string;
  expiry_date?: string;
  uploaded_by?: string;
}

// Valeurs initiales pour le formulaire multi-étapes
export const multiStepInitialValues: CompleteEmployeeCreationData = {
  employee: {
    // Informations personnelles
    prenom: '',
    nom: '',
    postnom: '',
    date_naissance: '',
    sexe: 'M',
    statut_matrimonial: 'S',
    nationalite: '',
    
    // Informations financières et administratives
    banque: '',
    numero_compte: '',
    numero_inss: '',
    niveau_etude: '',
    
    // Informations de contact
    email_personnel: '',
    email_professionnel: '',
    telephone_personnel: '',
    telephone_professionnel: '',
    
    // Adresse
    adresse_ligne1: '',
    adresse_ligne2: '',
    ville: '',
    province: '',
    code_postal: '',
    pays: '',
    
    // Informations d'emploi
    matricule: '',
    poste_id: undefined,
    responsable_id: undefined,
    date_embauche: '',
    statut_emploi: 'ACTIVE',
    
    // Informations familiales
    nombre_enfants: 0,
    nom_conjoint: '',
    biographie: '',
    
    // Contact d'urgence
    nom_contact_urgence: '',
    lien_contact_urgence: '',
    telephone_contact_urgence: '',
  },
  contract: {
    type_contrat: 'PERMANENT',
    date_debut: '',
    date_fin: '',
    type_salaire: 'M',
    salaire_base: 0,
    devise: 'USD',
    indemnite_logement: 0,
    indemnite_deplacement: 0,
    prime_fonction: 0,
    autre_avantage: 0,
    assurance_patronale: 0,
    assurance_salariale: 0,
    fpc_patronale: 0,
    fpc_salariale: 0,
    commentaire: '',
  },
  documents: [],
};