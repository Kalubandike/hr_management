import React, { useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { Dropdown } from 'primereact/dropdown';
import { useQuery } from '@tanstack/react-query';
import { documentService } from '@/services/userAppService';
import { formatDate } from '@/utils/formatters';

interface DocumentAccessLogsDialogProps {
  visible: boolean;
  onHide: () => void;
  documentId: number;
}

interface AccessLog {
  id: number;
  timestamp: string;
  user: string;
  access_type: 'VIEW' | 'DOWNLOAD' | 'EDIT' | 'DELETE';
  ip_address: string;
  device: string;
}

const DocumentAccessLogsDialog: React.FC<DocumentAccessLogsDialogProps> = ({
  visible,
  onHide,
  documentId,
}) => {
  const [accessTypeFilter, setAccessTypeFilter] = useState<string | null>(null);
  const [userFilter, setUserFilter] = useState<string | null>(null);

  const { data: logs, isLoading } = useQuery({
    queryKey: ['documentAccessLogs', documentId],
    queryFn: () => documentService.getAccessLogs(documentId),
    enabled: visible && !!documentId,
  });

  // Get unique users for filter
  const users = [...new Set((logs || []).map((log: AccessLog) => log.user))].map(user => ({
    label: user,
    value: user,
  }));

  const accessTypeOptions = [
    { label: 'Tous les types', value: null },
    { label: 'Consultation', value: 'VIEW' },
    { label: 'Téléchargement', value: 'DOWNLOAD' },
    { label: 'Modification', value: 'EDIT' },
    { label: 'Suppression', value: 'DELETE' },
  ];

  const userOptions = [
    { label: 'Tous les utilisateurs', value: null },
    ...users,
  ];

  // Filter logs
  const filteredLogs = (logs || []).filter((log: AccessLog) => {
    const matchesType = !accessTypeFilter || log.access_type === accessTypeFilter;
    const matchesUser = !userFilter || log.user === userFilter;
    return matchesType && matchesUser;
  });

  const getAccessTypeSeverity = (type: string) => {
    switch (type) {
      case 'VIEW':
        return 'info';
      case 'DOWNLOAD':
        return 'success';
      case 'EDIT':
        return 'warning';
      case 'DELETE':
        return 'danger';
      default:
        return undefined;
    }
  };

  const getAccessTypeLabel = (type: string) => {
    switch (type) {
      case 'VIEW':
        return 'Consultation';
      case 'DOWNLOAD':
        return 'Téléchargement';
      case 'EDIT':
        return 'Modification';
      case 'DELETE':
        return 'Suppression';
      default:
        return type;
    }
  };

  const timestampTemplate = (rowData: AccessLog) => {
    return formatDate(rowData.timestamp);
  };

  const accessTypeTemplate = (rowData: AccessLog) => {
    return (
      <Tag
        value={getAccessTypeLabel(rowData.access_type)}
        severity={getAccessTypeSeverity(rowData.access_type)}
      />
    );
  };

  const clearFilters = () => {
    setAccessTypeFilter(null);
    setUserFilter(null);
  };

  const dialogFooter = (
    <div className="flex justify-end">
      <Button
        label="Fermer"
        icon="pi pi-times"
        severity="secondary"
        onClick={onHide}
      />
    </div>
  );

  return (
    <Dialog
      header="Logs d'Accès au Document"
      visible={visible}
      onHide={onHide}
      style={{ width: '900px' }}
      footer={dialogFooter}
      modal
    >
      <div className="space-y-4">
        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Type d'accès</label>
            <Dropdown
              value={accessTypeFilter}
              options={accessTypeOptions}
              onChange={(e) => setAccessTypeFilter(e.value)}
              placeholder="Filtrer par type"
              className="w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Utilisateur</label>
            <Dropdown
              value={userFilter}
              options={userOptions}
              onChange={(e) => setUserFilter(e.value)}
              placeholder="Filtrer par utilisateur"
              className="w-full"
              filter
              showClear
            />
          </div>

          <div className="flex items-end">
            <Button
              label="Effacer les filtres"
              icon="pi pi-times"
              severity="secondary"
              outlined
              onClick={clearFilters}
              className="w-full"
            />
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-blue-50 p-3 rounded">
            <div className="text-sm text-blue-600">Consultations</div>
            <div className="text-2xl font-bold text-blue-900">
              {(logs || []).filter((log: AccessLog) => log.access_type === 'VIEW').length}
            </div>
          </div>
          <div className="bg-green-50 p-3 rounded">
            <div className="text-sm text-green-600">Téléchargements</div>
            <div className="text-2xl font-bold text-green-900">
              {(logs || []).filter((log: AccessLog) => log.access_type === 'DOWNLOAD').length}
            </div>
          </div>
          <div className="bg-orange-50 p-3 rounded">
            <div className="text-sm text-orange-600">Modifications</div>
            <div className="text-2xl font-bold text-orange-900">
              {(logs || []).filter((log: AccessLog) => log.access_type === 'EDIT').length}
            </div>
          </div>
          <div className="bg-red-50 p-3 rounded">
            <div className="text-sm text-red-600">Suppressions</div>
            <div className="text-2xl font-bold text-red-900">
              {(logs || []).filter((log: AccessLog) => log.access_type === 'DELETE').length}
            </div>
          </div>
        </div>

        {/* Table */}
        <DataTable
          value={filteredLogs}
          loading={isLoading}
          emptyMessage="Aucun log d'accès trouvé"
          paginator
          rows={10}
          rowsPerPageOptions={[10, 25, 50]}
          sortField="timestamp"
          sortOrder={-1}
        >
          <Column
            field="timestamp"
            header="Date/Heure"
            body={timestampTemplate}
            sortable
            style={{ width: '180px' }}
          />
          <Column
            field="user"
            header="Utilisateur"
            sortable
          />
          <Column
            field="access_type"
            header="Type d'accès"
            body={accessTypeTemplate}
            sortable
            style={{ width: '150px' }}
          />
          <Column
            field="ip_address"
            header="Adresse IP"
            sortable
            style={{ width: '140px' }}
          />
          <Column
            field="device"
            header="Appareil"
            sortable
          />
        </DataTable>
      </div>
    </Dialog>
  );
};

export default DocumentAccessLogsDialog;
