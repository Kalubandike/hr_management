// Utilitaires de formatage pour l'application HR

/**
 * Formate une date au format français
 */
export const formatDate = (date: string | Date): string => {
  if (!date) return '-';
  
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  return new Intl.DateTimeFormat('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(dateObj);
};

/**
 * Formate une date avec l'heure
 */
export const formatDateWithTime = (date: string | Date): string => {
  if (!date) return '-';
  
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  return new Intl.DateTimeFormat('fr-FR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(dateObj);
};

/**
 * Formate un montant en devise
 */
export const formatCurrency = (amount: number, currency = 'CDF'): string => {
  if (amount === null || amount === undefined) return '-';
  
  return new Intl.NumberFormat('fr-CD', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

/**
 * Formate un nombre
 */
export const formatNumber = (number: number): string => {
  if (number === null || number === undefined) return '-';
  
  return new Intl.NumberFormat('fr-FR').format(number);
};

/**
 * Formate un nom complet
 */
export const formatFullName = (nom: string, prenom: string, postnom?: string): string => {
  const parts = [nom, postnom, prenom].filter(Boolean);
  return parts.join(' ');
};

/**
 * Formate un numéro de téléphone
 */
export const formatPhoneNumber = (phone: string): string => {
  if (!phone) return '-';
  
  // Simple formatting for Congo phone numbers
  const cleaned = phone.replace(/\D/g, '');
  
  if (cleaned.length === 9) {
    return cleaned.replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3');
  }
  
  if (cleaned.length === 10) {
    return cleaned.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3');
  }
  
  return phone;
};

/**
 * Formate une adresse complète
 */
export const formatAddress = (
  ligne1: string,
  ligne2?: string,
  ville?: string,
  province?: string,
  codePostal?: string,
  pays?: string
): string => {
  const parts = [
    ligne1,
    ligne2,
    ville,
    province,
    codePostal,
    pays
  ].filter(Boolean);
  
  return parts.join(', ') || '-';
};

/**
 * Formate la durée d'emploi
 */
export const formatEmploymentDuration = (startDate: string): string => {
  if (!startDate) return '-';
  
  const start = new Date(startDate);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  const years = Math.floor(diffDays / 365);
  const months = Math.floor((diffDays % 365) / 30);
  
  if (years > 0) {
    return `${years} an${years > 1 ? 's' : ''} ${months > 0 ? `et ${months} mois` : ''}`;
  } else if (months > 0) {
    return `${months} mois`;
  } else {
    return `${diffDays} jour${diffDays > 1 ? 's' : ''}`;
  }
};

/**
 * Formate l'âge à partir de la date de naissance
 */
export const formatAge = (birthDate: string): string => {
  if (!birthDate) return '-';
  
  const birth = new Date(birthDate);
  const now = new Date();
  const age = now.getFullYear() - birth.getFullYear();
  const monthDiff = now.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) {
    return `${age - 1} ans`;
  }
  
  return `${age} ans`;
};

/**
 * Tronque un texte avec ellipses
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (!text) return '-';
  
  if (text.length <= maxLength) return text;
  
  return text.substring(0, maxLength) + '...';
};

/**
 * Formate un statut avec couleur
 */
export const getStatusSeverity = (status: string): 'success' | 'warning' | 'danger' | 'info' => {
  const statusMap: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
    // Statuts employé
    'ACTIVE': 'success',
    'INACTIVE': 'warning',
    'TERMINATED': 'danger',
    'SUSPENDED': 'info',
    
    // Statuts contrat
    'en_cours': 'success',
    'expire': 'danger',
    'suspendu': 'warning',
    
    // Statuts document
    'valide': 'success',
    'en_attente': 'warning',
    
    // Statuts audit
    'CREATE': 'success',
    'UPDATE': 'info',
    'DELETE': 'danger',
    'LOGIN': 'success',
    'LOGOUT': 'info',
    'VIEW': 'info',
    'EXPORT': 'warning',
  };
  
  return statusMap[status] || 'info';
};

/**
 * Formate un type de document
 */
export const formatDocumentType = (type: string): string => {
  const typeMap: Record<string, string> = {
    'CONTRACT': 'Contrat de travail',
    'ID': 'Pièce d\'identité',
    'RESUME': 'CV',
    'CERTIFICATE': 'Certificat',
    'PERFORMANCE': 'Évaluation',
    'DISCIPLINARY': 'Action disciplinaire',
    'MEDICAL': 'Certificat médical',
    'TRAINING': 'Certificat de formation',
    'OTHER': 'Autre',
  };
  
  return typeMap[type] || type;
};

/**
 * Formate une action d'audit
 */
export const formatAuditAction = (action: string): string => {
  const actionMap: Record<string, string> = {
    'CREATE': 'Création',
    'UPDATE': 'Modification',
    'DELETE': 'Suppression',
    'LOGIN': 'Connexion',
    'LOGOUT': 'Déconnexion',
    'VIEW': 'Consultation',
    'EXPORT': 'Exportation',
  };
  
  return actionMap[action] || action;
};