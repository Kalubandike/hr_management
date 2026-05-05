import React, { useState, useEffect, useMemo } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { Tag } from 'primereact/tag';
import { Dialog } from 'primereact/dialog';
import { Card } from 'primereact/card';
import { Checkbox } from 'primereact/checkbox';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { PaginatorPageChangeEvent } from 'primereact/paginator';
import TablePagination from '@/components/TablePagination';
import { useAuditLogs } from '@/hooks/useUserApp';
import { useRBAC } from '@/hooks/useRBAC';
import { AuditLog, AuditLogFilters, AuditAction } from '@/types/user_app';
import { formatDateWithTime, formatAuditAction, getStatusSeverity } from '@/utils/formatters';
import { auditLogService, userService } from '@/services/userAppService';

const AuditLogsPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { can, hasPermission } = useRBAC();
  
  // Check permissions
  const canView = hasPermission('audit', 'view');
  const canExport = hasPermission('audit', 'export');

  // Filters state
  const [filters, setFilters] = useState<AuditLogFilters>({
    page: 1,
    limit: 20,
    ordering: '-timestamp', // Default: newest first
  });
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAction, setSelectedAction] = useState<string | null>(null);
  const [selectedResource, setSelectedResource] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<number | null>(null);
  const [resourceId, setResourceId] = useState('');
  const [dateRange, setDateRange] = useState<Date[] | null>(null);
  const [failedOnly, setFailedOnly] = useState(false);
  
  // UI state
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);
  
  // Additional data
  const [users, setUsers] = useState<any[]>([]);
  const [resourceTypes, setResourceTypes] = useState<string[]>([]);
  const [actionTypes, setActionTypes] = useState<string[]>([]);
  const [statistics, setStatistics] = useState<any>(null);

  // Build filters for API call
  const apiFilters = useMemo(() => {
    const f: AuditLogFilters = {
      ...filters,
      search: searchTerm || undefined,
      action: (selectedAction as AuditAction) || undefined,
      type_ressource: selectedResource || undefined,
      user_id: selectedUser || undefined,
      resource_id: resourceId || undefined,
      failed_only: failedOnly || undefined,
      expand: 'user', // Always expand user details
    };
    
    if (dateRange && dateRange.length === 2 && dateRange[0] && dateRange[1]) {
      f.start_date = dateRange[0].toISOString().split('T')[0];
      f.end_date = dateRange[1].toISOString().split('T')[0];
    }
    
    return f;
  }, [filters, searchTerm, selectedAction, selectedResource, selectedUser, resourceId, dateRange, failedOnly]);

  // Data hooks with backend filters
  const { auditLogs, totalRecords, isLoading, isFetching, refetch } = useAuditLogs(apiFilters);

  // Load additional data on mount
  useEffect(() => {
    if (canView) {
      loadUsers();
      loadResourceTypes();
      loadActionTypes();
      loadStatistics();
    }
  }, [canView]);

  const loadUsers = async () => {
    try {
      const response = await userService.getAll({ no_pagination: true });
      setUsers(response.results || []);
    } catch (error) {
      console.error('Failed to load users:', error);
    }
  };

  const loadResourceTypes = async () => {
    try {
      const types = await auditLogService.getResourceTypes();
      setResourceTypes(types);
    } catch (error) {
      console.error('Failed to load resource types:', error);
    }
  };

  const loadActionTypes = async () => {
    try {
      const types = await auditLogService.getActionTypes();
      setActionTypes(types);
    } catch (error) {
      console.error('Failed to load action types:', error);
    }
  };

  const loadStatistics = async () => {
    try {
      const stats = await auditLogService.getStatistics();
      setStatistics(stats);
    } catch (error) {
      console.error('Failed to load statistics:', error);
    }
  };

  // Dropdown options
  const actionOptions = [
    { label: t('audit.actions.all_actions'), value: null },
    { label: 'CREATE', value: 'CREATE' },
    { label: 'UPDATE', value: 'UPDATE' },
    { label: 'DELETE', value: 'DELETE' },
    { label: 'LOGIN', value: 'LOGIN' },
    { label: 'LOGOUT', value: 'LOGOUT' },
    { label: 'LOGIN_FAILED', value: 'LOGIN_FAILED' },
    { label: 'VIEW', value: 'VIEW' },
    { label: 'EXPORT', value: 'EXPORT' },
    { label: 'BULK_OPERATION', value: 'BULK_OPERATION' },
    ...actionTypes.filter(a => !['CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'LOGIN_FAILED', 'VIEW', 'EXPORT', 'BULK_OPERATION'].includes(a))
      .map(action => ({ label: action, value: action }))
  ];

  const resourceOptions = [
    { label: t('audit.filters.all_resources'), value: null },
    ...resourceTypes.map(type => ({ label: type, value: type }))
  ];

  const userOptions = [
    { label: t('audit.filters.all_users'), value: null },
    ...users.map(user => ({
      label: `${user.email} ${user.nom ? `(${user.nom} ${user.prenom})` : ''}`.trim(),
      value: user.id
    }))
  ];

  // Table columns with sortable support
  const columns = [
    {
      field: 'timestamp',
      header: t('audit.columns.date_time'),
      sortable: true,
      body: (rowData: AuditLog) => formatDateWithTime(rowData.timestamp),
      width: '180px',
    },
    {
      field: 'user_id',
      header: t('audit.columns.user'),
      sortable: true,
      body: (rowData: AuditLog) => {
        if (rowData.user) {
          return (
            <div>
              <div className="font-medium">{rowData.user.email}</div>
              {(rowData.user.nom || rowData.user.prenom) && (
                <small className="text-muted-foreground/90">
                  {rowData.user.nom} {rowData.user.prenom}
                </small>
              )}
            </div>
          );
        }
        return <span className="text-muted-foreground">{t('audit.system')}</span>;
      },
      width: '200px',
    },
    {
      field: 'action',
      header: t('audit.columns.action'),
      sortable: true,
      body: (rowData: AuditLog) => (
        <Tag
          value={formatAuditAction(rowData.action)}
          severity={getStatusSeverity(rowData.action)}
        />
      ),
      width: '120px',
    },
    {
      field: 'type_ressource',
      header: t('audit.columns.resource'),
      sortable: true,
      width: '150px',
    },
    {
      field: 'id_ressource',
      header: t('audit.columns.resource_id'),
      sortable: true,
      body: (rowData: AuditLog) => rowData.id_ressource || '-',
      width: '120px',
    },
    {
      field: 'adresse_ip',
      header: t('audit.columns.ip_address'),
      sortable: true,
      body: (rowData: AuditLog) => rowData.adresse_ip || '-',
      width: '140px',
    },
    {
      header: t('audit.columns.actions'),
      body: (rowData: AuditLog) => (
        <Button
          icon="pi pi-eye"
          size="small"
          severity="info"
          text
          tooltip={t('actions.view_details')}
          onClick={() => handleViewDetails(rowData)}
        />
      ),
      width: '80px',
    },
  ];

  // Handlers
  const handleViewDetails = (log: AuditLog) => {
    setSelectedLog(log);
    setShowDetailDialog(true);
  };

  const handlePageChange = (event: PaginatorPageChangeEvent) => {
    setFilters(prev => ({
      ...prev,
      page: Math.floor(event.first / event.rows) + 1,
      limit: event.rows,
    }));
  };

  const handleSort = (field: string) => {
    setFilters(prev => {
      const currentOrdering = prev.ordering || '';
      const isDescending = currentOrdering.startsWith('-');
      const currentField = isDescending ? currentOrdering.substring(1) : currentOrdering;
      
      // Toggle sorting
      if (currentField === field) {
        return { ...prev, ordering: isDescending ? field : `-${field}` };
      } else {
        return { ...prev, ordering: `-${field}` }; // Default to descending
      }
    });
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedAction(null);
    setSelectedResource(null);
    setSelectedUser(null);
    setResourceId('');
    setDateRange(null);
    setFailedOnly(false);
    setFilters({
      page: 1,
      limit: 20,
      ordering: '-timestamp',
    });
  };

  const handleExport = async (format: 'pdf' | 'excel' | 'csv') => {
    if (!canExport) return;
    
    try {
      const exportFilters = {
        ...apiFilters,
        no_pagination: true,
        format,
      };

      const blob = await auditLogService.exportLogs(exportFilters);
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `audit_logs_${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      setShowExportDialog(false);
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  if (!canView) {
    return (
      <div className="p-4">
        <Card>
          <div className="text-center py-8">
            <i className="pi pi-lock text-4xl text-muted-foreground mb-4"></i>
            <h2 className="text-xl font-semibold mb-2">{t('errors.access_denied')}</h2>
            <p className="text-muted-foreground">{t('errors.no_permission_view_audit')}</p>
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
          <h1 className="text-2xl font-bold text-foreground">{t('audit.title')}</h1>
          <p className="text-muted-foreground mt-1">{t('audit.description')}</p>
        </div>
        {canExport && (
          <Button
            label={t('actions.export')}
            icon="pi pi-download"
            onClick={() => setShowExportDialog(true)}
          />
        )}
      </div>

      {/* Statistics Cards */}
      {statistics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-blue-50 dark:bg-blue-950">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t('audit.stats.total_logs')}</p>
                <p className="text-2xl font-bold">{statistics.total_logs || 0}</p>
              </div>
              <i className="pi pi-list text-3xl text-blue-500"></i>
            </div>
          </Card>
          <Card className="bg-green-50 dark:bg-green-950">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t('audit.stats.successful')}</p>
                <p className="text-2xl font-bold">{statistics.successful_actions || 0}</p>
              </div>
              <i className="pi pi-check-circle text-3xl text-green-500"></i>
            </div>
          </Card>
          <Card className="bg-red-50 dark:bg-red-950">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t('audit.stats.failed')}</p>
                <p className="text-2xl font-bold">{statistics.failed_actions || 0}</p>
              </div>
              <i className="pi pi-times-circle text-3xl text-red-500"></i>
            </div>
          </Card>
          <Card className="bg-purple-50 dark:bg-purple-950">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t('audit.stats.unique_users')}</p>
                <p className="text-2xl font-bold">{statistics.unique_users || 0}</p>
              </div>
              <i className="pi pi-users text-3xl text-purple-500"></i>
            </div>
          </Card>
        </div>
      )}

      {/* Filters */}
      <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium mb-2">{t('audit.filters.search')}</label>
            <IconField iconPosition="left">
              <InputIcon className="pi pi-search" />
              <InputText
                placeholder={t('audit.filters.search_placeholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </IconField>
          </div>

          {/* User Filter */}
          <div>
            <label className="block text-sm font-medium mb-2">{t('audit.filters.user')}</label>
            <Dropdown
              value={selectedUser}
              options={userOptions}
              onChange={(e) => setSelectedUser(e.value)}
              placeholder={t('audit.filters.select_user')}
              className="w-full"
              filter
              showClear
            />
          </div>

          {/* Action Filter */}
          <div>
            <label className="block text-sm font-medium mb-2">{t('audit.filters.action')}</label>
            <Dropdown
              value={selectedAction}
              options={actionOptions}
              onChange={(e) => setSelectedAction(e.value)}
              placeholder={t('audit.filters.select_action')}
              className="w-full"
              showClear
            />
          </div>

          {/* Resource Type Filter */}
          <div>
            <label className="block text-sm font-medium mb-2">{t('audit.filters.resource_type')}</label>
            <Dropdown
              value={selectedResource}
              options={resourceOptions}
              onChange={(e) => setSelectedResource(e.value)}
              placeholder={t('audit.filters.select_resource')}
              className="w-full"
              showClear
            />
          </div>

          {/* Resource ID */}
          <div>
            <label className="block text-sm font-medium mb-2">{t('audit.filters.resource_id')}</label>
            <InputText
              placeholder={t('audit.filters.resource_id_placeholder')}
              value={resourceId}
              onChange={(e) => setResourceId(e.target.value)}
              className="w-full"
            />
          </div>

          {/* Date Range */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-2">{t('audit.filters.date_range')}</label>
            <Calendar
              value={dateRange}
              onChange={(e) => setDateRange(e.value as Date[])}
              selectionMode="range"
              readOnlyInput
              placeholder={t('audit.filters.select_date_range')}
              className="w-full"
              showIcon
              dateFormat="yy-mm-dd"
            />
          </div>

          {/* Failed Only Checkbox */}
          <div className="flex items-end">
            <div className="flex items-center">
              <Checkbox
                inputId="failedOnly"
                checked={failedOnly}
                onChange={(e) => setFailedOnly(e.checked || false)}
              />
              <label htmlFor="failedOnly" className="ml-2 cursor-pointer">
                {t('audit.filters.failed_only')}
              </label>
            </div>
          </div>

          {/* Clear Filters Button */}
          <div className="flex items-end">
            <Button
              label={t('actions.clear_filters')}
              icon="pi pi-times"
              severity="secondary"
              outlined
              onClick={clearFilters}
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-background rounded-lg shadow-xs p-1 border border-border">
        <TablePagination
          value={auditLogs}
          columns={columns}
          loading={isLoading || isFetching}
          first={(filters.page! - 1) * filters.limit!}
          rows={filters.limit!}
          totalRecords={totalRecords}
          onPageChange={handlePageChange}
          skeletonRowCount={filters.limit}
        />
      </div>

      {/* Detail Dialog */}
      <Dialog
        visible={showDetailDialog}
        onHide={() => setShowDetailDialog(false)}
        header={t('audit.detail_dialog.title')}
        style={{ width: '700px' }}
        modal
      >
        {selectedLog && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">{t('audit.columns.date_time')}</label>
                <p className="mt-1">{formatDateWithTime(selectedLog.timestamp)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">{t('audit.columns.user')}</label>
                <p className="mt-1">{selectedLog.user?.email || t('audit.system')}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">{t('audit.columns.action')}</label>
                <p className="mt-1">
                  <Tag value={formatAuditAction(selectedLog.action)} severity={getStatusSeverity(selectedLog.action)} />
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">{t('audit.columns.resource')}</label>
                <p className="mt-1">{selectedLog.type_ressource}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">{t('audit.columns.resource_id')}</label>
                <p className="mt-1">{selectedLog.id_ressource || '-'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">{t('audit.columns.ip_address')}</label>
                <p className="mt-1">{selectedLog.adresse_ip || '-'}</p>
              </div>
            </div>

            {selectedLog.anciennes_valeurs && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">{t('audit.detail_dialog.old_values')}</label>
                <pre className="mt-1 p-3 bg-muted rounded text-sm overflow-auto max-h-40">
                  {JSON.stringify(selectedLog.anciennes_valeurs, null, 2)}
                </pre>
              </div>
            )}

            {selectedLog.nouvelles_valeurs && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">{t('audit.detail_dialog.new_values')}</label>
                <pre className="mt-1 p-3 bg-muted rounded text-sm overflow-auto max-h-40">
                  {JSON.stringify(selectedLog.nouvelles_valeurs, null, 2)}
                </pre>
              </div>
            )}

            {selectedLog.user_agent && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">{t('audit.detail_dialog.user_agent')}</label>
                <p className="mt-1 text-sm">{selectedLog.user_agent}</p>
              </div>
            )}
          </div>
        )}
      </Dialog>

      {/* Export Dialog */}
      <Dialog
        visible={showExportDialog}
        onHide={() => setShowExportDialog(false)}
        header={t('audit.export_dialog.title')}
        style={{ width: '400px' }}
        modal
      >
        <div className="space-y-4">
          <p className="text-muted-foreground">{t('audit.export_dialog.description')}</p>
          <div className="flex flex-col gap-2">
            <Button
              label="Excel"
              icon="pi pi-file-excel"
              severity="success"
              onClick={() => handleExport('excel')}
              className="w-full"
            />
            <Button
              label="CSV"
              icon="pi pi-file"
              severity="info"
              onClick={() => handleExport('csv')}
              className="w-full"
            />
            <Button
              label="PDF"
              icon="pi pi-file-pdf"
              severity="danger"
              onClick={() => handleExport('pdf')}
              className="w-full"
            />
          </div>
        </div>
      </Dialog>
    </div>
  );
};

export default AuditLogsPage;