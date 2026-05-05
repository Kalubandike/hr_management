import React, { useMemo } from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { statisticsService } from '@/services/paieAppService';
import { useRBAC } from '@/hooks/useRBAC';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { PAIE_QUERY_KEYS } from '@/hooks/usePaieApp';
import {
  LineChart,
  Line,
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

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { hasPermission } = useRBAC();

  // Check permissions
  const canView = hasPermission('payroll', 'view');

  // Fetch dashboard data
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: [...PAIE_QUERY_KEYS.STATISTICS, 'dashboard'],
    queryFn: () => statisticsService.getDashboard(),
    staleTime: 2 * 60 * 1000,
  });

  // Calculate KPIs
  const kpis = useMemo(() => {
    if (!dashboardData) return null;

    const currentPeriod = dashboardData.periode_courante;
    const previousPeriod = dashboardData.periode_precedente;

    const montantTotal = currentPeriod?.montant_total_net || 0;
    const nombreEmployes = currentPeriod?.nombre_employes || 0;
    const alertesCritiques = dashboardData.alertes_critiques || 0;
    const periodesEnCours = 1; // Assuming 1 active period

    // Calculate variations
    const variationMontant = previousPeriod
      ? ((montantTotal - previousPeriod.montant_total_net) / previousPeriod.montant_total_net) * 100
      : 0;

    const variationEmployes = previousPeriod
      ? nombreEmployes - previousPeriod.nombre_employes
      : 0;

    return {
      montantTotal,
      nombreEmployes,
      alertesCritiques,
      periodesEnCours,
      variationMontant,
      variationEmployes,
    };
  }, [dashboardData]);

  // Prepare evolution chart data (12 months)
  const evolutionData = useMemo(() => {
    if (!dashboardData?.evolution_12_mois) return [];

    return dashboardData.evolution_12_mois.map((item) => ({
      mois: `${item.mois}/${item.annee}`,
      brut: item.montant_brut,
      net: item.montant_net,
    }));
  }, [dashboardData]);

  // Prepare service distribution data
  const serviceData = useMemo(() => {
    if (!dashboardData?.repartition_par_service) return [];

    return dashboardData.repartition_par_service.map((item) => ({
      service: item.service_nom,
      montant: item.montant_total,
      employes: item.nombre_employes,
    }));
  }, [dashboardData]);

  // Colors for pie chart
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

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
            <p className="text-muted-foreground">Vous n'avez pas la permission de voir le dashboard</p>
          </div>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-4">
        <div className="flex items-center justify-center py-8">
          <i className="pi pi-spin pi-spinner text-4xl text-primary"></i>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard de Paie</h1>
          <p className="text-muted-foreground mt-1">Vue d'ensemble des statistiques de paie</p>
        </div>
        <Button
          label="Statistiques détaillées"
          icon="pi pi-chart-bar"
          onClick={() => navigate('/paie/statistiques')}
        />
      </div>

      {/* KPI Cards */}
      {kpis && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Montant Total */}
          <Card className="bg-blue-50 dark:bg-blue-950">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Montant Total du Mois</p>
                <p className="text-2xl font-bold">{formatCurrency(kpis.montantTotal)}</p>
                {kpis.variationMontant !== 0 && (
                  <Tag
                    value={`${kpis.variationMontant > 0 ? '+' : ''}${kpis.variationMontant.toFixed(1)}%`}
                    severity={kpis.variationMontant > 0 ? 'success' : 'danger'}
                    className="mt-2"
                  />
                )}
              </div>
              <i className="pi pi-dollar text-3xl text-blue-500"></i>
            </div>
          </Card>

          {/* Nombre d'Employés */}
          <Card className="bg-green-50 dark:bg-green-950">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Employés Payés</p>
                <p className="text-2xl font-bold">{kpis.nombreEmployes}</p>
                {kpis.variationEmployes !== 0 && (
                  <Tag
                    value={`${kpis.variationEmployes > 0 ? '+' : ''}${kpis.variationEmployes}`}
                    severity={kpis.variationEmployes > 0 ? 'success' : 'warning'}
                    className="mt-2"
                  />
                )}
              </div>
              <i className="pi pi-users text-3xl text-green-500"></i>
            </div>
          </Card>

          {/* Alertes Critiques */}
          <Card className="bg-red-50 dark:bg-red-950">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Alertes Critiques</p>
                <p className="text-2xl font-bold">{kpis.alertesCritiques}</p>
                {kpis.alertesCritiques > 0 && (
                  <Button
                    label="Voir"
                    size="small"
                    severity="danger"
                    text
                    className="mt-2 p-0"
                    onClick={() => navigate('/paie/alertes')}
                  />
                )}
              </div>
              <i className="pi pi-exclamation-triangle text-3xl text-red-500"></i>
            </div>
          </Card>

          {/* Périodes en Cours */}
          <Card className="bg-purple-50 dark:bg-purple-950">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Périodes en Cours</p>
                <p className="text-2xl font-bold">{kpis.periodesEnCours}</p>
                <Button
                  label="Gérer"
                  size="small"
                  severity="secondary"
                  text
                  className="mt-2 p-0"
                  onClick={() => navigate('/paie/periodes')}
                />
              </div>
              <i className="pi pi-calendar text-3xl text-purple-500"></i>
            </div>
          </Card>
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Evolution Chart */}
        <Card title="Évolution des Salaires (12 mois)" className="shadow-sm">
          {evolutionData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={evolutionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="mois" stroke="#888888" fontSize={12} />
                <YAxis stroke="#888888" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="brut"
                  name="Salaire Brut"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ fill: '#3b82f6', r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="net"
                  name="Salaire Net"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ fill: '#10b981', r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px]">
              <p className="text-muted-foreground">Aucune donnée disponible</p>
            </div>
          )}
        </Card>

        {/* Service Distribution */}
        <Card title="Répartition par Service" className="shadow-sm">
          {serviceData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={serviceData}
                  dataKey="montant"
                  nameKey="service"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={(entry) => entry.service}
                >
                  {serviceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{
                    backgroundColor: 'var(--surface-card)',
                    border: '1px solid var(--surface-border)',
                    borderRadius: '6px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px]">
              <p className="text-muted-foreground">Aucune donnée disponible</p>
            </div>
          )}
        </Card>
      </div>

      {/* Top 10 Salaries and Critical Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top 10 Salaries */}
        <Card title="Top 10 Salaires" className="shadow-sm">
          <div className="space-y-2">
            {dashboardData?.periode_courante ? (
              <div className="text-center py-4">
                <Button
                  label="Voir le classement complet"
                  icon="pi pi-list"
                  severity="secondary"
                  outlined
                  onClick={() => navigate('/paie/statistiques')}
                />
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">Aucune donnée disponible</p>
            )}
          </div>
        </Card>

        {/* Critical Alerts */}
        <Card title="Alertes Critiques" className="shadow-sm">
          <div className="space-y-2">
            {kpis && kpis.alertesCritiques > 0 ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-950 rounded-lg">
                  <div className="flex items-center gap-3">
                    <i className="pi pi-exclamation-triangle text-red-500 text-xl"></i>
                    <div>
                      <p className="font-semibold">Alertes nécessitant une attention</p>
                      <p className="text-sm text-muted-foreground">
                        {kpis.alertesCritiques} alerte{kpis.alertesCritiques > 1 ? 's' : ''} critique{kpis.alertesCritiques > 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  <Button
                    label="Voir"
                    icon="pi pi-arrow-right"
                    severity="danger"
                    text
                    onClick={() => navigate('/paie/alertes')}
                  />
                </div>
              </div>
            ) : (
              <div className="text-center py-4">
                <i className="pi pi-check-circle text-4xl text-green-500 mb-2"></i>
                <p className="text-muted-foreground">Aucune alerte critique</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card title="Actions Rapides" className="shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <Button
            label="Nouvelle Période"
            icon="pi pi-plus"
            severity="success"
            onClick={() => navigate('/paie/periodes')}
            className="w-full"
          />
          <Button
            label="Voir les Entrées"
            icon="pi pi-list"
            severity="info"
            onClick={() => navigate('/paie/entrees')}
            className="w-full"
          />
          <Button
            label="Gérer les Retenues"
            icon="pi pi-money-bill"
            severity="warning"
            onClick={() => navigate('/paie/retenues')}
            className="w-full"
          />
          <Button
            label="Exporter"
            icon="pi pi-download"
            severity="secondary"
            onClick={() => navigate('/paie/exports')}
            className="w-full"
          />
        </div>
      </Card>
    </div>
  );
};

export default DashboardPage;
