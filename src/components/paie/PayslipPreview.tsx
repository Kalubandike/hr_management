import React, { useState, useMemo } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { useEntrees } from '@/hooks/usePaieApp';
import { payrollService } from '@/services/paieAppService';
import { useDispatch } from 'react-redux';
import { setToastAction } from '@/store/actions/appActions';
import { EntreePaie } from '@/types/paie_app';

interface PayslipPreviewProps {
  visible: boolean;
  periodeId: number;
  onHide: () => void;
}

/**
 * PayslipPreview Component
 * 
 * Displays a payslip preview in a dialog with download functionality.
 * Allows selecting an employee from the period to preview their payslip.
 */
const PayslipPreview: React.FC<PayslipPreviewProps> = ({
  visible,
  periodeId,
  onHide,
}) => {
  const dispatch = useDispatch();
  const [selectedEntree, setSelectedEntree] = useState<EntreePaie | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  // Fetch entrees for the selected period
  const { entrees, isLoading } = useEntrees({ periode_paie_id: periodeId });

  // Employee options for dropdown
  const employeeOptions = useMemo(() => {
    return entrees.map(entree => ({
      label: entree.employe ? `${entree.employe.nom} ${entree.employe.prenom}` : `Employé #${entree.employe_id}`,
      value: entree.id,
      entree: entree,
    }));
  }, [entrees]);

  // Handle employee selection and preview generation
  const handleEmployeeSelect = async (entreeId: number) => {
    const option = employeeOptions.find(o => o.value === entreeId);
    if (!option) return;

    setSelectedEntree(option.entree);
    
    // Generate preview
    try {
      const blob = await payrollService.generatePayslip(entreeId);
      const url = window.URL.createObjectURL(blob);
      setPdfUrl(url);
    } catch (error: any) {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors de la génération de la prévisualisation',
        life: 3000,
      }));
    }
  };

  // Handle PDF download
  const handleDownload = async () => {
    if (!selectedEntree) return;

    setIsDownloading(true);
    try {
      const blob = await payrollService.generatePayslip(selectedEntree.id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const employeeName = selectedEntree.employe 
        ? `${selectedEntree.employe.nom}_${selectedEntree.employe.prenom}` 
        : `employe_${selectedEntree.employe_id}`;
      link.download = `bulletin_paie_${employeeName}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Bulletin téléchargé avec succès',
        life: 3000,
      }));
    } catch (error: any) {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: error.message || 'Erreur lors du téléchargement',
        life: 3000,
      }));
    } finally {
      setIsDownloading(false);
    }
  };

  // Cleanup PDF URL on unmount or when dialog closes
  React.useEffect(() => {
    return () => {
      if (pdfUrl) {
        window.URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [pdfUrl]);

  // Reset state when dialog closes
  const handleHide = () => {
    setSelectedEntree(null);
    if (pdfUrl) {
      window.URL.revokeObjectURL(pdfUrl);
      setPdfUrl(null);
    }
    onHide();
  };

  // Dialog footer
  const footer = (
    <div className="flex justify-between items-center">
      <Button
        label="Fermer"
        icon="pi pi-times"
        onClick={handleHide}
        severity="secondary"
        outlined
      />
      <Button
        label="Télécharger PDF"
        icon="pi pi-download"
        onClick={handleDownload}
        disabled={!selectedEntree || isDownloading}
        loading={isDownloading}
      />
    </div>
  );

  return (
    <Dialog
      visible={visible}
      onHide={handleHide}
      header="Prévisualisation du bulletin de paie"
      style={{ width: '90vw', maxWidth: '1200px' }}
      footer={footer}
      maximizable
    >
      <div className="space-y-4">
        {/* Employee Selection */}
        <div>
          <label className="block text-sm font-medium mb-2">Sélectionner un employé</label>
          <Dropdown
            value={selectedEntree?.id}
            options={employeeOptions}
            onChange={(e) => handleEmployeeSelect(e.value)}
            placeholder="Choisir un employé"
            className="w-full"
            loading={isLoading}
            disabled={isLoading || employeeOptions.length === 0}
            filter
            filterBy="label"
          />
          {employeeOptions.length === 0 && !isLoading && (
            <small className="text-muted-foreground mt-1 block">
              Aucun employé trouvé pour cette période
            </small>
          )}
        </div>

        {/* PDF Preview */}
        {pdfUrl && (
          <div className="border border-border rounded-lg overflow-hidden" style={{ height: '70vh' }}>
            <iframe
              src={pdfUrl}
              className="w-full h-full"
              title="Prévisualisation du bulletin de paie"
            />
          </div>
        )}

        {/* Empty State */}
        {!pdfUrl && !isLoading && (
          <div className="text-center py-12 text-muted-foreground">
            <i className="pi pi-file-pdf text-6xl mb-4"></i>
            <p className="text-lg">Sélectionnez un employé pour prévisualiser son bulletin de paie</p>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-12">
            <i className="pi pi-spin pi-spinner text-4xl text-primary"></i>
            <p className="text-muted-foreground mt-4">Chargement...</p>
          </div>
        )}
      </div>
    </Dialog>
  );
};

export default PayslipPreview;
