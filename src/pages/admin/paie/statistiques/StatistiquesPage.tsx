import React, { useState, useMemo } from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { TabView, TabPanel } from 'primereact/tabview';
import { Dropdown } from 'primereact/dropdown';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { useQuery } from '@tanstack/react-query';
import { statisticsService } from '@/services/paieAppService';
import { usePeriodes } from '@/hooks/usePaieApp';
import { useRBAC } from '@/hooks/useRBAC';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { PAIE_QUERY_KEYS } from '@/hooks/usePaieApp';
import * as XLSX from 'xlsx';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const StatistiquesPage: React.FC = () => {
  const { hasPermission } = useRBAC();
  const canView = hasPermission('payroll', 'view');
  const canExport = hasPermission('payroll', 'export');

  // State
  const [activeTab, setActiveTab] = useState(0);
  const [selectedPeriode, setSelectedPeriode] = useState<number | null>(null);
  const [selectedPeriode2, setSelectedPeriode2] = useState<number | null>(null);
  const [selectedEmploye, setSelectedEmploye] = useState<number | null>(null);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());

  // Fetch periods
  const { periodes } = usePeriodes();

  // Period options
  const periodeOptions = useMemo(() => {
    return periodes.map((p) => ({
      label: `${p.mois}/${p.annee} - ${p.statut}`,
      value: p.id,
    }));
  }, [periodes]);

  // Year options
  const yearOptions = useMemo(() => {
    const currentYear = new Date().getFullYear();
    return Array.from({ length: 5 }, (_, i) => ({
      label: `${currentYear - i}`,
      value: currentYear - i,
    }));
  }, []);

  // Fetch period summary
  const { data: periodSummary, isLoading: loadingPeriod } = useQuery({
    queryKey: [...PAIE_QUERY_KEYS.STATISTICS, 'period-summary', selectedPeriode],
    queryFn: () => statisticsService.getPeriodeSummary(selectedPeriode!),
    enabled: !!selectedPeriode,
  });

  // Fetch employee history
  const { data: employeeHistory, isLoading: loadingEmployee } = useQuery({
    queryKey: [...PAIE_QUERY_KEYS.STATISTICS, 'employee-history', selectedEmploye],
    queryFn: () => statisticsService.getEmployeeHistory(selectedEmploye!, 12),
    enabled: !!selectedEmploye,
  });

  // Fetch comparative analysis
  const { data: comparative, isLoading: loadingComparative } = useQuery({
    queryKey: [...PAIE_QUERY_KEYS.STATISTICS, 'comparative', selectedPeriode, selectedPeriode2],
    queryFn: () => statisticsService.getComparativeAnalysis(selectedPeriode!, selectedPeriode2!),
    enabled: !!selectedPeriode && !!selectedPeriode2,
  });

  // Fetch top earners
  const { data: topEarners, isLoading: loadingTop } = useQuery({
    queryKey: [...PAIE_QUERY_KEYS.STATISTICS, 'top-earners'],
    queryFn: () => statisticsService.getTopEarners(10),
  });

  // Fetch annual summary
  const { data: annualSummary, isLoading: loadingAnnual } = useQuery({
    queryKey: [...PAIE_QUERY_KEYS.STATISTICS, 'annual-summary', selectedYear],
    queryFn: () => statisticsService.getAnnualSummary(selectedYear),
  });

  // Export to Excel
  const exportToExcel = (data: any[], filename: string) => {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Statistiques');
    XLSX.writeFile(wb, `${filename}.xlsx`);
  };

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border rounded-lg shadow-lg p-3">
          <p className="font-semibold text-foreground mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: <span className="font-bold">{formatCurrency(entry.value)}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (!canView) {
    return (
      <div className="p-4">
        <Card>
          <div className="text-center py-8">
            <i className="pi pi-lock text-4xl text-muted-foreground mb-4"></i>
            <h2 className="text-xl font-semibold mb-2">Accès refusé</h2>
            <p className="text-muted-foreground">Vous n'avez pas la permission de voir les statistiques</p>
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
          <h1 className="text-2xl font-bold text-foreground">Statistiques de Paie</h1>
          <p className="text-muted-foreground mt-1">Analyses détaillées et rapports</p>
        </div>
      </div>

      {/* Tabs */}
      <Card>
        <TabView activeIndex={activeTab} onTabChange={(e) => setActiveTab(e.index)}>
          {/* Tab 1: Period Summary */}
          <TabPanel header="Récapitulatif Période" leftIcon="pi pi-calendar">
            <div className="space-y-4">
              {/* Period Selector */}
              <div className="flex gap-4 items-end">
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-2">Sélectionner une période</label>
                  <Dropdown
                    value={selectedPeriode}
                    options={periodeOptions}
                    onChange={(e) => setSelectedPeriode(e.value)}
                    placeholder="Choisir une période"
                    className="w-full"
                  />
                </div>
                {canExport && periodSummary && (
                  <Button
                    label="Exporter"
                    icon="pi pi-download"
                    severity="secondary"
                    onClick={() => exportToExcel([periodSummary], `periode_${selectedPeriode}`)}
                  />
                )}
              </div>

              {/* Period Statistics */}
              {loadingPeriod && (
                <div className="flex justify-center py-8">
                  <i className="pi pi-spin pi-spinner text-4xl text-primary"></i>
                </div>
              )}

              {periodSummary && (
                <div className="space-y-4">
                  {/* KPI Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="bg-blue-50 dark:bg-blue-950">
                      <div>
                        <p className="text-sm text-muted-foreground">Nombre d'Employés</p>
                        <p className="text-2xl font-bold">{periodSummary.nombre_employes}</p>
                      </div>
                    </Card>
                    <Card className="bg-green-50 dark:bg-green-950">
                      <div>
                        <p className="text-sm text-muted-foreground">Salaire Brut Total</p>
                        <p className="text-2xl font-bold">{formatCurrency(periodSummary.montant_total_brut)}</p>
                      </div>
                    </Card>
                    <Card className="bg-purple-50 dark:bg-purple-950">
                      <div>
                        <p className="text-sm text-muted-foreground">Salaire Net Total</p>
                        <p className="text-2xl font-bold">{formatCurrency(periodSummary.montant_total_net)}</p>
                      </div>
                    </Card>
                  </div>

                  {/* Detailed Stats */}
                  <Card title="Détails des Cotisations">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">INSS Employeur</p>
                        <p className="text-xl font-semibold">{formatCurrency(periodSummary.montant_total_inss_employeur)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">INSS Employé</p>
                        <p className="text-xl font-semibold">{formatCurrency(periodSummary.montant_total_inss_employe)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">IRE</p>
                        <p className="text-xl font-semibold">{formatCurrency(periodSummary.montant_total_ire)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Retenues</p>
                        <p className="text-xl font-semibold">{formatCurrency(periodSummary.montant_total_retenues)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Salaire Moyen</p>
                        <p className="text-xl font-semibold">{formatCurrency(periodSummary.salaire_moyen)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Salaire Médian</p>
                        <p className="text-xl font-semibold">{formatCurrency(periodSummary.salaire_median)}</p>
                      </div>
                    </div>
                  </Card>
                </div>
              )}

              {!loadingPeriod && !periodSummary && selectedPeriode && (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">Aucune donnée disponible pour cette période</p>
                </div>
              )}
            </div>
          </TabPanel>

          {/* Tab 2: Employee History */}
          <TabPanel header="Historique Employé" leftIcon="pi pi-user">
            <div className="space-y-4">
              {/* Employee Selector */}
              <div className="flex gap-4 items-end">
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-2">Sélectionner un employé</label>
                  <Dropdown
                    value={selectedEmploye}
                    options={[]} // TODO: Add employee options
                    onChange={(e) => setSelectedEmploye(e.value)}
                    placeholder="Choisir un employé"
                    className="w-full"
                    disabled
                  />
                  <p className="text-xs text-muted-foreground mt-1">Fonctionnalité à venir</p>
                </div>
                {canExport && employeeHistory && (
                  <Button
                    label="Exporter"
                    icon="pi pi-download"
                    severity="secondary"
                    onClick={() => exportToExcel(employeeHistory.historique, `employe_${selectedEmploye}`)}
                  />
                )}
              </div>

              {/* Employee History Chart */}
              {employeeHistory && (
                <Card title={`Historique de ${employeeHistory.employe_prenom} ${employeeHistory.employe_nom}`}>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={employeeHistory.historique}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis
                        dataKey="mois"
                        stroke="#888888"
                        fontSize={12}
                        tickFormatter={(value) => `${value}`}
                      />
                      <YAxis stroke="#888888" fontSize={12} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="salaire_brut"
                        name="Salaire Brut"
                        stroke="#3b82f6"
                        strokeWidth={2}
                      />
                      <Line
                        type="monotone"
                        dataKey="salaire_net"
                        name="Salaire Net"
                        stroke="#10b981"
                        strokeWidth={2}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </Card>
              )}
            </div>
          </TabPanel>

          {/* Tab 3: Comparative Analysis */}
          <TabPanel header="Analyse Comparative" leftIcon="pi pi-chart-line">
            <div className="space-y-4">
              {/* Period Selectors */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Période 1</label>
                  <Dropdown
                    value={selectedPeriode}
                    options={periodeOptions}
                    onChange={(e) => setSelectedPeriode(e.value)}
                    placeholder="Choisir une période"
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Période 2</label>
                  <Dropdown
                    value={selectedPeriode2}
                    options={periodeOptions}
                    onChange={(e) => setSelectedPeriode2(e.value)}
                    placeholder="Choisir une période"
                    className="w-full"
                  />
                </div>
              </div>

              {/* Comparative Results */}
              {loadingComparative && (
                <div className="flex justify-center py-8">
                  <i className="pi pi-spin pi-spinner text-4xl text-primary"></i>
                </div>
              )}

              {comparative && (
                <div className="space-y-4">
                  <Card title="Comparaison">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Différence Employés</p>
                        <p className="text-xl font-semibold">{comparative.differences.nombre_employes}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Variation Brut</p>
                        <p className="text-xl font-semibold">
                          {comparative.differences.pourcentage_variation_brut.toFixed(2)}%
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Variation Net</p>
                        <p className="text-xl font-semibold">
                          {comparative.differences.pourcentage_variation_net.toFixed(2)}%
                        </p>
                      </div>
                    </div>
                  </Card>
                </div>
              )}
            </div>
          </TabPanel>

          {/* Tab 4: Top Earners */}
          <TabPanel header="Top Salaires" leftIcon="pi pi-star">
            <div className="space-y-4">
              {canExport && topEarners && (
                <div className="flex justify-end">
                  <Button
                    label="Exporter"
                    icon="pi pi-download"
                    severity="secondary"
                    onClick={() => exportToExcel(topEarners, 'top_salaires')}
                  />
                </div>
              )}

              {loadingTop && (
                <div className="flex justify-center py-8">
                  <i className="pi pi-spin pi-spinner text-4xl text-primary"></i>
                </div>
              )}

              {topEarners && (
                <Card>
                  <DataTable value={topEarners} stripedRows>
                    <Column field="employe_nom" header="Nom" />
                    <Column field="employe_prenom" header="Prénom" />
                    <Column field="service_nom" header="Service" />
                    <Column field="poste_nom" header="Poste" />
                    <Column
                      field="salaire_brut"
                      header="Salaire Brut"
                      body={(rowData) => formatCurrency(rowData.salaire_brut)}
                    />
                    <Column
                      field="salaire_net"
                      header="Salaire Net"
                      body={(rowData) => formatCurrency(rowData.salaire_net)}
                    />
                  </DataTable>
                </Card>
              )}
            </div>
          </TabPanel>

          {/* Tab 5: Annual Summary */}
          <TabPanel header="Récapitulatif Annuel" leftIcon="pi pi-calendar-plus">
            <div className="space-y-4">
              {/* Year Selector */}
              <div className="flex gap-4 items-end">
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-2">Sélectionner une année</label>
                  <Dropdown
                    value={selectedYear}
                    options={yearOptions}
                    onChange={(e) => setSelectedYear(e.value)}
                    placeholder="Choisir une année"
                    className="w-full"
                  />
                </div>
                {canExport && annualSummary && (
                  <Button
                    label="Exporter"
                    icon="pi pi-download"
                    severity="secondary"
                    onClick={() => exportToExcel(annualSummary.par_mois, `annuel_${selectedYear}`)}
                  />
                )}
              </div>

              {loadingAnnual && (
                <div className="flex justify-center py-8">
                  <i className="pi pi-spin pi-spinner text-4xl text-primary"></i>
                </div>
              )}

              {annualSummary && (
                <div className="space-y-4">
                  {/* Annual KPIs */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card className="bg-blue-50 dark:bg-blue-950">
                      <div>
                        <p className="text-sm text-muted-foreground">Employés Moyen</p>
                        <p className="text-2xl font-bold">{annualSummary.nombre_employes_moyen}</p>
                      </div>
                    </Card>
                    <Card className="bg-green-50 dark:bg-green-950">
                      <div>
                        <p className="text-sm text-muted-foreground">Total Brut</p>
                        <p className="text-2xl font-bold">{formatCurrency(annualSummary.montant_total_brut)}</p>
                      </div>
                    </Card>
                    <Card className="bg-purple-50 dark:bg-purple-950">
                      <div>
                        <p className="text-sm text-muted-foreground">Total Net</p>
                        <p className="text-2xl font-bold">{formatCurrency(annualSummary.montant_total_net)}</p>
                      </div>
                    </Card>
                    <Card className="bg-orange-50 dark:bg-orange-950">
                      <div>
                        <p className="text-sm text-muted-foreground">Total INSS</p>
                        <p className="text-2xl font-bold">
                          {formatCurrency(annualSummary.montant_total_inss_employeur + annualSummary.montant_total_inss_employe)}
                        </p>
                      </div>
                    </Card>
                  </div>

                  {/* Monthly Chart */}
                  <Card title="Évolution Mensuelle">
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={annualSummary.par_mois}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis dataKey="mois" stroke="#888888" fontSize={12} />
                        <YAxis stroke="#888888" fontSize={12} />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend />
                        <Bar dataKey="montant_total_brut" name="Salaire Brut" fill="#3b82f6" />
                        <Bar dataKey="montant_total_net" name="Salaire Net" fill="#10b981" />
                      </BarChart>
                    </ResponsiveContainer>
                  </Card>
                </div>
              )}
            </div>
          </TabPanel>
        </TabView>
      </Card>
    </div>
  );
};

export default StatistiquesPage;
