import React, { useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Checkbox } from 'primereact/checkbox';
import { confirmDialog } from 'primereact/confirmdialog';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { documentService } from '@/services/userAppService';
import { formatDate } from '@/utils/formatters';
import { useDispatch } from 'react-redux';
import { setToastAction } from '@/store/actions/appActions';

interface DocumentVersionsDialogProps {
  visible: boolean;
  onHide: () => void;
  documentId: number;
}

interface DocumentVersion {
  id: number;
  version_number: number;
  uploaded_at: string;
  uploaded_by: string;
  file_size: number;
  file_path: string;
}

const DocumentVersionsDialog: React.FC<DocumentVersionsDialogProps> = ({
  visible,
  onHide,
  documentId,
}) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const [selectedVersions, setSelectedVersions] = useState<number[]>([]);

  const { data: versions, isLoading } = useQuery({
    queryKey: ['documentVersions', documentId],
    queryFn: () => documentService.getVersions(documentId),
    enabled: visible && !!documentId,
  });

  const restoreMutation = useMutation({
    mutationFn: (versionId: number) => documentService.restoreVersion(documentId, versionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
      queryClient.invalidateQueries({ queryKey: ['documentVersions', documentId] });
      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: 'Version restaurée avec succès',
        life: 3000,
      }));
    },
    onError: () => {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Erreur lors de la restauration de la version',
        life: 3000,
      }));
    },
  });

  const handleDownload = async (version: DocumentVersion) => {
    try {
      const blob = await documentService.download(documentId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `document_v${version.version_number}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Erreur lors du téléchargement',
        life: 3000,
      }));
    }
  };

  const handleRestore = (version: DocumentVersion) => {
    confirmDialog({
      message: `Êtes-vous sûr de vouloir restaurer la version ${version.version_number} ?`,
      header: 'Confirmation de restauration',
      icon: 'pi pi-exclamation-triangle',
      acceptClassName: 'p-button-warning',
      accept: () => restoreMutation.mutate(version.id),
    });
  };

  const handleCompare = () => {
    if (selectedVersions.length !== 2) {
      dispatch(setToastAction({
        severity: 'warn',
        summary: 'Attention',
        detail: 'Veuillez sélectionner exactement 2 versions à comparer',
        life: 3000,
      }));
      return;
    }

    const [version1, version2] = selectedVersions.sort((a, b) => a - b);
    navigate(`/hr/documents/${documentId}/compare?version1=${version1}&version2=${version2}`);
    onHide();
  };

  const handleSelectionChange = (versionId: number, checked: boolean) => {
    if (checked) {
      if (selectedVersions.length < 2) {
        setSelectedVersions([...selectedVersions, versionId]);
      }
    } else {
      setSelectedVersions(selectedVersions.filter(id => id !== versionId));
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const selectionTemplate = (rowData: DocumentVersion) => {
    return (
      <Checkbox
        checked={selectedVersions.includes(rowData.id)}
        onChange={(e) => handleSelectionChange(rowData.id, e.checked || false)}
        disabled={selectedVersions.length >= 2 && !selectedVersions.includes(rowData.id)}
      />
    );
  };

  const dateTemplate = (rowData: DocumentVersion) => {
    return formatDate(rowData.uploaded_at);
  };

  const fileSizeTemplate = (rowData: DocumentVersion) => {
    return formatFileSize(rowData.file_size);
  };

  const actionsTemplate = (rowData: DocumentVersion) => {
    return (
      <div className="flex gap-2">
        <Button
          icon="pi pi-download"
          size="small"
          severity="info"
          tooltip="Télécharger"
          onClick={() => handleDownload(rowData)}
        />
        <Button
          icon="pi pi-replay"
          size="small"
          severity="warning"
          tooltip="Restaurer"
          onClick={() => handleRestore(rowData)}
          loading={restoreMutation.isPending}
        />
      </div>
    );
  };

  const dialogFooter = (
    <div className="flex justify-between items-center">
      <div className="text-sm text-muted-foreground">
        {selectedVersions.length > 0 && (
          <span>{selectedVersions.length} version(s) sélectionnée(s)</span>
        )}
      </div>
      <div className="flex gap-2">
        <Button
          label="Comparer"
          icon="pi pi-clone"
          severity="info"
          onClick={handleCompare}
          disabled={selectedVersions.length !== 2}
        />
        <Button
          label="Fermer"
          icon="pi pi-times"
          severity="secondary"
          onClick={onHide}
        />
      </div>
    </div>
  );

  return (
    <Dialog
      header="Versions du Document"
      visible={visible}
      onHide={onHide}
      style={{ width: '800px' }}
      footer={dialogFooter}
      modal
    >
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Sélectionnez jusqu'à 2 versions pour les comparer
        </p>

        <DataTable
          value={versions || []}
          loading={isLoading}
          emptyMessage="Aucune version trouvée"
          paginator
          rows={5}
          rowsPerPageOptions={[5, 10, 25]}
        >
          <Column
            body={selectionTemplate}
            style={{ width: '50px' }}
            header="Sélection"
          />
          <Column
            field="version_number"
            header="Version"
            sortable
            style={{ width: '100px' }}
          />
          <Column
            field="uploaded_at"
            header="Date"
            body={dateTemplate}
            sortable
          />
          <Column
            field="uploaded_by"
            header="Téléchargé par"
            sortable
          />
          <Column
            field="file_size"
            header="Taille"
            body={fileSizeTemplate}
            sortable
          />
          <Column
            header="Actions"
            body={actionsTemplate}
            style={{ width: '120px' }}
          />
        </DataTable>
      </div>
    </Dialog>
  );
};

export default DocumentVersionsDialog;
