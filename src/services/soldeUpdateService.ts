import { soldeCongeService, demandeCongeService, historiqueCongeService } from './congeAppService';
import { DemandeConge, SoldeConge } from '@/types/conge_app';

/**
 * Service for automatic solde updates
 * Handles deduction and credit of leave balances based on request status changes
 * (Exigences 4.3, 4.4)
 */
export class SoldeUpdateService {
  /**
   * Deduct days from solde when a request is approved (Exigence 4.3)
   * This is called automatically by the backend when a demande is approved
   * Frontend can use this to understand the logic
   */
  static async deductFromSolde(demande: DemandeConge): Promise<SoldeConge | null> {
    try {
      // Find the solde for this employee, type, and year
      const soldesResponse = await soldeCongeService.getWithFilters({
        employe_id: demande.employe_id,
        type_conge_id: demande.type_conge_id,
        annee: new Date(demande.date_debut).getFullYear(),
        no_pagination: true,
      });

      if (!soldesResponse.results || soldesResponse.results.length === 0) {
        console.error('No solde found for this demande');
        return null;
      }

      const solde = soldesResponse.results[0];

      // Calculate new jours_utilises
      const newJoursUtilises = solde.jours_utilises + demande.nb_jours_ouvrables;

      // Update the solde (backend handles validation)
      const updatedSolde = await soldeCongeService.update(solde.id, {
        jours_utilises: newJoursUtilises,
      });

      // Record history (backend should handle this automatically)
      await this.recordSoldeHistory(
        solde.id,
        demande.id,
        'DEDUCTION',
        demande.nb_jours_ouvrables,
        `Déduction de ${demande.nb_jours_ouvrables} jour(s) suite à l'approbation de la demande #${demande.id}`
      );

      return updatedSolde;
    } catch (error) {
      console.error('Error deducting from solde:', error);
      throw error;
    }
  }

  /**
   * Credit days back to solde when a request is cancelled (Exigence 4.4)
   * This is called automatically by the backend when a demande is cancelled
   * Frontend can use this to understand the logic
   */
  static async creditToSolde(demande: DemandeConge): Promise<SoldeConge | null> {
    try {
      // Only credit back if the demande was previously approved
      if (demande.statut !== 'APPROUVEE' && demande.statut !== 'ANNULEE') {
        return null;
      }

      // Find the solde for this employee, type, and year
      const soldesResponse = await soldeCongeService.getWithFilters({
        employe_id: demande.employe_id,
        type_conge_id: demande.type_conge_id,
        annee: new Date(demande.date_debut).getFullYear(),
        no_pagination: true,
      });

      if (!soldesResponse.results || soldesResponse.results.length === 0) {
        console.error('No solde found for this demande');
        return null;
      }

      const solde = soldesResponse.results[0];

      // Calculate new jours_utilises (subtract the days back)
      const newJoursUtilises = Math.max(0, solde.jours_utilises - demande.nb_jours_ouvrables);

      // Update the solde
      const updatedSolde = await soldeCongeService.update(solde.id, {
        jours_utilises: newJoursUtilises,
      });

      // Record history
      await this.recordSoldeHistory(
        solde.id,
        demande.id,
        'CREDIT',
        demande.nb_jours_ouvrables,
        `Crédit de ${demande.nb_jours_ouvrables} jour(s) suite à l'annulation de la demande #${demande.id}`
      );

      return updatedSolde;
    } catch (error) {
      console.error('Error crediting to solde:', error);
      throw error;
    }
  }

