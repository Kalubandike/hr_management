import { auditLogger } from '@/utils/auditLogger';
import {
  typeCongeService,
  demandeCongeService,
  soldeCongeService,
  jourFerieService,
} from './congeAppService';
import { createAuditedService, logBulkOperation, logExportOperation } from './auditedService';
import {
  TypeConge,
  DemandeConge,
  SoldeConge,
  JourFerie,
  ValidationDemandeRequest,
  BulkCreateSoldesRequest,
  BulkImportJoursFeriesRequest,
  DemandeFilters,
  SoldeFilters,
} from '@/types/conge_app';

/**
 * Audited Type Congé Service
 * Enregistre tous les événements CRUD pour les types de congés
 */
export const auditedTypeCongeService = createAuditedService<TypeConge>(
  typeCongeService,
  'TypeConge'
);

/**
 * Audited Demande Congé Service
 * Enregistre tous les événements CRUD, validations/rejets pour les demandes de congés
 */
const baseDemandeService = createAuditedService<DemandeConge>(
  demandeCongeService,
  'DemandeConge'
);

export const auditedDemandeCongeService = {
  ...baseDemandeService,

  /**
   * Approve a demande with audit logging
   * Enregistre la validation dans l'audit
   */
  async approve(demandeId: number, commentaire?: string): Promise<DemandeConge> {
    try {
      // Get old values before approval
      const oldDemande = await demandeCongeService.getById(demandeId);
      
      // Execute approval
      const result = await demandeCongeService.approve(demandeId, commentaire);
      
      // Log approval action
      await auditLogger.logUpdate(
        'DemandeConge',
        demandeId,
        { statut: oldDemande.statut, niveau_validation_actuel: oldDemande.niveau_validation_actuel },
        { 
          statut: result.statut, 
          niveau_validation_actuel: result.niveau_validation_actuel,
          action: 'APPROVED',
          commentaire 
        }
      );
      
      return result;
    } catch (error) {
      // Log failed approval
      await auditLogger.logEvent('UPDATE', 'DemandeConge', demandeId, undefined, undefined, {
        error: true,
        action: 'APPROVE_FAILED',
        error_message: error instanceof Error ? error.message : 'Unknown error',
      });
      throw error;
    }
  },

  /**
   * Reject a demande with audit logging
   * Enregistre le rejet dans l'audit
   */
  async reject(demandeId: number, commentaire: string): Promise<DemandeConge> {
    try {
      // Get old values before rejection
      const oldDemande = await demandeCongeService.getById(demandeId);
      
      // Execute rejection
      const result = await demandeCongeService.reject(demandeId, commentaire);
      
      // Log rejection action
      await auditLogger.logUpdate(
        'DemandeConge',
        demandeId,
        { statut: oldDemande.statut },
        { 
          statut: result.statut,
          action: 'REJECTED',
          commentaire 
        }
      );
      
      return result;
    } catch (error) {
      // Log failed rejection
      await auditLogger.logEvent('UPDATE', 'DemandeConge', demandeId, undefined, undefined, {
        error: true,
        action: 'REJECT_FAILED',
        error_message: error instanceof Error ? error.message : 'Unknown error',
      });
      throw error;
    }
  },

  /**
   * Cancel a demande with audit logging
   * Enregistre l'annulation dans l'audit
   */
  async cancel(demandeId: number): Promise<DemandeConge> {
    try {
      // Get old values before cancellation
      const oldDemande = await demandeCongeService.getById(demandeId);
      
      // Execute cancellation
      const result = await demandeCongeService.cancel(demandeId);
      
      // Log cancellation action
      await auditLogger.logUpdate(
        'DemandeConge',
        demandeId,
        { statut: oldDemande.statut },
        { 
          statut: result.statut,
          action: 'CANCELLED'
        }
      );
      
      return result;
    } catch (error) {
      // Log failed cancellation
      await auditLogger.logEvent('UPDATE', 'DemandeConge', demandeId, undefined, undefined, {
        error: true,
        action: 'CANCEL_FAILED',
        error_message: error instanceof Error ? error.message : 'Unknown error',
      });
      throw error;
    }
  },

  /**
   * Export demandes with audit logging
   */
  async exportDemandes(params: {
    format: 'json' | 'csv' | 'excel' | 'pdf';
    filters?: DemandeFilters;
    expand?: string;
  }): Promise<Blob> {
    try {
      const result = await demandeCongeService.exportDemandes(params);
      
      // Log export operation
      await logExportOperation('DemandeConge', params.format, params.filters as any);
      
      return result;
    } catch (error) {
      await auditLogger.logEvent('EXPORT', 'DemandeConge', undefined, undefined, undefined, {
        error: true,
        format: params.format,
        error_message: error instanceof Error ? error.message : 'Unknown error',
      });
      throw error;
    }
  },
};

