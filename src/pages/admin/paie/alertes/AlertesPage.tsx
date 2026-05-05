import React, { useState, useMemo } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { Card } from 'primereact/card';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { PaginatorPageChangeEvent } from 'primereact/paginator';
import TablePagination from '@/components/TablePagination';
import { useAlerts } from '@/hooks/usePaieApp';
import { useRBAC } from '@/hooks/useRBAC';
import { Can } from '@/components/PermissionGuard';
import { Alert, AlertFilters, ALERT_TYPES, ALERT_SEVERITY, ALERT_STATUS } from '@/types/paie_app';
import { formatDateWithTime } from '@/utils/formatters';
import AlertDialog from '@/components/paie/AlertDialog';
import AlertDetailDialog from '@/components/paie/AlertDetailDialog';

const AlertesPage: React.FC = () => {
  const { hasPermission } = useRBAC();
  
  // Check permissions
  const canView = hasPermission('alert', 'view');
  const canCreate = hasPermission('alert', 'create');

  // Filters state
  const [filters, setFilters] = useState<AlertFilters & { page: number; limit: number }>({
    page: 1,
    limit: 20,
  });
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [selectedSeverity, setSelectedSeverity] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  
  // UI state
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);

  // Build filters for API call
  const apiFilters = useMemo(() => {
    const f: AlertFilters = {
      search: searchTerm || undefined,
      alert_type: (selectedType as any) || undefined,
      severity: (selectedSeverity as any) || undefined,
      status: (selectedStatus as any) || undefined,
    };
    return f;
  }, [searchTerm, selectedType, selectedSeverity, selectedStatus]);

  // Data hooks
  const { alerts, totalCount, isLoading } = useAlerts(apiFilters);

  // Calculate statistics
  const statistics = useMemo(() => {
    const total = totalCount;
    const active = alerts.filter(a => a.status === 'ACTIVE').length;
    const resolved = alerts.filter(a => a.status === 'RESOLVED').length;
    const critical = alerts.filter(a => a.severity === 'CRITICAL' && a.status === 'ACTIVE').length;
    
    return { total, active, resolved, critical };
  }, [alerts, totalCount]);

  // Dropdown options
  const typeOptions = [
    { label: 'Tous les types', value: null },
    { label: 'Données manquantes', value: ALERT_TYPES.MISSING_DATA },
    { label: 'Erreur de calcul', value: ALERT_TYPES.CALCULATION_ERROR },
    { label: 'Erreur de validation', value: ALERT_TYPES.VALIDATION_ERROR },
    { label: 'Seuil dépassé', value: ALERT_TYPES.THRESHOLD_EXCEEDED },
    { label: 'Approbation requise', value: ALERT_TYPES.APPROVAL_REQUIRED },
    { label: 'Paiement dû', value: ALERT_TYPES.PAYMENT_DUE },
  ];

  const severityOptions = [
    { label: 'Toutes les sévérités', value: null },
    { label: 'Faible', value: ALERT_SEVERITY.LOW },
    { label: 'Moyenne', value: ALERT_SEVERITY.MEDIUM },
    { label: 'Élevée', value: ALERT_SEVERITY.HIGH },
    { label: 'Critique', value: ALERT_SEVERITY.CRITICAL },
  ];

  const statusOptions = [
    { label: 'Tous les statuts', value: null },
    { label: 'Active', value: ALERT_STATUS.ACTIVE },
    { label: 'Prise en compte', value: ALERT_STATUS.ACKNOWLEDGED },
    { label: 'Résolue', value: ALERT_STATUS.RESOLVED },
    { label: 'Ignorée', value: ALERT_STATUS.DISMISSED },
  ];

  // Get severity badge color
  const getSeverityColor = (severity: string): 'info' | 'warning' | 'danger' | 'contrast' => {
    switch (severity) {
      case 'LOW': return 'info';
      case 'MEDIUM': return 'warning';
      case 'HIGH': return 'danger';
      case 'CRITICAL': return 'contrast';
      default: return 'info';
    }
  };

  // Get status badge color
  const getStatusColor = (status: string): 'success' | 'info' | 'warning' | 'secondary' => {
    switch (status) {
      case 'ACTIVE': return 'warning';
      case 'ACKNOWLEDGED': return 'info';
      case 'RESOLVED': return 'success';
      case 'DISMISSED': return 'secondary';
      default: return 'info';
    }
  };

  // Format severity label
  const formatSeverity = (severity: string): string => {
    const labels: Record<string, string> = {
      LOW: 'Faible',
      MEDIUM: 'Moyenne',
      HIGH: 'Élevée',
      CRITICAL: 'Critique',
    };
    return labels[severity] || severity;
  };

  // Format status label
  const formatStatus = (status: string): string => {
    const labels: Record<string, string> = {
      ACTIVE: 'Active',
      ACKNOWLEDGED: 'Prise en compte',
      RESOLVED: 'Résolue',
      DISMISSED: 'Ignorée',
    };
    return labels[status] || status;
  };

  // Table columns
  const columns = [
    {
      field: 'created_at',
      header: 'Date',
      sortable: true,
      body: (rowData: Alert) => formatDateWithTime(rowData.created_at),
      width: '150px',
    },
    {
      field: 'severity',
      header: 'Sévérité',
      sortable: true,
      body: (rowData: Alert) => (
        <Tag
          value={formatSeverity(rowData.severity)}
          severity={getSeverityColor(rowData.severity)}
        />
      ),
      width: '120px',
    },
    {
      field: 'alert_type',
      header: 'Type',
      sortable: true,
      width: '180px',
    },
    {
      field: 'title',
      header: 'Titre',
      sortable: true,
    },
    {
      field: 'status',
      header: 'Statut',
      sortable: true,
      body: (rowData: Alert) => (
        <Tag
          value={formatStatus(rowData.status)}
          severity={getStatusColor(rowData.status)}
        />
      ),
      width: '140px',
    },
    {
      header: 'Actions',
      body: (rowData: Alert) => (
        <div className="flex gap-2">
          <Button
            icon="pi pi-eye"
            size="small"
            severity="info"
            text
            tooltip="Voir détails"
            onClick={() => handleViewDetails(rowData)}
          />
        </div>
      ),
      width: '100px',
    },
  ];

  // Handlers
  const handleViewDetails = (alert: Alert) => {
    setSelectedAlert(alert);
    setShowDetailDialog(true);
  };

  const handlePageChange = (event: PaginatorPageChangeEvent) => {
    setFilters(prev => ({
      ...prev,
      page: Math.floor(event.first / event.rows) + 1,
      limit: event.rows,
    }));
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedType(null);
    setSelectedSeverity(null);
    setSelectedStatus(null);
    setFilters({
      page: 1,
      limit: 20,
    });
  };

  if (!canView) {
    return (
      <div className="p-4">
        <Card>
          <div className="text-center py-8">
            <i className="pi pi-lock text-4xl text-muted-foreground mb-4"></i>
            <h2 className="text-xl font-semibold mb-2">Accès refusé</h2>
            <p className="text-muted-foreground">Vous n'avez pas la permission de voir les alertes</p>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Alertes de Paie</h1>
          <p className="text-muted-foreground mt-1">Gestion des alertes et notifications du système de paie</p>
        </div>
        <Can resource="alert" action="create">
          <Button
            label="Nouvelle Alerte"
            icon="pi pi-plus"
            onClick={() => setShowCreateDialog(true)}
          />
        </Can>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-blue-50 dark:bg-blue-950">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total</p>
              <p className="text-2xl font-bold">{statistics.total}</p>
            </div>
            <i className="pi pi-bell text-3xl text-blue-500"></i>
          </div>
        </Card>
        <Card className="bg-yellow-50 dark:bg-yellow-950">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Actives</p>
              <p className="text-2xl font-bold">{statistics.active}</p>
            </div>
            <i className="pi pi-exclamation-triangle text-3xl text-yellow-500"></i>
          </div>
        </Card>
        <Card className="bg-green-50 dark:bg-green-950">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Résolues</p>
              <p className="text-2xl font-bold">{statistics.resolved}</p>
            </div>
            <i className="pi pi-check-circle text-3xl text-green-500"></i>
          </div>
        </Card>
        <Card className="bg-red-50 dark:bg-red-950">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Critiques</p>
              <p className="text-2xl font-bold">{statistics.critical}</p>
            </div>
            <i className="pi pi-times-circle text-3xl text-red-500"></i>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium mb-2">Recherche</label>
            <IconField iconPosition="left">
              <InputIcon className="pi pi-search" />
              <InputText
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </IconField>
          </div>

          {/* Type Filter */}
          <div>
            <label className="block text-sm font-medium mb-2">Type</label>
            <Dropdown
              value={selectedType}
              options={typeOptions}
              onChange={(e) => setSelectedType(e.value)}
              placeholder="Sélectionner un type"
              className="w-full"
              showClear
            />
          </div>

          {/* Severity Filter */}
          <div>
            <label className="block text-sm font-medium mb-2">Sévérité</label>
            <Dropdown
              value={selectedSeverity}
              options={severityOptions}
              onChange={(e) => setSelectedSeverity(e.value)}
              placeholder="Sélectionner une sévérité"
              className="w-full"
              showClear
            />
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium mb-2">Statut</label>
            <Dropdown
              value={selectedStatus}
              options={statusOptions}
              onChange={(e) => setSelectedStatus(e.value)}
              placeholder="Sélectionner un statut"
              className="w-full"
              showClear
            />
          </div>

          {/* Clear Filters Button */}
          <div className="flex items-end md:col-span-2 lg:col-span-4">
            <Button
              label="Effacer les filtres"
              icon="pi pi-times"
              severity="secondary"
              outlined
              onClick={clearFilters}
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-background rounded-lg shadow-xs p-1 border border-border">
        <TablePagination
          value={alerts}
          columns={columns}
          loading={isLoading}
          first={(filters.page - 1) * filters.limit}
          rows={filters.limit}
          totalRecords={totalCount}
          onPageChange={handlePageChange}
          skeletonRowCount={filters.limit}
        />
      </div>

      {/* Create Dialog */}
      {canCreate && (
        <AlertDialog
          visible={showCreateDialog}
          onHide={() => setShowCreateDialog(false)}
        />
      )}

      {/* Detail Dialog */}
      <AlertDetailDialog
        visible={showDetailDialog}
        alert={selectedAlert}
        onHide={() => {
          setShowDetailDialog(false);
          setSelectedAlert(null);
        }}
      />
    </div>
  );
};

export default AlertesPage;