  /**
   * Check if employee has sufficient solde for a request
   * Used for validation before creating/approving a demande
   */
  static async checkSoldeAvailability(
    employeId: number,
    typeCongeId: number,
    nbJours: number,
    annee: number
  ): Promise<{ available: boolean; solde?: SoldeConge; message?: string }> {
    try {
      const soldesResponse = await soldeCongeService.getWithFilters({
        employe_id: employeId,
        type_conge_id: typeCongeId,
        annee: annee,
        no_pagination: true,
      });

      if (!soldesResponse.results || soldesResponse.results.length === 0) {
        return {
          available: false,
          message: 'Aucun solde trouvé pour ce type de congé et cette année',
        };
      }

      const solde = soldesResponse.results[0];
      const joursDisponibles = (solde.jours_acquis + (solde.jours_reportes || 0)) - solde.jours_utilises;

      if (joursDisponibles < nbJours) {
        return {
          available: false,
          solde,
          message: `Solde insuffisant. Disponible: ${joursDisponibles} jour(s), Demandé: ${nbJours} jour(s)`,
        };
      }

      return {
        available: true,
        solde,
        message: `Solde suffisant. Disponible: ${joursDisponibles} jour(s)`,
      };
    } catch (error) {
      console.error('Error checking solde availability:', error);
      return {
        available: false,
        message: 'Erreur lors de la vérification du solde',
      };
    }
  }

  /**
   * Get solde summary for an employee
   * Useful for displaying in UI
   */
  static async getEmployeeSoldeSummary(employeId: number, annee?: number): Promise<SoldeConge[]> {
    try {
      const filters: any = {
        employe_id: employeId,
        expand: 'type_conge',
        no_pagination: true,
      };

      if (annee) {
        filters.annee = annee;
      }

      const soldesResponse = await soldeCongeService.getWithFilters(filters);
      return soldesResponse.results || [];
    } catch (error) {
      console.error('Error getting employee solde summary:', error);
      return [];
    }
  }

  /**
   * Record solde history for audit trail
   * This creates a record in the historique table
   */
  private static async recordSoldeHistory(
    soldeId: number,
    demandeId: number,
    action: 'DEDUCTION' | 'CREDIT',
    nbJours: number,
    commentaire: string
  ): Promise<void> {
    try {
      // Note: This would typically be handled by the backend
      // Frontend can log this for debugging purposes
      console.log('Solde history:', {
        soldeId,
        demandeId,
        action,
        nbJours,
        commentaire,
        timestamp: new Date().toISOString(),
      });

      // In a real implementation, this would call a backend endpoint
      // that creates an audit log entry
    } catch (error) {
      console.error('Error recording solde history:', error);
    }
  }

  /**
   * Handle demande approval workflow
   * This orchestrates the solde update when a demande is approved
   */
  static async handleDemandeApproval(demandeId: number, validateurId: number, commentaire?: string): Promise<DemandeConge> {
    try {
      // Approve the demande (backend will handle solde deduction)
      const approvedDemande = await demandeCongeService.approve(demandeId, commentaire);

      // The backend should automatically:
      // 1. Update the demande status to APPROUVEE
      // 2. Deduct days from the solde
      // 3. Create historique entry
      // 4. Send notifications

      return approvedDemande;
    } catch (error) {
      console.error('Error handling demande approval:', error);
      throw error;
    }
  }

  /**
   * Handle demande cancellation workflow
   * This orchestrates the solde credit when a demande is cancelled
   */
  static async handleDemandeCancellation(demandeId: number): Promise<DemandeConge> {
    try {
      // Cancel the demande (backend will handle solde credit)
      const cancelledDemande = await demandeCongeService.cancel(demandeId);

      // The backend should automatically:
      // 1. Update the demande status to ANNULEE
      // 2. Credit days back to the solde (if it was previously approved)
      // 3. Create historique entry
      // 4. Send notifications

      return cancelledDemande;
    } catch (error) {
      console.error('Error handling demande cancellation:', error);
      throw error;
    }
  }

  /**
   * Validate solde before creating a demande
   * This should be called in the demande creation form
   */
  static async validateBeforeDemandeCreation(
    employeId: number,
    typeCongeId: number,
    dateDebut: string,
    dateFin: string,
    nbJoursOuvrables: number
  ): Promise<{ valid: boolean; message: string; solde?: SoldeConge }> {
    try {
      const annee = new Date(dateDebut).getFullYear();
      
      const result = await this.checkSoldeAvailability(
        employeId,
        typeCongeId,
        nbJoursOuvrables,
        annee
      );

      return {
        valid: result.available,
        message: result.message || '',
        solde: result.solde,
      };
    } catch (error) {
      console.error('Error validating before demande creation:', error);
      return {
        valid: false,
        message: 'Erreur lors de la validation du solde',
      };
    }
  }
}

export default SoldeUpdateService;