/**
 * Audited Solde Congé Service
 * Enregistre tous les événements CRUD et modifications de soldes
 */
const baseSoldeService = createAuditedService<SoldeConge>(
  soldeCongeService,
  'SoldeConge'
);

export const auditedSoldeCongeService = {
  ...baseSoldeService,

  /**
   * Bulk create soldes with audit logging
   * Enregistre la création en masse dans l'audit
   */
  async bulkCreate(data: BulkCreateSoldesRequest): Promise<{ created: number; errors: any[] }> {
    try {
      const result = await soldeCongeService.bulkCreate(data);
      
      // Log bulk operation
      await logBulkOperation(
        'SoldeConge',
        'BULK_CREATE',
        [], // IDs not available from bulk create
        {
          annee: data.annee,
          type_conge_id: data.type_conge_id,
          created_count: result.created,
          error_count: result.errors.length,
        }
      );
      
      return result;
    } catch (error) {
      await auditLogger.logEvent('BULK_OPERATION', 'SoldeConge', undefined, undefined, undefined, {
        error: true,
        operation: 'BULK_CREATE',
        error_message: error instanceof Error ? error.message : 'Unknown error',
      });
      throw error;
    }
  },

  /**
   * Export soldes with audit logging
   */
  async exportSoldes(params: {
    format: 'json' | 'csv' | 'excel' | 'pdf';
    filters?: SoldeFilters;
    expand?: string;
    annee: number;
  }): Promise<Blob> {
    try {
      const result = await soldeCongeService.exportSoldes(params);
      
      // Log export operation
      await logExportOperation('SoldeConge', params.format, { ...params.filters, annee: params.annee });
      
      return result;
    } catch (error) {
      await auditLogger.logEvent('EXPORT', 'SoldeConge', undefined, undefined, undefined, {
        error: true,
        format: params.format,
        error_message: error instanceof Error ? error.message : 'Unknown error',
      });
      throw error;
    }
  },
};

/**
 * Audited Jour Férié Service
 * Enregistre tous les événements CRUD pour les jours fériés
 */
const baseJourFerieService = createAuditedService<JourFerie>(
  jourFerieService,
  'JourFerie'
);

export const auditedJourFerieService = {
  ...baseJourFerieService,

  /**
   * Bulk import jours fériés with audit logging
   * Enregistre l'import en masse dans l'audit
   */
  async bulkImport(data: BulkImportJoursFeriesRequest): Promise<{ created: number; errors: any[] }> {
    try {
      const result = await jourFerieService.bulkImport(data);
      
      // Log bulk operation
      await logBulkOperation(
        'JourFerie',
        'BULK_IMPORT',
        [], // IDs not available from bulk import
        {
          created_count: result.created,
          error_count: result.errors.length,
        }
      );
      
      return result;
    } catch (error) {
      await auditLogger.logEvent('BULK_OPERATION', 'JourFerie', undefined, undefined, undefined, {
        error: true,
        operation: 'BULK_IMPORT',
        error_message: error instanceof Error ? error.message : 'Unknown error',
      });
      throw error;
    }
  },
};
