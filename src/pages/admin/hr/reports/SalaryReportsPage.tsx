import React, { useState } from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Calendar } from 'primereact/calendar';
import { Dropdown } from 'primereact/dropdown';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { useEmployes, useContrats, useServices } from '@/hooks/useUserApp';
import { formatCurrency } from '@/utils/formatters';
import EmptyState from '@/common/EmptyState';
import { setToastAction } from '@/store/actions/appActions';

const SERVICE_COLORS = [
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#06b6d4',
  '#f97316',
  '#84cc16',
];

interface SalaryReport {
  service: string;
  totalEmployees: number;
  totalSalaryBudget: number;
  averageSalary: number;
  minSalary: number;
  maxSalary: number;
  totalCharges: number;
  totalCost: number;
}

const SalaryReportsPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const dispatch = useDispatch();

  // Data hooks
  const { employes } = useEmployes();
  const { contrats } = useContrats();
  const { services } = useServices();

  // State for filters
  const [selectedPeriod, setSelectedPeriod] = useState<Date | null>(new Date());
  const [selectedService, setSelectedService] = useState<number | null>(null);
  const [reportType, setReportType] = useState<'monthly' | 'quarterly' | 'yearly'>('monthly');

  // Calculate salary reports by service
  const calculateSalaryReports = (): SalaryReport[] => {
    const reports: SalaryReport[] = [];

    services.forEach(service => {
      const serviceEmployees = employes.filter(emp => 
        emp.poste?.service_id === service.id && emp.statut_emploi === 'ACTIVE'
      );

      const serviceContracts = contrats.filter(contract => 
        serviceEmployees.some(emp => emp.id === contract.employe_id) &&
        contract.statut === 'en_cours'
      );

      if (serviceContracts.length > 0) {
        const salaries = serviceContracts.map(c => c.salaire_base);
        const totalSalaryBudget = salaries.reduce((sum, salary) => sum + salary, 0);
        const averageSalary = totalSalaryBudget / salaries.length;
        const minSalary = Math.min(...salaries);
        const maxSalary = Math.max(...salaries);

        // Calculate total charges (simplified calculation)
        const totalCharges = serviceContracts.reduce((sum, contract) => {
          return sum + (contract.assurance_patronale || 0) + (contract.fpc_patronale || 0);
        }, 0);

        reports.push({
          service: service.titre,
          totalEmployees: serviceEmployees.length,
          totalSalaryBudget,
          averageSalary,
          minSalary,
          maxSalary,
          totalCharges,
          totalCost: totalSalaryBudget + totalCharges
        });
      }
    });

    return reports.sort((a, b) => b.totalCost - a.totalCost);
  };

  const salaryReports = calculateSalaryReports();

  const salaryBudgetLabel = t('reports.salary.charts.salary_budget', 'Budget Salarial');
  const socialChargesLabel = t('reports.salary.charts.social_charges', 'Charges Sociales');

  // Chart data for salary distribution (Recharts)
  const salaryChartData = salaryReports.map((r) => ({
    service: r.service,
    [salaryBudgetLabel]: r.totalSalaryBudget,
    [socialChargesLabel]: r.totalCharges,
  }));

  // Pie chart for service distribution (Recharts)
  const serviceDistributionData = salaryReports.map((r) => ({
    name: r.service,
    value: r.totalCost,
  }));

  const totalBudget = salaryReports.reduce((sum, report) => sum + report.totalCost, 0);
  const totalEmployees = salaryReports.reduce((sum, report) => sum + report.totalEmployees, 0);
  const averageServiceCost = salaryReports.length > 0 ? totalBudget / salaryReports.length : 0;
  const averageSalaryPerEmployee = totalEmployees > 0 ? totalBudget / totalEmployees : 0;

  const currencyTemplate = (rowData: SalaryReport, field: keyof SalaryReport) => {
    return formatCurrency(rowData[field] as number);
  };

  const exportReport = (format: 'pdf' | 'excel') => {
    const toastKey = format === 'pdf' ? 'reports.toasts.export_pdf_pending' : 'reports.toasts.export_excel_pending';
    dispatch(
      setToastAction({
        severity: 'info',
        summary: t('common.info', 'Info'),
        detail: t(toastKey, format === 'pdf' ? 'Export PDF en cours de préparation' : 'Export Excel en cours de préparation'),
        life: 3000,
      }),
    );
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('reports.salary.title', 'Rapports de Masse Salariale')}</h1>
          <p className="text-muted-foreground mt-1">
            {t('reports.salary.description', 'Analyse détaillée des coûts salariaux par service et période')}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            label={t('reports.actions.export_pdf', 'Exporter PDF')}
            icon="pi pi-file-pdf"
            severity="danger"
            onClick={() => exportReport('pdf')}
          />
          <Button
            label={t('reports.actions.export_excel', 'Exporter Excel')}
            icon="pi pi-file-excel"
            severity="success"
            onClick={() => exportReport('excel')}
          />
          <Button
            label={t('reports.actions.back_to_reports', 'Retour aux Rapports')}
            icon="pi pi-arrow-left"
            severity="secondary"
            onClick={() => navigate('/hr/reports/')}
          />
        </div>
      </div>

      {/* Filters */}
      <Card title={t('common.filters', 'Filtres')}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">{t('reports.filters.period', 'Période')}</label>
            <Calendar
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.value)}
              view="month"
              dateFormat="mm/yy"
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">{t('reports.filters.report_type', 'Type de Rapport')}</label>
            <Dropdown
              value={reportType}
              options={[
                { label: t('reports.filters.type_monthly', 'Mensuel'), value: 'monthly' },
                { label: t('reports.filters.type_quarterly', 'Trimestriel'), value: 'quarterly' },
                { label: t('reports.filters.type_yearly', 'Annuel'), value: 'yearly' },
              ]}
              onChange={(e) => setReportType(e.value)}
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">{t('reports.filters.service', 'Service')}</label>
            <Dropdown
              value={selectedService}
              options={[
                { label: t('reports.filters.all_services', 'Tous les services'), value: null },
                ...services.map(s => ({ label: s.titre, value: s.id })),
              ]}
              onChange={(e) => setSelectedService(e.value)}
              className="w-full"
            />
          </div>
          <div className="flex items-end">
            <Button
              label={t('reports.actions.refresh', 'Actualiser')}
              icon="pi pi-refresh"
              className="w-full"
            />
          </div>
        </div>
      </Card>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm">{t('reports.salary.total_budget', 'Budget Total')}</p>
              <p className="text-2xl font-bold text-foreground">{formatCurrency(totalBudget)}</p>
              <p className="text-muted-foreground text-xs mt-1">
                {salaryReports.length} {t('reports.salary.services_count', 'services')}
              </p>
            </div>
            <div className="h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <i className="pi pi-calculator text-xl" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm">{t('reports.salary.employees_total', 'Employés Total')}</p>
              <p className="text-2xl font-bold text-foreground">{totalEmployees}</p>
              <p className="text-muted-foreground text-xs mt-1">
                {t('reports.salary.employees_active', 'actifs')}
              </p>
            </div>
            <div className="h-12 w-12 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center">
              <i className="pi pi-users text-xl" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm">{t('reports.salary.average_cost', 'Coût Moyen/Service')}</p>
              <p className="text-2xl font-bold text-foreground">{formatCurrency(averageServiceCost)}</p>
              <p className="text-muted-foreground text-xs mt-1">
                {t('reports.salary.by_service', 'par service')}
              </p>
            </div>
            <div className="h-12 w-12 rounded-full bg-accent text-accent-foreground flex items-center justify-center">
              <i className="pi pi-chart-pie text-xl" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm">{t('reports.salary.average_salary', 'Salaire Moyen')}</p>
              <p className="text-2xl font-bold text-foreground">
                {formatCurrency(averageSalaryPerEmployee)}
              </p>
              <p className="text-muted-foreground text-xs mt-1">
                {t('reports.salary.average_employee', 'par employé')}
              </p>
            </div>
            <div className="h-12 w-12 rounded-full bg-muted text-muted-foreground flex items-center justify-center">
              <i className="pi pi-money-bill text-xl" />
            </div>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title={t('reports.salary.cost_by_service', 'Coûts Salariaux par Service')}>
          <div style={{ height: 400 }}>
            {salaryChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salaryChartData} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="service" stroke="#888888" fontSize={12} />
                  <YAxis
                    stroke="#888888"
                    fontSize={12}
                    tickFormatter={(value: number) => formatCurrency(value)}
                  />
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Legend />
                  <Bar dataKey={salaryBudgetLabel} fill="#3b82f6" radius={[8, 8, 0, 0]} />
                  <Bar dataKey={socialChargesLabel} fill="#10b981" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState
                icon="pi pi-chart-bar"
                title={t('reports.salary.charts.no_data', 'Aucune donnée à afficher')}
              />
            )}
          </div>
        </Card>

        <Card title={t('reports.salary.budget_distribution', 'Répartition du Budget')}>
          <div style={{ height: 400 }}>
            {serviceDistributionData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={serviceDistributionData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={120}
                    paddingAngle={2}
                  >
                    {serviceDistributionData.map((_, index) => (
                      <Cell
                        key={`svc-cell-${index}`}
                        fill={SERVICE_COLORS[index % SERVICE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    wrapperStyle={{ fontSize: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState
                icon="pi pi-chart-pie"
                title={t('reports.salary.charts.no_data', 'Aucune donnée à afficher')}
              />
            )}
          </div>
        </Card>
      </div>

      {/* Detailed Table */}
      <Card title={t('reports.salary.detail_by_service', 'Détail par Service')}>
        <DataTable
          value={salaryReports}
          paginator
          rows={10}
          dataKey="service"
          emptyMessage={t('reports.salary.no_data_row', 'Aucune donnée disponible')}
          className="p-datatable-sm"
        >
          <Column field="service" header={t('reports.salary.table.service', 'Service')} sortable />
          <Column field="totalEmployees" header={t('reports.salary.table.employees', 'Nb Employés')} sortable />
          <Column
            field="totalSalaryBudget"
            header={t('reports.salary.table.salary_budget', 'Budget Salarial')}
            body={(rowData) => currencyTemplate(rowData, 'totalSalaryBudget')}
            sortable
          />
          <Column
            field="averageSalary"
            header={t('reports.salary.table.average_salary', 'Salaire Moyen')}
            body={(rowData) => currencyTemplate(rowData, 'averageSalary')}
            sortable
          />
          <Column
            field="minSalary"
            header={t('reports.salary.table.min_salary', 'Salaire Min')}
            body={(rowData) => currencyTemplate(rowData, 'minSalary')}
            sortable
          />
          <Column
            field="maxSalary"
            header={t('reports.salary.table.max_salary', 'Salaire Max')}
            body={(rowData) => currencyTemplate(rowData, 'maxSalary')}
            sortable
          />
          <Column
            field="totalCharges"
            header={t('reports.salary.table.social_charges', 'Charges Sociales')}
            body={(rowData) => currencyTemplate(rowData, 'totalCharges')}
            sortable
          />
          <Column
            field="totalCost"
            header={t('reports.salary.table.total_cost', 'Coût Total')}
            body={(rowData) => currencyTemplate(rowData, 'totalCost')}
            sortable
          />
        </DataTable>
      </Card>
    </div>
  );
};

export default SalaryReportsPage;