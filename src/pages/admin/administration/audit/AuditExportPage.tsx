import React, { useState, useEffect } from 'react';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { MultiSelect } from 'primereact/multiselect';
import { Checkbox } from 'primereact/checkbox';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { ProgressBar } from 'primereact/progressbar';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Tag } from 'primereact/tag';
import { Message } from 'primereact/message';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { auditLogService } from '@/services/userAppService';
import { AuditReportService, AuditReportConfig } from '@/services/auditReportService';
import { formatDateWithTime, formatAuditAction, getStatusSeverity } from '@/utils/formatters';
import { AuditLog } from '@/types/user_app';

interface ExportConfig {
  format: 'pdf' | 'excel' | 'csv';
  dateRange: Date[] | null;
  actions: string[];
  resources: string[];
  users: number[];
  search: string;
  includeDetails: boolean;
  includeStatistics: boolean;
  includeHeaders: boolean;
  groupBy: 'none' | 'user' | 'action' | 'resource' | 'date';
  sortBy: 'timestamp' | 'user' | 'action' | 'resource';
  sortOrder: 'asc' | 'desc';
  maxRecords: number | null;
  dateFormat: 'iso' | 'local' | 'short';
}

const AuditExportPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  // State
  const [exportConfig, setExportConfig] = useState<ExportConfig>({
    format: 'excel',
    dateRange: null,
    actions: [],
    resources: [],
    users: [],
    search: '',
    includeDetails: true,
    includeStatistics: false,
    includeHeaders: true,
    groupBy: 'none',
    sortBy: 'timestamp',
    sortOrder: 'desc',
    maxRecords: null,
    dateFormat: 'local',
  });

  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [previewData, setPreviewData] = useState<AuditLog[]>([]);
  const [availableActions, setAvailableActions] = useState<string[]>([]);
  const [availableResources, setAvailableResources] = useState<string[]>([]);
  const [availableUsers, setAvailableUsers] = useState<any[]>([]);
  const [statistics, setStatistics] = useState<any>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [estimatedSize, setEstimatedSize] = useState<number>(0);

  // Load available options
  useEffect(() => {
    loadAvailableOptions();
    loadStatistics();
  }, []);

  // Update preview when config changes
  useEffect(() => {
    updatePreview();
    validateConfig();
  }, [exportConfig]);

  const loadAvailableOptions = async () => {
    try {
      const [actions, resources] = await Promise.all([
        auditLogService.getActionTypes(),
        auditLogService.getResourceTypes(),
      ]);

      setAvailableActions(actions);
      setAvailableResources(resources);

      // Load sample data to get users
      const sampleLogs = await auditLogService.getAll({ limit: 100 });
      const uniqueUsers = [...new Map(
        sampleLogs.results
          .filter(log => log.user)
          .map(log => [log.user!.id, log.user])
      ).values()];
      setAvailableUsers(uniqueUsers);
    } catch (error) {
      console.error('Failed to load options:', error);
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

  const updatePreview = async () => {
    try {
      const reportConfig: Partial<AuditReportConfig> = {
        filters: {
          startDate: exportConfig.dateRange?.[0],
          endDate: exportConfig.dateRange?.[1],
          actions: exportConfig.actions,
          resources: exportConfig.resources,
          users: exportConfig.users.map(String),
          search: exportConfig.search || undefined,
        },
        options: {
          includeHeaders: true,
          includeStatistics: false,
          includeDetails: true,
          sortBy: exportConfig.sortBy,
          sortOrder: exportConfig.sortOrder,
        }
      };

      const preview = await AuditReportService.getReportPreview({
        ...reportConfig,
        filters: {
          ...reportConfig.filters,
          users: exportConfig.users.map(String),
        }
      });
      setPreviewData(preview);
      
      // Estimate size based on preview
      const estimatedTotalSize = (preview.length > 0) ? 
        (statistics?.total_logs || 1000) * (JSON.stringify(preview[0]).length) : 0;
      setEstimatedSize(estimatedTotalSize);
    } catch (error) {
      console.error('Failed to update preview:', error);
    }
  };

  const validateConfig = () => {
    const reportConfig: AuditReportConfig = {
      format: exportConfig.format,
      filters: {
        startDate: exportConfig.dateRange?.[0],
        endDate: exportConfig.dateRange?.[1],
        actions: exportConfig.actions,
        resources: exportConfig.resources,
        users: exportConfig.users.map(String),
        search: exportConfig.search || undefined,
      },
      options: {
        includeHeaders: exportConfig.includeHeaders,
        includeStatistics: exportConfig.includeStatistics,
        includeDetails: exportConfig.includeDetails,
        groupBy: exportConfig.groupBy,
        sortBy: exportConfig.sortBy,
        sortOrder: exportConfig.sortOrder,
        maxRecords: exportConfig.maxRecords || undefined,
        dateFormat: exportConfig.dateFormat,
      }
    };

    const validation = AuditReportService.validateConfig(reportConfig);
    setValidationErrors(validation.errors);
  };

  const handleExport = async () => {
    if (validationErrors.length > 0) {
      return;
    }

    setIsExporting(true);
    setExportProgress(0);

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setExportProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      const reportConfig: AuditReportConfig = {
        format: exportConfig.format,
        filters: {
          startDate: exportConfig.dateRange?.[0],
          endDate: exportConfig.dateRange?.[1],
          actions: exportConfig.actions,
          resources: exportConfig.resources,
          users: exportConfig.users.map(String),
          search: exportConfig.search || undefined,
        },
        options: {
          includeHeaders: exportConfig.includeHeaders,
          includeStatistics: exportConfig.includeStatistics,
          includeDetails: exportConfig.includeDetails,
          groupBy: exportConfig.groupBy,
          sortBy: exportConfig.sortBy,
          sortOrder: exportConfig.sortOrder,
          maxRecords: exportConfig.maxRecords || undefined,
          dateFormat: exportConfig.dateFormat,
        },
        metadata: {
          title: 'Rapport d\'Audit - Système RH',
          description: 'Export des logs d\'audit du système de gestion RH',
          generatedBy: 'Système d\'Audit',
          department: 'Ressources Humaines'
        }
      };

      const report = await AuditReportService.generateReport(reportConfig);

      clearInterval(progressInterval);
      setExportProgress(100);

      // Create download link
      let blob: Blob;
      if (typeof report.data === 'string') {
        blob = new Blob([report.data], { type: report.mimeType });
      } else {
        // For Excel/PDF, we would need to process the data structure
        // For now, convert to JSON as fallback
        blob = new Blob([JSON.stringify(report.data, null, 2)], { type: report.mimeType });
      }

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = report.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setTimeout(() => {
        setIsExporting(false);
        setExportProgress(0);
      }, 1000);
    } catch (error) {
      console.error('Export failed:', error);
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  // Format options
  const formatOptions = [
    { label: 'Excel (.xlsx)', value: 'excel', icon: 'pi pi-file-excel' },
    { label: 'PDF (.pdf)', value: 'pdf', icon: 'pi pi-file-pdf' },
    { label: 'CSV (.csv)', value: 'csv', icon: 'pi pi-file' },
  ];

  const actionOptions = availableActions.map(action => ({
    label: formatAuditAction(action),
    value: action,
  }));

  const resourceOptions = availableResources.map(resource => ({
    label: resource,
    value: resource,
  }));

  const userOptions = availableUsers.map(user => ({
    label: `${user.email} (${user.nom} ${user.prenom})`.trim(),
    value: user.id,
  }));

  const groupByOptions = [
    { label: t('audit.export.group_by.none'), value: 'none' },
    { label: t('audit.export.group_by.user'), value: 'user' },
    { label: t('audit.export.group_by.action'), value: 'action' },
    { label: t('audit.export.group_by.resource'), value: 'resource' },
    { label: t('audit.export.group_by.date'), value: 'date' },
  ];

  const sortByOptions = [
    { label: t('audit.export.sort_by.timestamp'), value: 'timestamp' },
    { label: t('audit.export.sort_by.user'), value: 'user' },
    { label: t('audit.export.sort_by.action'), value: 'action' },
    { label: t('audit.export.sort_by.resource'), value: 'resource' },
  ];

  const sortOrderOptions = [
    { label: t('audit.export.sort_order.desc'), value: 'desc' },
    { label: t('audit.export.sort_order.asc'), value: 'asc' },
  ];

  const dateFormatOptions = [
    { label: 'Format local (DD/MM/YYYY HH:mm)', value: 'local' },
    { label: 'Format court (DD/MM HH:mm)', value: 'short' },
    { label: 'Format ISO (YYYY-MM-DDTHH:mm:ss)', value: 'iso' },
  ];

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('audit.export.title')}</h1>
          <p className="text-muted-foreground mt-1">
            {t('audit.export.description')}
          </p>
        </div>
        <Button
          label={t('actions.back')}
          icon="pi pi-arrow-left"
          severity="secondary"
          onClick={() => navigate('/administration/audit')}
        />
      </div>

      {/* Validation Errors */}
      {validationErrors.length > 0 && (
        <div className="space-y-2">
          {validationErrors.map((error, index) => (
            <Message key={index} severity="error" text={error} />
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Configuration Panel */}
        <div className="lg:col-span-2 space-y-4">
          {/* Export Format */}
          <Card title={t('audit.export.format_section')} className="bg-background">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">{t('audit.export.format')}</label>
                <div className="flex gap-2">
                  {formatOptions.map(option => (
                    <Button
                      key={option.value}
                      label={option.label}
                      icon={option.icon}
                      outlined={exportConfig.format !== option.value}
                      onClick={() => setExportConfig(prev => ({ ...prev, format: option.value as any }))}
                    />
                  ))}
                </div>
              </div>
            </div>
          </Card>

          {/* Filters */}
          <Card title={t('audit.export.filters_section')} className="bg-background">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">{t('audit.export.date_range')}</label>
                <Calendar
                  value={exportConfig.dateRange}
                  onChange={(e) => setExportConfig(prev => ({ ...prev, dateRange: e.value as Date[] }))}
                  selectionMode="range"
                  readOnlyInput
                  showIcon
                  placeholder={t('audit.filters.select_period')}
                  className="w-full"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">{t('audit.export.actions')}</label>
                  <MultiSelect
                    value={exportConfig.actions}
                    options={actionOptions}
                    onChange={(e) => setExportConfig(prev => ({ ...prev, actions: e.value }))}
                    placeholder={t('audit.export.select_actions')}
                    className="w-full"
                    filter
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">{t('audit.export.resources')}</label>
                  <MultiSelect
                    value={exportConfig.resources}
                    options={resourceOptions}
                    onChange={(e) => setExportConfig(prev => ({ ...prev, resources: e.value }))}
                    placeholder={t('audit.export.select_resources')}
                    className="w-full"
                    filter
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">{t('audit.export.users')}</label>
                <MultiSelect
                  value={exportConfig.users}
                  options={userOptions}
                  onChange={(e) => setExportConfig(prev => ({ ...prev, users: e.value }))}
                  placeholder={t('audit.export.select_users')}
                  className="w-full"
                  filter
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">{t('audit.export.search')}</label>
                <InputText
                  value={exportConfig.search}
                  onChange={(e) => setExportConfig(prev => ({ ...prev, search: e.target.value }))}
                  placeholder={t('audit.export.search_placeholder')}
                  className="w-full"
                />
              </div>
            </div>
          </Card>

          {/* Export Options */}
          <Card title={t('audit.export.options_section')} className="bg-background">
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">{t('audit.export.group_by')}</label>
                  <Dropdown
                    value={exportConfig.groupBy}
                    options={groupByOptions}
                    onChange={(e) => setExportConfig(prev => ({ ...prev, groupBy: e.value }))}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">{t('audit.export.sort_by')}</label>
                  <div className="flex gap-2">
                    <Dropdown
                      value={exportConfig.sortBy}
                      options={sortByOptions}
                      onChange={(e) => setExportConfig(prev => ({ ...prev, sortBy: e.value }))}
                      className="flex-1"
                    />
                    <Dropdown
                      value={exportConfig.sortOrder}
                      options={sortOrderOptions}
                      onChange={(e) => setExportConfig(prev => ({ ...prev, sortOrder: e.value }))}
                      className="w-24"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center">
                  <Checkbox
                    inputId="includeHeaders"
                    checked={exportConfig.includeHeaders}
                    onChange={(e) => setExportConfig(prev => ({ ...prev, includeHeaders: e.checked || false }))}
                  />
                  <label htmlFor="includeHeaders" className="ml-2">
                    {t('audit.export.include_headers')}
                  </label>
                </div>

                <div className="flex items-center">
                  <Checkbox
                    inputId="includeDetails"
                    checked={exportConfig.includeDetails}
                    onChange={(e) => setExportConfig(prev => ({ ...prev, includeDetails: e.checked || false }))}
                  />
                  <label htmlFor="includeDetails" className="ml-2">
                    {t('audit.export.include_details')}
                  </label>
                </div>

                <div className="flex items-center">
                  <Checkbox
                    inputId="includeStatistics"
                    checked={exportConfig.includeStatistics}
                    onChange={(e) => setExportConfig(prev => ({ ...prev, includeStatistics: e.checked || false }))}
                  />
                  <label htmlFor="includeStatistics" className="ml-2">
                    {t('audit.export.include_statistics')}
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">{t('audit.export.date_format')}</label>
                <Dropdown
                  value={exportConfig.dateFormat}
                  options={dateFormatOptions}
                  onChange={(e) => setExportConfig(prev => ({ ...prev, dateFormat: e.value }))}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">{t('audit.export.max_records')}</label>
                <InputNumber
                  value={exportConfig.maxRecords}
                  onValueChange={(e) => setExportConfig(prev => ({ ...prev, maxRecords: e.value }))}
                  placeholder={t('audit.export.unlimited')}
                  min={1}
                  max={100000}
                  className="w-full"
                />
              </div>
            </div>
          </Card>

          {/* Preview */}
          <Card title={t('audit.export.preview_section')} className="bg-background">
            <DataTable
              value={previewData}
              size="small"
              stripedRows
              emptyMessage={t('audit.export.no_preview_data')}
            >
              <Column
                field="timestamp"
                header={t('audit.columns.date_time')}
                body={(rowData) => formatDateWithTime(rowData.timestamp)}
              />
              <Column
                field="user"
                header={t('audit.columns.user')}
                body={(rowData) => rowData.user?.email || t('audit.system')}
              />
              <Column
                field="action"
                header={t('audit.columns.action')}
                body={(rowData) => (
                  <Tag
                    value={formatAuditAction(rowData.action)}
                    severity={getStatusSeverity(rowData.action)}
                  />
                )}
              />
              <Column field="type_ressource" header={t('audit.columns.resource')} />
              <Column field="id_ressource" header={t('audit.columns.resource_id')} />
            </DataTable>
          </Card>
        </div>

        {/* Summary Panel */}
        <div className="space-y-4">
          {/* Export Summary */}
          <Card title={t('audit.export.summary')} className="bg-background">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">{t('audit.export.format')}:</span>
                <span className="text-sm font-medium">{exportConfig.format.toUpperCase()}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">{t('audit.export.date_range')}:</span>
                <span className="text-sm font-medium">
                  {exportConfig.dateRange?.[0] && exportConfig.dateRange?.[1]
                    ? `${exportConfig.dateRange[0].toLocaleDateString()} - ${exportConfig.dateRange[1].toLocaleDateString()}`
                    : t('audit.export.all_dates')}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">{t('audit.export.actions')}:</span>
                <span className="text-sm font-medium">
                  {exportConfig.actions.length > 0 ? exportConfig.actions.length : t('audit.export.all')}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">{t('audit.export.resources')}:</span>
                <span className="text-sm font-medium">
                  {exportConfig.resources.length > 0 ? exportConfig.resources.length : t('audit.export.all')}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">{t('audit.export.users')}:</span>
                <span className="text-sm font-medium">
                  {exportConfig.users.length > 0 ? exportConfig.users.length : t('audit.export.all')}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">{t('audit.export.search')}:</span>
                <span className="text-sm font-medium">
                  {exportConfig.search ? t('audit.export.active') : t('audit.export.none')}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">{t('audit.export.max_records')}:</span>
                <span className="text-sm font-medium">
                  {exportConfig.maxRecords || t('audit.export.unlimited')}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">{t('audit.export.group_by')}:</span>
                <span className="text-sm font-medium">
                  {groupByOptions.find(opt => opt.value === exportConfig.groupBy)?.label}
                </span>
              </div>
            </div>
          </Card>

          {/* Statistics */}
          {statistics && (
            <Card title={t('audit.export.statistics')} className="bg-background">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">{t('audit.cards.total_logs')}:</span>
                  <span className="text-sm font-medium">{statistics.total_logs}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">{t('audit.export.estimated_size')}:</span>
                  <span className="text-sm font-medium">
                    {estimatedSize > 0 ? `${Math.round(estimatedSize / 1024)} KB` : '-'}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">{t('audit.export.preview_records')}:</span>
                  <span className="text-sm font-medium">{previewData.length}</span>
                </div>
              </div>
            </Card>
          )}

          {/* Export Button */}
          <div className="space-y-2">
            {isExporting && (
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>{t('audit.export.exporting')}</span>
                  <span>{exportProgress}%</span>
                </div>
                <ProgressBar value={exportProgress} />
              </div>
            )}
            
            <Button
              label={t('audit.export.start_export')}
              icon="pi pi-download"
              onClick={handleExport}
              disabled={isExporting || validationErrors.length > 0}
              loading={isExporting}
              className="w-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuditExportPage;