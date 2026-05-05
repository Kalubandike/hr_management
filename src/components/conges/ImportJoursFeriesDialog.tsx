import React, { useState, useRef } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { FileUpload, FileUploadHandlerEvent } from 'primereact/fileupload';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Message } from 'primereact/message';
import { ProgressBar } from 'primereact/progressbar';
import { useJoursFeries } from '@/hooks/useCongeApp';
import { BulkImportJoursFeriesRequest } from '@/types/conge_app';
import * as XLSX from 'xlsx';

interface ImportJoursFeriesDialogProps {
  visible: boolean;
  onHide: () => void;
  onSave?: () => void;
}

interface ImportRow {
  date: string;
  nom: string;
  pays: string;
  recurrent: boolean;
  description?: string;
  isValid: boolean;
  errors: string[];
}

const ImportJoursFeriesDialog: React.FC<ImportJoursFeriesDialogProps> = ({ 
  visible, 
  onHide, 
  onSave 
}) => {
  const { bulkImportJoursFeries, isBulkImporting } = useJoursFeries();
  const [importData, setImportData] = useState<ImportRow[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadError, setUploadError] = useState<string>('');
  const fileUploadRef = useRef<FileUpload>(null);

  const validateRow = (row: any, index: number): ImportRow => {
    const errors: string[] = [];
    
    // Validate date
    if (!row.date) {
      errors.push('Date manquante');
    } else {
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(row.date)) {
        errors.push('Format de date invalide (attendu: YYYY-MM-DD)');
      }
    }
    
    // Validate nom
    if (!row.nom || row.nom.trim().length < 2) {
      errors.push('Nom manquant ou trop court (min 2 caractères)');
    }
    
    // Validate pays
    if (!row.pays || row.pays.trim().length === 0) {
      errors.push('Pays manquant');
    }
    
    // Validate recurrent
    const recurrent = row.recurrent === true || 
                      row.recurrent === 'true' || 
                      row.recurrent === 'oui' || 
                      row.recurrent === 'yes' ||
                      row.recurrent === 1;
    
    return {
      date: row.date || '',
      nom: row.nom || '',
      pays: row.pays || '',
      recurrent,
      description: row.description || '',
      isValid: errors.length === 0,
      errors,
    };
  };

  const handleFileUpload = async (event: FileUploadHandlerEvent) => {
    setIsProcessing(true);
    setUploadError('');
    setImportData([]);

    try {
      const file = event.files[0];
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: 'binary' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);

          if (jsonData.length === 0) {
            setUploadError('Le fichier est vide');
            setIsProcessing(false);
            return;
          }

          // Validate and transform data
          const validatedData = jsonData.map((row, index) => validateRow(row, index));
          setImportData(validatedData);
          setIsProcessing(false);
        } catch (error) {
          console.error('Erreur lors du parsing du fichier:', error);
          setUploadError('Erreur lors de la lecture du fichier. Assurez-vous qu\'il s\'agit d\'un fichier CSV ou Excel valide.');
          setIsProcessing(false);
        }
      };

      reader.onerror = () => {
        setUploadError('Erreur lors de la lecture du fichier');
        setIsProcessing(false);
      };

      reader.readAsBinaryString(file);
    } catch (error) {
      console.error('Erreur lors de l\'upload:', error);
      setUploadError('Erreur lors de l\'upload du fichier');
      setIsProcessing(false);
    }
  };

  const handleImport = async () => {
    const validRows = importData.filter(row => row.isValid);
    
    if (validRows.length === 0) {
      setUploadError('Aucune ligne valide à importer');
      return;
    }

    const importRequest: BulkImportJoursFeriesRequest = {
      jours_feries: validRows.map(row => ({
        date: row.date,
        nom: row.nom,
        pays: row.pays,
        recurrent: row.recurrent,
        description: row.description,
      })),
    };

    try {
      await bulkImportJoursFeries(importRequest);
      onSave?.();
      handleClose();
    } catch (error) {
      console.error('Erreur lors de l\'import:', error);
    }
  };

  const handleClose = () => {
    setImportData([]);
    setUploadError('');
    setIsProcessing(false);
    if (fileUploadRef.current) {
      fileUploadRef.current.clear();
    }
    onHide();
  };

  const downloadTemplate = () => {
    const template = [
      {
        date: '2024-01-01',
        nom: 'Jour de l\'An',
        pays: 'France',
        recurrent: 'oui',
        description: 'Premier jour de l\'année',
      },
      {
        date: '2024-05-01',
        nom: 'Fête du Travail',
        pays: 'France',
        recurrent: 'oui',
        description: 'Journée internationale des travailleurs',
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(template);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Jours Fériés');
    XLSX.writeFile(workbook, 'template_jours_feries.xlsx');
  };

  const validCount = importData.filter(row => row.isValid).length;
  const invalidCount = importData.filter(row => !row.isValid).length;

  const statusBodyTemplate = (rowData: ImportRow) => {
    if (rowData.isValid) {
      return <i className="pi pi-check-circle text-green-500" />;
    }
    return (
      <div className="flex items-center gap-2">
        <i className="pi pi-times-circle text-red-500" />
        <span className="text-xs text-red-500">{rowData.errors.join(', ')}</span>
      </div>
    );
  };

  const recurrentBodyTemplate = (rowData: ImportRow) => {
    return rowData.recurrent ? 'Oui' : 'Non';
  };

  return (
    <Dialog
      header="Import en Masse des Jours Fériés"
      visible={visible}
      onHide={handleClose}
      style={{ width: '900px' }}
      modal
      className="p-fluid"
    >
      <div className="space-y-4">
        {/* Instructions */}
        <Message
          severity="info"
          text="Importez vos jours fériés depuis un fichier CSV ou Excel. Le fichier doit contenir les colonnes: date (YYYY-MM-DD), nom, pays, recurrent (oui/non), description (optionnel)."
        />

        {/* Template Download */}
        <div className="flex justify-end">
          <Button
            label="Télécharger le modèle"
            icon="pi pi-download"
            severity="secondary"
            outlined
            onClick={downloadTemplate}
            size="small"
          />
        </div>

        {/* File Upload */}
        <div className="field">
          <label className="font-medium mb-2 block">Fichier à importer</label>
          <FileUpload
            ref={fileUploadRef}
            name="file"
            accept=".csv,.xlsx,.xls"
            maxFileSize={5000000}
            customUpload
            uploadHandler={handleFileUpload}
            auto
            chooseLabel="Choisir un fichier"
            uploadLabel="Importer"
            cancelLabel="Annuler"
            emptyTemplate={
              <p className="text-center text-muted-foreground">
                Glissez-déposez un fichier CSV ou Excel ici, ou cliquez pour sélectionner.
              </p>
            }
          />
        </div>

        {/* Processing Indicator */}
        {isProcessing && (
          <div className="field">
            <label className="font-medium mb-2 block">Traitement en cours...</label>
            <ProgressBar mode="indeterminate" />
          </div>
        )}

        {/* Upload Error */}
        {uploadError && (
          <Message severity="error" text={uploadError} />
        )}

        {/* Preview Table */}
        {importData.length > 0 && (
          <div className="field">
            <div className="flex justify-between items-center mb-2">
              <label className="font-medium">Aperçu des données ({importData.length} lignes)</label>
              <div className="flex gap-4 text-sm">
                <span className="text-green-600">
                  <i className="pi pi-check-circle mr-1" />
                  Valides: {validCount}
                </span>
                <span className="text-red-600">
                  <i className="pi pi-times-circle mr-1" />
                  Invalides: {invalidCount}
                </span>
              </div>
            </div>
            <DataTable
              value={importData}
              scrollable
              scrollHeight="400px"
              className="text-sm"
            >
              <Column 
                field="date" 
                header="Date" 
                style={{ minWidth: '120px' }}
              />
              <Column 
                field="nom" 
                header="Nom" 
                style={{ minWidth: '200px' }}
              />
              <Column 
                field="pays" 
                header="Pays" 
                style={{ minWidth: '120px' }}
              />
              <Column 
                field="recurrent" 
                header="Récurrent" 
                body={recurrentBodyTemplate}
                style={{ minWidth: '100px' }}
              />
              <Column 
                field="description" 
                header="Description" 
                style={{ minWidth: '200px' }}
              />
              <Column 
                header="Statut" 
                body={statusBodyTemplate}
                style={{ minWidth: '150px' }}
              />
            </DataTable>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-end gap-2 mt-4">
          <Button
            type="button"
            label="Annuler"
            severity="secondary"
            onClick={handleClose}
            disabled={isBulkImporting}
          />
          <Button
            type="button"
            label={`Importer ${validCount} jour(s) férié(s)`}
            onClick={handleImport}
            disabled={validCount === 0 || isBulkImporting}
            loading={isBulkImporting}
          />
        </div>
      </div>
    </Dialog>
  );
};

export default ImportJoursFeriesDialog;
