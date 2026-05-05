import React from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Tag } from 'primereact/tag';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { useEmployes, useContrats, useDocuments } from '@/hooks/useUserApp';
import { setToastAction } from '@/store/actions/appActions';

type ReportType = 'salary' | 'employee' | 'contract' | 'document' | 'audit';

interface ReportEntry {
  id: ReportType;
  nameKey: string;
  descriptionKey: string;
  type: ReportType;
  path?: string;
}

const REPORT_ENTRIES: ReportEntry[] = [
  {
    id: 'salary',
    nameKey: 'reports.salary.title',
    descriptionKey: 'reports.salary.description',
    type: 'salary',
    path: '/hr/reports/salary',
  },
  {
    id: 'employee',
    nameKey: 'reports.list.quick_employees',
    descriptionKey: 'reports.employee.description',
    type: 'employee',
    path: '/hr/reports/builder?type=employee',
  },
  {
    id: 'contract',
    nameKey: 'reports.list.quick_contracts',
    descriptionKey: 'reports.list.description',
    type: 'contract',
    path: '/hr/reports/builder?type=contract',
  },
  {
    id: 'document',
    nameKey: 'reports.list.quick_documents',
    descriptionKey: 'reports.list.description',
    type: 'document',
    path: '/hr/reports/builder?type=document',
  },
  {
    id: 'audit',
    nameKey: 'reports.list.quick_audit',
    descriptionKey: 'reports.list.description',
    type: 'audit',
    path: '/hr/reports/builder?type=audit',
  },
];

const ReportsPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { employes } = useEmployes();
  const { contrats } = useContrats();
  const { documents } = useDocuments();

  const activeEmployees = employes.filter(e => e.statut_emploi === 'ACTIVE').length;
  const activeContracts = contrats.filter(c => c.statut === 'en_cours').length;
  const documentsCount = documents.length;
  const reportTypesCount = new Set(REPORT_ENTRIES.map(r => r.type)).size;

  const typeTemplate = (rowData: ReportEntry) => {
    const typeConfig: Record<ReportType, { labelKey: string; severity: 'success' | 'info' | 'warning' | 'danger' | 'secondary' | 'contrast' }> = {
      salary: { labelKey: 'reports.types.salary', severity: 'success' },
      employee: { labelKey: 'reports.types.employee', severity: 'info' },
      contract: { labelKey: 'reports.types.contract', severity: 'warning' },
      document: { labelKey: 'reports.types.document', severity: 'secondary' },
      audit: { labelKey: 'reports.types.audit', severity: 'danger' },
    };

    const config = typeConfig[rowData.type];
    return <Tag value={t(config.labelKey)} severity={config.severity} />;
  };

  const statusTemplate = () => (
    <Tag value={t('reports.table.status_active', 'Actif')} severity="success" />
  );

  const generateReport = (report: ReportEntry) => {
    if (report.path) navigate(report.path);
  };

  const downloadReport = (report: ReportEntry) => {
    dispatch(
      setToastAction({
        severity: 'info',
        summary: t('common.info', 'Info'),
        detail: t('reports.toasts.download_pending', { name: t(report.nameKey) }),
        life: 3000,
      }),
    );
  };

  const actionsTemplate = (rowData: ReportEntry) => (
    <div className="flex gap-2">
      <Button
        icon="pi pi-play"
        size="small"
        tooltip={t('reports.actions.generate', 'Générer le rapport')}
        onClick={() => generateReport(rowData)}
      />
      <Button
        icon="pi pi-download"
        size="small"
        severity="help"
        tooltip={t('reports.actions.download', 'Télécharger')}
        onClick={() => downloadReport(rowData)}
      />
    </div>
  );

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {t('reports.list.title', 'Rapports RH')}
          </h1>
          <p className="text-muted-foreground mt-1">
            {t('reports.list.description', 'Générez et consultez les rapports de ressources humaines')}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            label={t('reports.builder.title', 'Constructeur de Rapport')}
            icon="pi pi-plus"
            onClick={() => navigate('/hr/reports/builder')}
          />
          <Button
            label={t('reports.salary.title', 'Rapports de Masse Salariale')}
            icon="pi pi-calculator"
            severity="secondary"
            onClick={() => navigate('/hr/reports/salary')}
          />
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm">
                {t('reports.list.active_reports', 'Rapports Actifs')}
              </p>
              <p className="text-2xl font-bold text-foreground">{REPORT_ENTRIES.length}</p>
            </div>
            <div className="h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <i className="pi pi-chart-bar text-xl" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm">
                {t('reports.list.quick_employees', 'Rapport Employés')}
              </p>
              <p className="text-2xl font-bold text-foreground">{activeEmployees}</p>
            </div>
            <div className="h-12 w-12 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center">
              <i className="pi pi-users text-xl" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm">
                {t('reports.list.quick_contracts', 'Rapport Contrats')}
              </p>
              <p className="text-2xl font-bold text-foreground">{activeContracts}</p>
            </div>
            <div className="h-12 w-12 rounded-full bg-accent text-accent-foreground flex items-center justify-center">
              <i className="pi pi-file-edit text-xl" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm">
                {t('reports.list.quick_documents', 'Rapport Documents')}
              </p>
              <p className="text-2xl font-bold text-foreground">{documentsCount}</p>
              <p className="text-muted-foreground text-xs mt-1">
                {reportTypesCount} {t('reports.list.report_types', 'Types de Rapports')}
              </p>
            </div>
            <div className="h-12 w-12 rounded-full bg-muted text-muted-foreground flex items-center justify-center">
              <i className="pi pi-folder text-xl" />
            </div>
          </div>
        </Card>
      </div>

      {/* Reports Table */}
      <Card title={t('reports.list.available_reports', 'Rapports Disponibles')}>
        <DataTable
          value={REPORT_ENTRIES}
          paginator
          rows={10}
          dataKey="id"
          emptyMessage={t('reports.list.empty', 'Aucun rapport disponible')}
          className="p-datatable-sm"
        >
          <Column
            field="nameKey"
            header={t('reports.table.name', 'Nom du Rapport')}
            body={(rowData: ReportEntry) => t(rowData.nameKey)}
            sortable
            sortFunction={(e) => {
              const data = [...(e.data as ReportEntry[])];
              data.sort((a, b) => {
                const result = t(a.nameKey).localeCompare(t(b.nameKey));
                return e.order === 1 ? result : -result;
              });
              return data;
            }}
          />
          <Column
            field="descriptionKey"
            header={t('reports.table.description', 'Description')}
            body={(rowData: ReportEntry) => t(rowData.descriptionKey)}
          />
          <Column
            field="type"
            header={t('reports.table.type', 'Type')}
            body={typeTemplate}
            sortable
          />
          <Column header={t('reports.table.status', 'Statut')} body={statusTemplate} />
          <Column header={t('common.actions', 'Actions')} body={actionsTemplate} />
        </DataTable>
      </Card>

      {/* Quick Actions */}
      <Card title={t('reports.list.quick_actions', 'Actions Rapides')}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Button
            label={t('reports.list.quick_employees', 'Rapport Employés')}
            icon="pi pi-users"
            className="p-3"
            onClick={() => navigate('/hr/reports/builder?type=employee')}
          />
          <Button
            label={t('reports.list.quick_contracts', 'Rapport Contrats')}
            icon="pi pi-file-edit"
            className="p-3"
            severity="secondary"
            onClick={() => navigate('/hr/reports/builder?type=contract')}
          />
          <Button
            label={t('reports.list.quick_documents', 'Rapport Documents')}
            icon="pi pi-folder"
            className="p-3"
            severity="help"
            onClick={() => navigate('/hr/reports/builder?type=document')}
          />
          <Button
            label={t('reports.list.quick_audit', 'Rapport Audit')}
            icon="pi pi-shield"
            className="p-3"
            severity="warning"
            onClick={() => navigate('/hr/reports/builder?type=audit')}
          />
        </div>
      </Card>
    </div>
  );
};

export default ReportsPage;
