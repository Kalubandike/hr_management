import React, { useState } from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Tag } from 'primereact/tag';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { useServices } from '@/hooks/useUserApp';
import { contratService } from '@/services/userAppService';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { setToastAction } from '@/store/actions/appActions';
import EmptyState from '@/common/EmptyState';

const PayrollReportPage: React.FC = () => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const [selectedService, setSelectedService] = useState<number | null>(null);
  const [dateDebut, setDateDebut] = useState<Date | null>(null);
  const [dateFin, setDateFin] = useState<Date | null>(null);
  const [reportData, setReportData] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const { services } = useServices();

  const serviceOptions = [
    { label: t('reports.filters.all_services', 'Tous les services'), value: null },
    ...services.map(service => ({
      label: `${service.code} - ${service.titre}`,
      value: service.id,
    })),
  ];

  const handleGenerateReport = async () => {
    if (!dateDebut || !dateFin) {
      dispatch(setToastAction({
        severity: 'warn',
        summary: t('common.warning', 'Attention'),
        detail: t('reports.payroll.missing_dates', 'Veuillez sélectionner les dates de début et de fin'),
        life: 3000,
      }));
      return;
    }

    try {
      setIsGenerating(true);
      const params = {
        service_id: selectedService,
        date_debut: dateDebut.toISOString().split('T')[0],
        date_fin: dateFin.toISOString().split('T')[0],
      };

      const data = await contratService.generatePayrollReport(params);
      setReportData(data);

      dispatch(setToastAction({
        severity: 'success',
        summary: t('common.success', 'Succès'),
        detail: t('reports.payroll.generated', 'Rapport généré avec succès'),
        life: 3000,
      }));
    } catch {
      dispatch(setToastAction({
        severity: 'error',
        summary: t('common.error', 'Erreur'),
        detail: t('reports.builder.error', 'Erreur lors de la génération du rapport'),
        life: 3000,
      }));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportPDF = async () => {
    if (!reportData) return;

    try {
      const params = {
        service_id: selectedService,
        date_debut: dateDebut?.toISOString().split('T')[0],
        date_fin: dateFin?.toISOString().split('T')[0],
        format: 'pdf',
      };

      const blob = await contratService.generatePayrollReport(params);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `rapport_paie_${params.date_debut}_${params.date_fin}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      dispatch(setToastAction({
        severity: 'success',
        summary: t('common.success', 'Succès'),
        detail: t('reports.toasts.export_pdf_success', 'Rapport exporté en PDF'),
        life: 3000,
      }));
    } catch {
      dispatch(setToastAction({
        severity: 'error',
        summary: t('common.error', 'Erreur'),
        detail: t('reports.builder.error', 'Erreur lors de la génération du rapport'),
        life: 3000,
      }));
    }
  };

  const handleExportExcel = async () => {
    if (!reportData) return;

    try {
      const params = {
        service_id: selectedService,
        date_debut: dateDebut?.toISOString().split('T')[0],
        date_fin: dateFin?.toISOString().split('T')[0],
        format: 'excel',
      };

      const blob = await contratService.generatePayrollReport(params);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `rapport_paie_${params.date_debut}_${params.date_fin}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      dispatch(setToastAction({
        severity: 'success',
        summary: t('common.success', 'Succès'),
        detail: t('reports.toasts.export_excel_success', 'Rapport exporté en Excel'),
        life: 3000,
      }));
    } catch {
      dispatch(setToastAction({
        severity: 'error',
        summary: t('common.error', 'Erreur'),
        detail: t('reports.builder.error', 'Erreur lors de la génération du rapport'),
        life: 3000,
      }));
    }
  };

  const salaryTemplate = (rowData: any) => {
    return formatCurrency(rowData.salaire_brut, rowData.devise);
  };

  const contractTypeTemplate = (rowData: any) => {
    const severityMap: any = {
      'CDI': 'success',
      'CDD': 'warning',
      'Stage': 'info',
      'Freelance': 'secondary',
    };

    return <Tag value={rowData.type_contrat} severity={severityMap[rowData.type_contrat] || 'info'} />;
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t('reports.payroll.title', 'Rapport de Paie')}</h1>
        <p className="text-muted-foreground mt-1">
          {t('reports.payroll.description', 'Générez et exportez des rapports de paie par service et période')}
        </p>
      </div>

      {/* Filters */}
      <Card>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">{t('reports.filters.service', 'Service')}</label>
              <Dropdown
                value={selectedService}
                options={serviceOptions}
                onChange={(e) => setSelectedService(e.value)}
                placeholder={t('reports.filters.select_service', 'Sélectionner un service')}
                className="w-full"
                filter
                showClear
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">{t('reports.filters.start_date', 'Date de début')}</label>
              <Calendar
                value={dateDebut}
                onChange={(e) => setDateDebut(e.value as Date)}
                placeholder={t('reports.filters.select_date', 'Sélectionner la date')}
                className="w-full"
                dateFormat="dd/mm/yy"
                showIcon
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">{t('reports.filters.end_date', 'Date de fin')}</label>
              <Calendar
                value={dateFin}
                onChange={(e) => setDateFin(e.value as Date)}
                placeholder={t('reports.filters.select_date', 'Sélectionner la date')}
                className="w-full"
                dateFormat="dd/mm/yy"
                showIcon
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              label={t('reports.actions.generate', 'Générer le rapport')}
              icon="pi pi-chart-bar"
              severity="info"
              onClick={handleGenerateReport}
              loading={isGenerating}
            />
          </div>
        </div>
      </Card>

      {/* Statistics */}
      {reportData && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <div className="text-center">
              <div className="text-sm text-muted-foreground mb-2">{t('reports.payroll.total_salaries', 'Total Salaires')}</div>
              <div className="text-2xl font-bold text-foreground">
                {formatCurrency(reportData.statistics?.total_salaires || 0, 'USD')}
              </div>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <div className="text-sm text-muted-foreground mb-2">{t('reports.payroll.employee_count', "Nombre d'Employés")}</div>
              <div className="text-2xl font-bold text-foreground">
                {reportData.statistics?.nombre_employes || 0}
              </div>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <div className="text-sm text-muted-foreground mb-2">{t('reports.payroll.average_salary', 'Salaire Moyen')}</div>
              <div className="text-2xl font-bold text-foreground">
                {formatCurrency(reportData.statistics?.salaire_moyen || 0, 'USD')}
              </div>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <div className="text-sm text-muted-foreground mb-2">{t('reports.payroll.services_count', 'Services')}</div>
              <div className="text-2xl font-bold text-foreground">
                {reportData.statistics?.nombre_services || 0}
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Report by Service */}
      {reportData && reportData.par_service && (
        <Card title={t('reports.payroll.by_service', 'Répartition par Service')}>
          <DataTable
            value={reportData.par_service}
            emptyMessage={t('reports.payroll.no_data', 'Aucune donnée disponible')}
          >
            <Column field="service" header={t('reports.filters.service', 'Service')} sortable />
            <Column field="nombre_employes" header={t('reports.payroll.employee_count', "Nombre d'Employés")} sortable />
            <Column
              field="total_salaires"
              header={t('reports.payroll.total_salaries', 'Total Salaires')}
              body={(rowData) => formatCurrency(rowData.total_salaires, 'USD')}
              sortable
            />
            <Column
              field="salaire_moyen"
              header={t('reports.payroll.average_salary', 'Salaire Moyen')}
              body={(rowData) => formatCurrency(rowData.salaire_moyen, 'USD')}
              sortable
            />
          </DataTable>
        </Card>
      )}

      {/* Report by Contract Type */}
      {reportData && reportData.par_type_contrat && (
        <Card title={t('reports.payroll.by_contract', 'Répartition par Type de Contrat')}>
          <DataTable
            value={reportData.par_type_contrat}
            emptyMessage={t('reports.payroll.no_data', 'Aucune donnée disponible')}
          >
            <Column field="type_contrat" header={t('contract.type', 'Type de Contrat')} sortable />
            <Column field="nombre_employes" header={t('reports.payroll.employee_count', "Nombre d'Employés")} sortable />
            <Column
              field="total_salaires"
              header={t('reports.payroll.total_salaries', 'Total Salaires')}
              body={(rowData) => formatCurrency(rowData.total_salaires, 'USD')}
              sortable
            />
            <Column
              field="salaire_moyen"
              header={t('reports.payroll.average_salary', 'Salaire Moyen')}
              body={(rowData) => formatCurrency(rowData.salaire_moyen, 'USD')}
              sortable
            />
          </DataTable>
        </Card>
      )}

      {/* Detailed Report */}
      {reportData && reportData.details && (
        <Card
          title={t('reports.payroll.details_title', 'Détails du Rapport')}
          subTitle={`${reportData.details.length} ${t('reports.payroll.contracts_count', 'contrat(s)')}`}
        >
          <div className="flex justify-end mb-4 gap-2">
            <Button
              label={t('reports.actions.export_pdf', 'Exporter PDF')}
              icon="pi pi-file-pdf"
              severity="danger"
              outlined
              onClick={handleExportPDF}
            />
            <Button
              label={t('reports.actions.export_excel', 'Exporter Excel')}
              icon="pi pi-file-excel"
              severity="success"
              outlined
              onClick={handleExportExcel}
            />
          </div>

          <DataTable
            value={reportData.details}
            paginator
            rows={10}
            rowsPerPageOptions={[10, 25, 50]}
            emptyMessage={t('reports.payroll.no_data', 'Aucune donnée disponible')}
          >
            <Column field="employe_nom" header={t('employee.last_name', 'Nom')} sortable />
            <Column field="employe_prenom" header={t('employee.first_name', 'Prénom')} sortable />
            <Column field="poste" header={t('common.position', 'Poste')} sortable />
            <Column field="service" header={t('reports.filters.service', 'Service')} sortable />
            <Column field="type_contrat" header={t('reports.table.type', 'Type')} body={contractTypeTemplate} sortable />
            <Column
              field="salaire_brut"
              header={t('contract.gross_salary', 'Salaire Brut')}
              body={salaryTemplate}
              sortable
            />
            <Column
              field="date_debut"
              header={t('reports.filters.start_date', 'Date Début')}
              body={(rowData) => formatDate(rowData.date_debut)}
              sortable
            />
          </DataTable>
        </Card>
      )}

      {!reportData && (
        <Card>
          <EmptyState
            icon="pi pi-chart-bar"
            title={t('reports.payroll.no_data', 'Aucune donnée disponible')}
            description={t('reports.payroll.description', 'Générez et exportez des rapports de paie par service et période')}
          />
        </Card>
      )}
    </div>
  );
};

export default PayrollReportPage;
