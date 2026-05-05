import React from 'react';
import { Button } from 'primereact/button';
import { confirmDialog } from 'primereact/confirmdialog';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { periodeService, payrollService } from '@/services/paieAppService';
import { PeriodePaie, PERIOD_STATUS } from '@/types/paie_app';
import { PAIE_QUERY_KEYS } from '@/hooks/usePaieApp';
import { useRBAC } from '@/hooks/useRBAC';
import { useDispatch } from 'react-redux';
import { setToastAction } from '@/store/actions/appActions';

interface PeriodeActionsProps {
  periode: PeriodePaie;
  onActionComplete?: () => void;
}

const PeriodeActions: React.FC<PeriodeActionsProps> = ({ periode, onActionComplete }) => {
  const queryClient = useQueryClient();
  const { hasPermission } = useRBAC();
  const dispatch = useDispatch();

  // Mutations for workflow actions
  const processMutation = useMutation({
    mutationFn: (id: number) => periodeService.processPeriode(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PAIE_QUERY_KEYS.PERIODES });
      queryClient.invalidateQueries({ queryKey: ['periode-paie', periode.id] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Période traitée avec succès',
        life: 3000,
      }));
      onActionComplete?.();
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors du traitement de la période',
        life: 3000,
      }));
    },
  });

  const finalizeMutation = useMutation({
    mutationFn: (id: number) => periodeService.finalizePeriode(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PAIE_QUERY_KEYS.PERIODES });
      queryClient.invalidateQueries({ queryKey: ['periode-paie', periode.id] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Période finalisée avec succès',
        life: 3000,
      }));
      onActionComplete?.();
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la finalisation de la période',
        life: 3000,
      }));
    },
  });

  const approveMutation = useMutation({
    mutationFn: (id: number) => periodeService.approvePeriode(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PAIE_QUERY_KEYS.PERIODES });
      queryClient.invalidateQueries({ queryKey: ['periode-paie', periode.id] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Période approuvée avec succès',
        life: 3000,
      }));
      onActionComplete?.();
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de l\'approbation de la période',
        life: 3000,
      }));
    },
  });

  const markPaidMutation = useMutation({
    mutationFn: (id: number) => periodeService.markPeriodePaid(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PAIE_QUERY_KEYS.PERIODES });
      queryClient.invalidateQueries({ queryKey: ['periode-paie', periode.id] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Période marquée avec succès',
        life: 3000,
      }));
      onActionComplete?.();
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors du marquage comme payée',
        life: 3000,
      }));
    },
  });

  const archiveMutation = useMutation({
    mutationFn: (id: number) => periodeService.archivePeriode(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PAIE_QUERY_KEYS.PERIODES });
      queryClient.invalidateQueries({ queryKey: ['periode-paie', periode.id] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Période archivée avec succès',
        life: 3000,
      }));
      onActionComplete?.();
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de l\'archivage de la période',
        life: 3000,
      }));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => periodeService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PAIE_QUERY_KEYS.PERIODES });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Période supprimée avec succès',
        life: 3000,
      }));
      onActionComplete?.();
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la suppression de la période',
        life: 3000,
      }));
    },
  });

  const exportExcelMutation = useMutation({
    mutationFn: (periodeId: number) => payrollService.exportExcel(periodeId),
    onSuccess: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `paie_${periode.mois}_${periode.annee}.xlsx`;
      link.click();
      window.URL.revokeObjectURL(url);
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Export Excel réussi',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de l\'export Excel',
        life: 3000,
      }));
    },
  });

  const generatePayslipsMutation = useMutation({
    mutationFn: (periodeId: number) => payrollService.generatePayslipsBulk(periodeId),
    onSuccess: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `bulletins_${periode.mois}_${periode.annee}.zip`;
      link.click();
      window.URL.revokeObjectURL(url);
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Bulletins générés avec succès',
        life: 3000,
      }));
    },
    onError: (error: any) => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la génération des bulletins',
        life: 3000,
      }));
    },
  });

  // Check if any mutation is loading
  const isLoading = 
    processMutation.isPending ||
    finalizeMutation.isPending ||
    approveMutation.isPending ||
    markPaidMutation.isPending ||
    archiveMutation.isPending ||
    deleteMutation.isPending ||
    exportExcelMutation.isPending ||
    generatePayslipsMutation.isPending;

  // Confirmation handlers
  const confirmProcess = () => {
    confirmDialog({
      message: 'Voulez-vous traiter cette période ? Les calculs de paie seront effectués pour tous les employés actifs.',
      header: 'Confirmer le traitement',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Traiter',
      rejectLabel: 'Annuler',
      accept: () => processMutation.mutate(periode.id),
    });
  };

  const confirmFinalize = () => {
    confirmDialog({
      message: 'Voulez-vous finaliser cette période ? Les calculs seront validés et la période sera prête pour approbation.',
      header: 'Confirmer la finalisation',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Finaliser',
      rejectLabel: 'Annuler',
      accept: () => finalizeMutation.mutate(periode.id),
    });
  };

  const confirmApprove = () => {
    confirmDialog({
      message: 'Voulez-vous approuver cette période ? Cette action nécessite les permissions de responsable RH.',
      header: 'Confirmer l\'approbation',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Approuver',
      rejectLabel: 'Annuler',
      accept: () => approveMutation.mutate(periode.id),
    });
  };

  const confirmMarkPaid = () => {
    confirmDialog({
      message: 'Voulez-vous marquer cette période comme payée ? Confirmez que tous les salaires ont été versés.',
      header: 'Confirmer le paiement',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Marquer comme payée',
      rejectLabel: 'Annuler',
      accept: () => markPaidMutation.mutate(periode.id),
    });
  };

  const confirmArchive = () => {
    confirmDialog({
      message: 'Voulez-vous archiver cette période ? Elle ne sera plus modifiable.',
      header: 'Confirmer l\'archivage',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Archiver',
      rejectLabel: 'Annuler',
      accept: () => archiveMutation.mutate(periode.id),
    });
  };

  const confirmDelete = () => {
    confirmDialog({
      message: 'Voulez-vous vraiment supprimer cette période ? Cette action est irréversible.',
      header: 'Confirmer la suppression',
      icon: 'pi pi-exclamation-triangle',
      acceptClassName: 'p-button-danger',
      acceptLabel: 'Supprimer',
      rejectLabel: 'Annuler',
      accept: () => deleteMutation.mutate(periode.id),
    });
  };

  const handleExport = () => {
    exportExcelMutation.mutate(periode.id);
  };

  const handleGeneratePayslips = () => {
    generatePayslipsMutation.mutate(periode.id);
  };

  // Render actions based on status
  const renderActions = () => {
    switch (periode.statut) {
      case PERIOD_STATUS.DRAFT:
        return (
          <>
            {hasPermission('periode', 'update') && (
              <Button
                label="Traiter"
                icon="pi pi-cog"
                severity="info"
                onClick={confirmProcess}
                loading={processMutation.isPending}
                disabled={isLoading}
                tooltip="Lancer les calculs de paie"
              />
            )}
            {hasPermission('periode', 'update') && (
              <Button
                label="Supprimer"
                icon="pi pi-trash"
                severity="danger"
                outlined
                onClick={confirmDelete}
                loading={deleteMutation.isPending}
                disabled={isLoading}
                tooltip="Supprimer cette période"
              />
            )}
          </>
        );

      case PERIOD_STATUS.COMPLETED:
        return (
          <>
            {hasPermission('periode', 'update') && (
              <Button
                label="Finaliser"
                icon="pi pi-check"
                severity="success"
                onClick={confirmFinalize}
                loading={finalizeMutation.isPending}
                disabled={isLoading}
                tooltip="Finaliser la période"
              />
            )}
          </>
        );

      case PERIOD_STATUS.FINALIZED:
        return (
          <>
            {hasPermission('periode', 'update') && (
              <Button
                label="Approuver"
                icon="pi pi-check-circle"
                severity="success"
                onClick={confirmApprove}
                loading={approveMutation.isPending}
                disabled={isLoading}
                tooltip="Approuver la période (Responsable RH)"
              />
            )}
          </>
        );

      case PERIOD_STATUS.APPROVED:
        return (
          <>
            {hasPermission('periode', 'update') && (
              <Button
                label="Marquer comme payé"
                icon="pi pi-money-bill"
                severity="success"
                onClick={confirmMarkPaid}
                loading={markPaidMutation.isPending}
                disabled={isLoading}
                tooltip="Marquer comme payée (Directeur)"
              />
            )}
          </>
        );

      case PERIOD_STATUS.PAID:
        return (
          <>
            {hasPermission('payroll', 'export') && (
              <Button
                label="Exporter"
                icon="pi pi-file-excel"
                severity="help"
                outlined
                onClick={handleExport}
                loading={exportExcelMutation.isPending}
                disabled={isLoading}
                tooltip="Exporter en Excel"
              />
            )}
            {hasPermission('payroll', 'generate') && (
              <Button
                label="Générer bulletins"
                icon="pi pi-file-pdf"
                severity="warning"
                outlined
                onClick={handleGeneratePayslips}
                loading={generatePayslipsMutation.isPending}
                disabled={isLoading}
                tooltip="Générer tous les bulletins PDF"
              />
            )}
            {hasPermission('periode', 'update') && (
              <Button
                label="Archiver"
                icon="pi pi-inbox"
                severity="secondary"
                outlined
                onClick={confirmArchive}
                loading={archiveMutation.isPending}
                disabled={isLoading}
                tooltip="Archiver la période"
              />
            )}
          </>
        );

      case PERIOD_STATUS.ARCHIVED:
        return (
          <>
            {hasPermission('payroll', 'export') && (
              <Button
                label="Exporter"
                icon="pi pi-file-excel"
                severity="help"
                outlined
                onClick={handleExport}
                loading={exportExcelMutation.isPending}
                disabled={isLoading}
                tooltip="Exporter en Excel"
              />
            )}
            {hasPermission('payroll', 'generate') && (
              <Button
                label="Générer bulletins"
                icon="pi pi-file-pdf"
                severity="warning"
                outlined
                onClick={handleGeneratePayslips}
                loading={generatePayslipsMutation.isPending}
                disabled={isLoading}
                tooltip="Générer tous les bulletins PDF"
              />
            )}
          </>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex gap-2">
      {renderActions()}
    </div>
  );
};

export default PeriodeActions;
