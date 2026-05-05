import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { TabView, TabPanel } from 'primereact/tabview';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Tag } from 'primereact/tag';
import { Badge } from 'primereact/badge';
import { Dialog } from 'primereact/dialog';
import { Timeline } from 'primereact/timeline';
import { Divider } from 'primereact/divider';
import { ConfirmDialog } from 'primereact/confirmdialog';
import { useTranslation } from 'react-i18next';
import { Document, AuditLog } from '@/types/user_app';
import { documentService, auditLogService } from '@/services/userAppService';
import { formatDate, formatDocumentType } from '@/utils/formatters';
import DocumentPreview from '@/components/documents/DocumentPreview';
import DocumentVersionsDialog from '@/components/documents/DocumentVersionsDialog';
import DocumentAccessLogsDialog from '@/components/documents/DocumentAccessLogsDialog';
import { useToast } from '@/hooks/useToast';

interface DocumentVersion {
  id: number;
  document_id: number;
  version_number: number;
  file_path: string;
  file_size: number;
  uploaded_by: string;
  uploaded_at: string;
  change_reason?: string;
  is_current: boolean;
}

interface DocumentAccess {
  id: number;
  document_id: number;
  user_email: string;
  user_name: string;
  access_type: 'VIEW' | 'DOWNLOAD' | 'EDIT' | 'DELETE';
  accessed_at: string;
  ip_address?: string;
  user_agent?: string;
}

const DocumentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { showToast } = useToast();

  const [document, setDocument] = useState<Document | null>(null);
  const [versions, setVersions] = useState<DocumentVersion[]>([]);
  const [accessLogs, setAccessLogs] = useState<DocumentAccess[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const [selectedVersion, setSelectedVersion] = useState<DocumentVersion | null>(null);
  const [showVersionComparison, setShowVersionComparison] = useState(false);
  const [compareVersions, setCompareVersions] = useState<{
    version1: DocumentVersion | null;
    version2: DocumentVersion | null;
  }>({ version1: null, version2: null });
  const [showVersionsDialog, setShowVersionsDialog] = useState(false);
  const [showAccessLogsDialog, setShowAccessLogsDialog] = useState(false);

  useEffect(() => {
    if (id) {
      loadDocumentDetails();
    }
  }, [id]);

  const loadDocumentDetails = async () => {
    if (!id) return;

    try {
      setLoading(true);
      
      // Load document details
      const docResponse = await documentService.getById(parseInt(id));
      setDocument(docResponse);

      // Load document versions
      const versionsResponse = await documentService.getVersions(parseInt(id));
      setVersions(versionsResponse);

      // Load access logs
      const accessResponse = await documentService.getAccessLogs(parseInt(id));
      setAccessLogs(accessResponse);

      // Load audit logs
      const auditResponse = await auditLogService.getWithFilters({
        type_ressource: 'document',
        id_ressource: parseInt(id) as any,
      } as any);
      setAuditLogs(auditResponse.results || []);

    } catch (error) {
      console.error('Error loading document details:', error);
      showToast('error', 'Erreur', 'Impossible de charger les détails du document');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (doc: any, version?: DocumentVersion) => {
    if (!document) return;

    try {
      const versionId = version?.id || document.id;
      const blob = await documentService.download(versionId);
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = doc.createElement('a');
      link.href = url;
      link.download = version ? 
        `${document.titre}_v${version.version_number}` : 
        document.titre;
      doc.body.appendChild(link);
      link.click();
      doc.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      // Log access
      await logDocumentAccess('DOWNLOAD');
      
      showToast('success', 'Succès', 'Document téléchargé avec succès');
    } catch (error) {
      console.error('Error downloading document:', error);
      showToast('error', 'Erreur', 'Impossible de télécharger le document');
    }
  };

  const handlePreview = async (version?: DocumentVersion) => {
    if (!document) return;

    try {
      setSelectedVersion(version || null);
      setShowPreview(true);
      
      // Log access
      await logDocumentAccess('VIEW');
    } catch (error) {
      console.error('Error previewing document:', error);
      showToast('error', 'Erreur', 'Impossible de prévisualiser le document');
    }
  };

  const logDocumentAccess = async (accessType: 'VIEW' | 'DOWNLOAD' | 'EDIT' | 'DELETE') => {
    if (!document) return;

    try {
      await documentService.logAccess(document.id, {
        access_type: accessType,
        timestamp: new Date().toISOString(),
      });
      
      // Reload access logs
      const accessResponse = await documentService.getAccessLogs(document.id);
      setAccessLogs(accessResponse);
    } catch (error) {
      console.error('Error logging document access:', error);
    }
  };

  const handleVersionComparison = (version1: DocumentVersion, version2: DocumentVersion) => {
    setCompareVersions({ version1, version2 });
    setShowVersionComparison(true);
  };

  const handleRestoreVersion = async (version: DocumentVersion) => {
    if (!document) return;

    try {
      await documentService.restoreVersion(document.id, version.id);
      showToast('success', 'Succès', `Version ${version.version_number} restaurée avec succès`);
      loadDocumentDetails(); // Reload to get updated data
    } catch (error) {
      console.error('Error restoring version:', error);
      showToast('error', 'Erreur', 'Impossible de restaurer cette version');
    }
  };

  // Template functions for DataTable columns
  const versionBodyTemplate = (rowData: DocumentVersion) => (
    <div className="flex items-center gap-2">
      <Badge value={`v${rowData.version_number}`} severity={rowData.is_current ? 'success' : 'info'} />
      {rowData.is_current && <Tag value="Actuelle" severity="success" className="text-xs" />}
    </div>
  );

  const fileSizeBodyTemplate = (rowData: DocumentVersion) => {
    const sizeInMB = (rowData.file_size / (1024 * 1024)).toFixed(2);
    return `${sizeInMB} MB`;
  };

  const versionActionsBodyTemplate = (rowData: DocumentVersion) => (
    <div className="flex gap-2">
      <Button
        icon="pi pi-eye"
        size="small"
        severity="info"
        tooltip="Prévisualiser"
        onClick={() => handlePreview(rowData)}
      />
      <Button
        icon="pi pi-download"
        size="small"
        severity="secondary"
        tooltip="Télécharger"
        onClick={() => handleDownload(document, rowData)}
      />
      {!rowData.is_current && (
        <Button
          icon="pi pi-refresh"
          size="small"
          severity="warning"
          tooltip="Restaurer cette version"
          onClick={() => handleRestoreVersion(rowData)}
        />
      )}
    </div>
  );

  const accessTypeBodyTemplate = (rowData: DocumentAccess) => {
    const severityMap = {
      VIEW: 'info',
      DOWNLOAD: 'success',
      EDIT: 'warning',
      DELETE: 'danger',
    } as const;

    return <Tag value={rowData.access_type} severity={severityMap[rowData.access_type]} />;
  };

  const auditActionBodyTemplate = (rowData: AuditLog) => {
    const severityMap = {
      CREATE: 'success',
      UPDATE: 'warning',
      DELETE: 'danger',
      VIEW: 'info',
      EXPORT: 'secondary',
    } as const;

    return <Tag value={rowData.action} severity={severityMap[rowData.action as keyof typeof severityMap] || 'info'} />;
  };

  const timelineEvents = auditLogs.map(log => ({
    status: log.action,
    date: log.timestamp,
    icon: getAuditIcon(log.action),
    color: getAuditColor(log.action),
    title: `${log.action} par ${log.user_id || 'Système'}`,
    description: formatDate(log.timestamp),
  }));

  function getAuditIcon(action: string): string {
    switch (action) {
      case 'CREATE': return 'pi pi-plus';
      case 'UPDATE': return 'pi pi-pencil';
      case 'DELETE': return 'pi pi-trash';
      case 'VIEW': return 'pi pi-eye';
      case 'EXPORT': return 'pi pi-download';
      default: return 'pi pi-info-circle';
    }
  }

  function getAuditColor(action: string): string {
    switch (action) {
      case 'CREATE': return '#10b981';
      case 'UPDATE': return '#f59e0b';
      case 'DELETE': return '#ef4444';
      case 'VIEW': return '#3b82f6';
      case 'EXPORT': return '#6b7280';
      default: return '#8b5cf6';
    }
  }

  if (loading) {
    return (
      <div className="p-4">
        <div className="flex justify-center items-center h-64">
          <i className="pi pi-spin pi-spinner text-4xl text-blue-500"></i>
        </div>
      </div>
    );
  }

  if (!document) {
    return (
      <div className="p-4">
        <Card>
          <div className="text-center py-8">
            <i className="pi pi-exclamation-triangle text-4xl text-orange-500 mb-4"></i>
            <h2 className="text-xl font-semibold mb-2">Document non trouvé</h2>
            <p className="text-muted-foreground mb-4">Le document demandé n'existe pas ou a été supprimé.</p>
            <Button
              label="Retour à la liste"
              icon="pi pi-arrow-left"
              onClick={() => navigate('/hr/documents')}
            />
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      <ConfirmDialog />
      
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{document.titre}</h1>
          <p className="text-muted-foreground mt-1">
            {formatDocumentType(document.document_type)} • 
            Employé: {document.employe?.nom} {document.employe?.prenom}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            label="Versions"
            icon="pi pi-history"
            severity="info"
            outlined
            onClick={() => setShowVersionsDialog(true)}
          />
          <Button
            label="Logs d'accès"
            icon="pi pi-users"
            severity="secondary"
            outlined
            onClick={() => setShowAccessLogsDialog(true)}
          />
          <Button
            label="Prévisualiser"
            icon="pi pi-eye"
            severity="info"
            onClick={() => handlePreview()}
          />
          <Button
            label="Télécharger"
            icon="pi pi-download"
            severity="secondary"
            onClick={() => handleDownload(document)}
          />
          <Button
            label="Retour"
            icon="pi pi-arrow-left"
            severity="secondary"
            outlined
            onClick={() => navigate('/hr/documents')}
          />
        </div>
      </div>

      {/* Document Info Card */}
      <Card title="Informations du Document">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground">Type</label>
            <p className="mt-1">{formatDocumentType(document.document_type)}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Employé</label>
            <p className="mt-1">{document.employe?.nom} {document.employe?.prenom}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Uploadé par</label>
            <p className="mt-1">{document.uploaded_by}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Date d'upload</label>
            <p className="mt-1">{formatDate(document.created_at)}</p>
          </div>
          {document.expiry_date && (
            <div>
              <label className="text-sm font-medium text-muted-foreground">Date d'expiration</label>
              <p className="mt-1">{formatDate(document.expiry_date)}</p>
            </div>
          )}
          {document.description && (
            <div className="md:col-span-2 lg:col-span-3">
              <label className="text-sm font-medium text-muted-foreground">Description</label>
              <p className="mt-1">{document.description}</p>
            </div>
          )}
        </div>
      </Card>

      {/* Tabs */}
      <TabView activeIndex={activeTab} onTabChange={(e) => setActiveTab(e.index)}>
        {/* Versions Tab */}
        <TabPanel header={`Versions (${versions.length})`} leftIcon="pi pi-history mr-2">
          <Card>
            <DataTable
              value={versions}
              size="small"
              stripedRows
              emptyMessage="Aucune version disponible"
              sortField="version_number"
              sortOrder={-1}
            >
              <Column 
                field="version_number" 
                header="Version" 
                body={versionBodyTemplate}
                sortable 
              />
              <Column 
                field="uploaded_by" 
                header="Uploadé par" 
                sortable 
              />
              <Column 
                field="uploaded_at" 
                header="Date" 
                body={(rowData) => formatDate(rowData.uploaded_at)}
                sortable 
              />
              <Column 
                field="file_size" 
                header="Taille" 
                body={fileSizeBodyTemplate}
                sortable 
              />
              <Column 
                field="change_reason" 
                header="Raison du changement" 
              />
              <Column 
                header="Actions" 
                body={versionActionsBodyTemplate}
                style={{ width: '150px' }}
              />
            </DataTable>
          </Card>
        </TabPanel>

        {/* Access Logs Tab */}
        <TabPanel header={`Accès (${accessLogs.length})`} leftIcon="pi pi-users mr-2">
          <Card>
            <DataTable
              value={accessLogs}
              size="small"
              stripedRows
              emptyMessage="Aucun accès enregistré"
              sortField="accessed_at"
              sortOrder={-1}
            >
              <Column 
                field="user_name" 
                header="Utilisateur" 
                sortable 
              />
              <Column 
                field="user_email" 
                header="Email" 
                sortable 
              />
              <Column 
                field="access_type" 
                header="Type d'accès" 
                body={accessTypeBodyTemplate}
                sortable 
              />
              <Column 
                field="accessed_at" 
                header="Date d'accès" 
                body={(rowData) => formatDate(rowData.accessed_at)}
                sortable 
              />
              <Column 
                field="ip_address" 
                header="Adresse IP" 
              />
            </DataTable>
          </Card>
        </TabPanel>

        {/* Audit Trail Tab */}
        <TabPanel header={`Audit (${auditLogs.length})`} leftIcon="pi pi-shield mr-2">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Timeline */}
            <Card title="Chronologie des événements">
              {timelineEvents.length > 0 ? (
                <Timeline 
                  value={timelineEvents} 
                  align="left"
                  className="customized-timeline"
                  marker={(item) => (
                    <span 
                      className="flex w-8 h-8 items-center justify-center text-white rounded-full z-10 shadow"
                      style={{ backgroundColor: item.color }}
                    >
                      <i className={item.icon}></i>
                    </span>
                  )}
                  content={(item) => (
                    <div className="ml-4">
                      <div className="font-medium">{item.title}</div>
                      <div className="text-sm text-muted-foreground/90">{item.description}</div>
                    </div>
                  )}
                />
              ) : (
                <p className="text-center text-muted-foreground/90 py-4">Aucun événement d'audit</p>
              )}
            </Card>

            {/* Audit Details */}
            <Card title="Détails des modifications">
              <DataTable
                value={auditLogs}
                size="small"
                stripedRows
                emptyMessage="Aucune modification enregistrée"
                sortField="timestamp"
                sortOrder={-1}
              >
                <Column 
                  field="action" 
                  header="Action" 
                  body={auditActionBodyTemplate}
                />
                <Column 
                  field="user_id" 
                  header="Utilisateur" 
                />
                <Column 
                  field="timestamp" 
                  header="Date" 
                  body={(rowData) => formatDate(rowData.timestamp)}
                />
              </DataTable>
            </Card>
          </div>
        </TabPanel>
      </TabView>

      {/* Preview Dialog */}
      <Dialog
        visible={showPreview}
        onHide={() => setShowPreview(false)}
        header={`Prévisualisation - ${document.titre}${selectedVersion ? ` (v${selectedVersion.version_number})` : ''}`}
        style={{ width: '80vw', height: '80vh' }}
        modal
        maximizable
      >
        {/* <DocumentPreview
          documentId={selectedVersion?.id || document.id}
          documentTitle={document.titre}
          documentType={document.document_type}
        /> */}
      </Dialog>

      {/* Version Comparison Dialog */}
      <Dialog
        visible={showVersionComparison}
        onHide={() => setShowVersionComparison(false)}
        header="Comparaison de versions"
        style={{ width: '90vw', height: '80vh' }}
        modal
        maximizable
      >
        <div className="grid grid-cols-2 gap-4 h-full">
          <Card title={`Version ${compareVersions.version1?.version_number}`}>
            {/* {compareVersions.version1 && (
              <DocumentPreview
                documentId={compareVersions.version1.id}
                documentTitle={document.titre}
                documentType={document.document_type}
              />
            )} */}
          </Card>
          <Card title={`Version ${compareVersions.version2?.version_number}`}>
            {/* {compareVersions.version2 && (
              <DocumentPreview
                documentId={compareVersions.version2.id}
                documentTitle={document.titre}
                documentType={document.document_type}
              />
            )} */}
          </Card>
        </div>
      </Dialog>

      {/* Versions Dialog */}
      <DocumentVersionsDialog
        visible={showVersionsDialog}
        onHide={() => setShowVersionsDialog(false)}
        documentId={document.id}
      />

      {/* Access Logs Dialog */}
      <DocumentAccessLogsDialog
        visible={showAccessLogsDialog}
        onHide={() => setShowAccessLogsDialog(false)}
        documentId={document.id}
      />
    </div>
  );
};

export default DocumentDetailPage;