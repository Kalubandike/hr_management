import React, { useState, useMemo } from 'react';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { Card } from 'primereact/card';
import { Divider } from 'primereact/divider';
import { useRBAC } from '@/hooks/useRBAC';
import { Can } from '@/components/rbac/Can';
import { usePeriodes } from '@/hooks/usePaieApp';
import { payrollService } from '@/services/paieAppService';
import { PeriodePaie } from '@/types/paie_app';
import { useDispatch } from 'react-redux';
import { setToastAction } from '@/store/actions/appActions';
import PayslipPreview from '@/components/paie/PayslipPreview';

const ExportsPage: React.FC = () => {
  const { hasPermission } = useRBAC();
  const dispatch = useDispatch();
  
  // Check permissions
  const canView = hasPermission('payroll', 'view');
  const canExport = hasPermission('payroll', 'export');
  const canGenerate = hasPermission('payroll', 'generate');

  // State
  const [selectedPeriode, setSelectedPeriode] = useState<PeriodePaie | null>(null);
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const [isExportingCSV, setIsExportingCSV] = useState(false);
  const [isGeneratingBulk, setIsGeneratingBulk] = useState(false);
  const [showPayslipPreview, setShowPayslipPreview] = useState(false);

  // Fetch periodes
  const { periodes, isLoading } = usePeriodes();

  // Filter periodes that are at least COMPLETED
  const availablePeriodes = useMemo(() => {
    return periodes.filter(p => 
      ['COMPLETED', 'FINALIZED', 'APPROVED', 'PAID', 'ARCHIVED'].includes(p.statut)
    );
  }, [periodes]);

  // Periode options for dropdown
  const periodeOptions = useMemo(() => {
    return availablePeriodes.map(p => ({
      label: `${getMonthName(p.mois)} ${p.annee} - ${formatStatus(p.statut)}`,
      value: p.id,
      periode: p,
    }));
  }, [availablePeriodes]);

  // Helper functions
  const getMonthName = (month: number): string => {
    const months = [
      'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
      'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
    ];
    return months[month - 1] || '';
  };

  const formatStatus = (status: string): string => {
    const labels: Record<string, string> = {
      COMPLETED: 'Terminée',
      FINALIZED: 'Finalisée',
      APPROVED: 'Approuvée',
      PAID: 'Payée',
      ARCHIVED: 'Archivée',
    };
    return labels[status] || status;
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('fr-CD', {
      style: 'currency',
      currency: 'CDF',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Export handlers
  const handleExportExcel = async () => {
    if (!selectedPeriode) {
      dispatch(setToastAction({
        severity: 'warn',
        summary: 'Attention',
        detail: 'Veuillez sélectionner une période',
        life: 3000,
      }));
      return;
    }

    setIsExportingExcel(true);
    try {
      const blob = await payrollService.exportExcel(selectedPeriode.id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `paie_${selectedPeriode.mois}_${selectedPeriode.annee}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Export Excel réussi',
        life: 3000,
      }));
    } catch (error: any) {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de l\'export Excel',
        life: 3000,
      }));
    } finally {
      setIsExportingExcel(false);
    }
  };

  const handleExportCSV = async () => {
    if (!selectedPeriode) {
      dispatch(setToastAction({
        severity: 'warn',
        summary: 'Attention',
        detail: 'Veuillez sélectionner une période',
        life: 3000,
      }));
      return;
    }

    setIsExportingCSV(true);
    try {
      const blob = await payrollService.exportCSV(selectedPeriode.id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `paie_${selectedPeriode.mois}_${selectedPeriode.annee}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Export CSV réussi',
        life: 3000,
      }));
    } catch (error: any) {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de l\'export CSV',
        life: 3000,
      }));
    } finally {
      setIsExportingCSV(false);
    }
  };

  const handleGenerateBulkPayslips = async () => {
    if (!selectedPeriode) {
      dispatch(setToastAction({
        severity: 'warn',
        summary: 'Attention',
        detail: 'Veuillez sélectionner une période',
        life: 3000,
      }));
      return;
    }

    setIsGeneratingBulk(true);
    try {
      const blob = await payrollService.generatePayslipsBulk(selectedPeriode.id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `bulletins_paie_${selectedPeriode.mois}_${selectedPeriode.annee}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Génération des bulletins réussie',
        life: 3000,
      }));
    } catch (error: any) {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la génération des bulletins',
        life: 3000,
      }));
    } finally {
      setIsGeneratingBulk(false);
    }
  };

  if (!canView) {
    return (
      <div className="p-4">
        <Card>
          <div className="text-center py-8">
            <i className="pi pi-lock text-4xl text-muted-foreground mb-4"></i>
            <h2 className="text-xl font-semibold mb-2">Accès refusé</h2>
            <p className="text-muted-foreground">Vous n'avez pas la permission de voir les exports</p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Exports et Bulletins de Paie</h1>
        <p className="text-muted-foreground mt-1">Générer et exporter les données de paie</p>
      </div>

      {/* Period Selection */}
      <Card>
        <h2 className="text-lg font-semibold mb-4">Sélection de la période</h2>
        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Période de paie</label>
            <Dropdown
              value={selectedPeriode?.id}
              options={periodeOptions}
              onChange={(e) => {
                const option = periodeOptions.find(o => o.value === e.value);
                setSelectedPeriode(option?.periode || null);
              }}
              placeholder="Sélectionner une période"
              className="w-full md:w-96"
              loading={isLoading}
              disabled={isLoading || periodeOptions.length === 0}
            />
            {periodeOptions.length === 0 && !isLoading && (
              <small className="text-muted-foreground mt-1 block">
                Aucune période disponible pour l'export
              </small>
            )}
          </div>

          {/* Period Summary */}
          {selectedPeriode && (
            <div className="bg-muted/30 p-4 rounded-lg">
              <h3 className="font-semibold mb-3">Résumé de la période</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Employés</p>
                  <p className="text-lg font-semibold">{selectedPeriode.nombre_employes}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Salaire brut total</p>
                  <p className="text-lg font-semibold">{formatCurrency(selectedPeriode.montant_total_brut)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Salaire net total</p>
                  <p className="text-lg font-semibold">{formatCurrency(selectedPeriode.montant_total_net)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Statut</p>
                  <p className="text-lg font-semibold">{formatStatus(selectedPeriode.statut)}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Export Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Excel Export */}
        <Can resource="payroll" action="export">
          <Card>
            <div className="flex items-start gap-4">
              <div className="bg-green-100 dark:bg-green-900 p-3 rounded-lg">
                <i className="pi pi-file-excel text-2xl text-green-600 dark:text-green-400"></i>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg mb-2">Export Excel (Détaillé)</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Export complet avec plusieurs feuilles : Récapitulatif, Détails, Cotisations, Retenues
                </p>
                <Button
                  label="Exporter en Excel"
                  icon="pi pi-download"
                  onClick={handleExportExcel}
                  disabled={!selectedPeriode || isExportingExcel}
                  loading={isExportingExcel}
                  className="w-full"
                />
              </div>
            </div>
          </Card>
        </Can>

        {/* CSV Export */}
        <Can resource="payroll" action="export">
          <Card>
            <div className="flex items-start gap-4">
              <div className="bg-blue-100 dark:bg-blue-900 p-3 rounded-lg">
                <i className="pi pi-file text-2xl text-blue-600 dark:text-blue-400"></i>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg mb-2">Export CSV (Simple)</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Export simple pour import comptable avec colonnes configurables
                </p>
                <Button
                  label="Exporter en CSV"
                  icon="pi pi-download"
                  onClick={handleExportCSV}
                  disabled={!selectedPeriode || isExportingCSV}
                  loading={isExportingCSV}
                  className="w-full"
                  severity="info"
                />
              </div>
            </div>
          </Card>
        </Can>
      </div>

      {/* Payslip Generation */}
      <Can resource="payroll" action="generate">
        <Card>
          <div className="flex items-start gap-4">
            <div className="bg-purple-100 dark:bg-purple-900 p-3 rounded-lg">
              <i className="pi pi-file-pdf text-2xl text-purple-600 dark:text-purple-400"></i>
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-lg mb-2">Bulletins de Paie PDF</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Générer les bulletins de paie en PDF pour tous les employés de la période sélectionnée
              </p>
              <div className="flex gap-2">
                <Button
                  label="Générer tous les bulletins (ZIP)"
                  icon="pi pi-download"
                  onClick={handleGenerateBulkPayslips}
                  disabled={!selectedPeriode || isGeneratingBulk}
                  loading={isGeneratingBulk}
                  severity="help"
                />
                <Button
                  label="Prévisualiser un bulletin"
                  icon="pi pi-eye"
                  onClick={() => setShowPayslipPreview(true)}
                  disabled={!selectedPeriode}
                  outlined
                  severity="help"
                />
              </div>
            </div>
          </div>
        </Card>
      </Can>

      <Divider />

      {/* Export History Section */}
      <Card>
        <h2 className="text-lg font-semibold mb-4">Historique des exports</h2>
        <div className="text-center py-8 text-muted-foreground">
          <i className="pi pi-history text-4xl mb-3"></i>
          <p>L'historique des exports sera disponible prochainement</p>
        </div>
      </Card>

      {/* Payslip Preview Dialog */}
      {selectedPeriode && (
        <PayslipPreview
          visible={showPayslipPreview}
          periodeId={selectedPeriode.id}
          onHide={() => setShowPayslipPreview(false)}
        />
      )}
    </div>
  );
};

export default ExportsPage;
