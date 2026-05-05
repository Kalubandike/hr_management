import React, { useState, useMemo } from 'react';
import { Card } from 'primereact/card';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { Button } from 'primereact/button';
import { Menu } from 'primereact/menu';
import { useCongeStatistics, useDemandesConges } from '@/hooks/useCongeApp';
import { useRBAC } from '@/hooks/useRBAC';
import { useServices } from '@/hooks/useUserApp';
import { useTypesConges } from '@/hooks/useCongeApp';
import AccessDenied from '@/common/AccessDenied';
import CongeStatsCard from '@/components/conges/CongeStatsCard';
import EmployeStatsCard from '@/components/conges/EmployeStatsCard';
import ServiceStatsCard from '@/components/conges/ServiceStatsCard';
import TrendChart from '@/components/conges/TrendChart';
import { exportDemandes } from '@/utils/congeExportUtils';
import { useDispatch } from 'react-redux';
import { setToastAction } from '@/store/actions/appActions';

const StatistiquesPage: React.FC = () => {
  const { hasPermission, hasAnyGroup } = useRBAC();
  const dispatch = useDispatch();
  const exportMenuRef = React.useRef<Menu>(null);
  
  // Check permissions
  const canView = hasPermission('conge', 'read');
  const isHR = hasAnyGroup(['RH', 'HR']);
  
  // Filters state
  const [dateDebut, setDateDebut] = useState<Date | null>(null);
  const [dateFin, setDateFin] = useState<Date | null>(null);
  const [serviceFilter, setServiceFilter] = useState<number | null>(null);
  const [typeCongeFilter, setTypeCongeFilter] = useState<number | null>(null);
  
  // Build filters for API
  const apiFilters = useMemo(() => {
    const params: any = {};
    
    if (dateDebut) params.date_debut = dateDebut.toISOString().split('T')[0];
    if (dateFin) params.date_fin = dateFin.toISOString().split('T')[0];
    if (serviceFilter) params.service_id = serviceFilter;
    
    return params;
  }, [dateDebut, dateFin, serviceFilter]);

  // Build filters for demandes export
  const demandesFilters = useMemo(() => {
    const params: any = {
      expand: 'employe,type_conge',
      no_pagination: true,
    };
    
    if (dateDebut) params.date_debut_min = dateDebut.toISOString().split('T')[0];
    if (dateFin) params.date_fin_max = dateFin.toISOString().split('T')[0];
    if (typeCongeFilter) params.type_conge_id = typeCongeFilter;
    
    return params;
  }, [dateDebut, dateFin, typeCongeFilter]);
  
  // Data hooks
  const { statistics, isLoading, refetch } = useCongeStatistics(apiFilters);
  const { demandes, isLoading: isLoadingDemandes } = useDemandesConges(demandesFilters);
  const { services } = useServices();
  const { typesConges } = useTypesConges({ no_pagination: true });

  // Export menu items
  const exportMenuItems = [
    {
      label: 'Exporter en PDF',
      icon: 'pi pi-file-pdf',
      command: () => handleExport('pdf'),
    },
    {
      label: 'Exporter en Excel',
      icon: 'pi pi-file-excel',
      command: () => handleExport('excel'),
    },
    {
      label: 'Exporter en CSV',
      icon: 'pi pi-file',
      command: () => handleExport('csv'),
    },
  ];

  // Handle export
  const handleExport = (format: 'pdf' | 'excel' | 'csv') => {
    if (!demandes || demandes.length === 0) {
      dispatch(setToastAction({
        severity: 'warning',
        summary: 'Attention',
        detail: 'Aucune donnée à exporter',
        life: 3000,
      }));
      return;
    }

    try {
      const filterLabels: Record<string, string> = {};
      if (dateDebut) filterLabels['Date début'] = dateDebut.toLocaleDateString('fr-FR');
      if (dateFin) filterLabels['Date fin'] = dateFin.toLocaleDateString('fr-FR');
      if (typeCongeFilter) {
        const type = typesConges.find(t => t.id === typeCongeFilter);
        if (type) filterLabels['Type de congé'] = type.nom;
      }

      exportDemandes(demandes, format, {
        includeStatistics: true,
        filters: filterLabels,
      });

      dispatch(setToastAction({
        severity: 'success',
        summary: 'Succès',
        detail: `Rapport exporté en ${format.toUpperCase()}`,
        life: 3000,
      }));
    } catch (error) {
      dispatch(setToastAction({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Erreur lors de l\'export du rapport',
        life: 3000,
      }));
    }
  };

  // Access denied if no view permission
  if (!canView) {
    return (
      <AccessDenied description="Vous n'avez pas la permission de voir les statistiques" />
    );
  }

  // Options for dropdowns
  const serviceOptions = [
    { label: 'Tous les services', value: null },
    ...services.map(service => ({ label: service.titre, value: service.id })),
  ];

  const typeCongeOptions = [
    { label: 'Tous les types', value: null },
    ...typesConges.map(type => ({ label: type.nom, value: type.id })),
  ];

  const clearFilters = () => {
    setDateDebut(null);
    setDateFin(null);
    setServiceFilter(null);
    setTypeCongeFilter(null);
  };

  // Prepare chart data for trends
  const trendData = useMemo(() => {
    if (!statistics?.demandes_par_mois) return [];
    
    return statistics.demandes_par_mois.map(item => ({
      mois: item.mois,
      demandes: item.count,
      jours: item.jours_total,
    }));
  }, [statistics]);

  // Prepare chart data for types
  const typeData = useMemo(() => {
    if (!statistics?.demandes_par_type) return [];
    
    return statistics.demandes_par_type.map(item => ({
      type: item.type_conge_nom,
      demandes: item.count,
      jours: item.jours_total,
    }));
  }, [statistics]);

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Statistiques et Rapports</h1>
          <p className="text-muted-foreground mt-1">
            Visualiser les statistiques et tendances des congés
          </p>
        </div>
        <div>
          <Menu model={exportMenuItems} popup ref={exportMenuRef} />
          <Button
            label="Exporter"
            icon="pi pi-download"
            severity="secondary"
            outlined
            disabled={!demandes || demandes.length === 0 || isLoadingDemandes}
            onClick={(e) => exportMenuRef.current?.toggle(e)}
            loading={isLoadingDemandes}
          />
        </div>
      </div>

      {/* Filters */}
      <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col md:flex-row gap-4 flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <label htmlFor="date-debut" className="block text-sm font-medium mb-2">
                Date début
              </label>
              <Calendar
                id="date-debut"
                value={dateDebut}
                onChange={(e) => setDateDebut(e.value as Date)}
                placeholder="Sélectionner date début"
                dateFormat="dd/mm/yy"
                showIcon
                className="w-full"
              />
            </div>
            
            <div className="flex-1 min-w-[200px]">
              <label htmlFor="date-fin" className="block text-sm font-medium mb-2">
                Date fin
              </label>
              <Calendar
                id="date-fin"
                value={dateFin}
                onChange={(e) => setDateFin(e.value as Date)}
                placeholder="Sélectionner date fin"
                dateFormat="dd/mm/yy"
                showIcon
                className="w-full"
              />
            </div>
            
            {isHR && (
              <div className="flex-1 min-w-[200px]">
                <label htmlFor="service" className="block text-sm font-medium mb-2">
                  Service
                </label>
                <Dropdown
                  id="service"
                  value={serviceFilter}
                  options={serviceOptions}
                  onChange={(e) => setServiceFilter(e.value)}
                  placeholder="Tous les services"
                  className="w-full"
                />
              </div>
            )}
            
            <div className="flex-1 min-w-[200px]">
              <label htmlFor="type-conge" className="block text-sm font-medium mb-2">
                Type de congé
              </label>
              <Dropdown
                id="type-conge"
                value={typeCongeFilter}
                options={typeCongeOptions}
                onChange={(e) => setTypeCongeFilter(e.value)}
                placeholder="Tous les types"
                className="w-full"
              />
            </div>
            
            <div className="flex items-end gap-2">
              <Button
                type="button"
                label="Appliquer"
                icon="pi pi-filter"
                onClick={() => refetch()}
                loading={isLoading}
              />
              <Button
                outlined
                type="button"
                label="Effacer"
                icon="pi pi-times"
                severity="secondary"
                onClick={clearFilters}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Loading indicator */}
      {isLoading && (
        <div className="text-center text-muted-foreground py-8">
          <i className="pi pi-spin pi-spinner mr-2 text-2xl" />
          <p className="mt-2">Chargement des statistiques...</p>
        </div>
      )}

      {/* Statistics Content */}
      {!isLoading && statistics && (
        <>
          {/* Global Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <CongeStatsCard
              title="Total demandes"
              value={statistics.total_demandes}
              icon="pi pi-calendar"
              color="bg-blue-500"
              loading={isLoading}
            />
            <CongeStatsCard
              title="Approuvées"
              value={statistics.demandes_approuvees}
              icon="pi pi-check-circle"
              color="bg-green-500"
              loading={isLoading}
              subtitle={`${statistics.taux_approbation.toFixed(1)}% taux d'approbation`}
            />
            <CongeStatsCard
              title="En attente"
              value={statistics.demandes_en_attente}
              icon="pi pi-clock"
              color="bg-orange-500"
              loading={isLoading}
            />
            <CongeStatsCard
              title="Jours pris"
              value={statistics.jours_total_pris}
              icon="pi pi-calendar-times"
              color="bg-purple-500"
              loading={isLoading}
              subtitle="jours au total"
            />
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Monthly Trends Chart */}
            <Card className="shadow-sm">
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-foreground">Tendances mensuelles</h3>
                <p className="text-sm text-muted-foreground">Évolution des demandes par mois</p>
              </div>
              <TrendChart
                data={trendData}
                xKey="mois"
                yKey="demandes"
                yKey2="jours"
                label1="Demandes"
                label2="Jours"
                type="line"
              />
            </Card>

            {/* Type Distribution Chart */}
            <Card className="shadow-sm">
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-foreground">Répartition par type</h3>
                <p className="text-sm text-muted-foreground">Distribution des demandes par type de congé</p>
              </div>
              <TrendChart
                data={typeData}
                xKey="type"
                yKey="demandes"
                yKey2="jours"
                label1="Demandes"
                label2="Jours"
                type="bar"
              />
            </Card>
          </div>

          {/* Detailed Statistics by Type */}
          {statistics.demandes_par_type && statistics.demandes_par_type.length > 0 && (
            <Card className="shadow-sm">
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-foreground">Détails par type de congé</h3>
                <p className="text-sm text-muted-foreground">Statistiques détaillées pour chaque type</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {statistics.demandes_par_type.map((typeStats) => (
                  <div
                    key={typeStats.type_conge_id}
                    className="p-4 border border-border rounded-lg hover:shadow-md transition-shadow"
                  >
                    <h4 className="font-semibold text-foreground mb-2">{typeStats.type_conge_nom}</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Demandes:</span>
                        <span className="font-medium">{typeStats.count}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Jours total:</span>
                        <span className="font-medium">{typeStats.jours_total}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Moyenne:</span>
                        <span className="font-medium">
                          {typeStats.count > 0 ? (typeStats.jours_total / typeStats.count).toFixed(1) : 0} jours
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </>
      )}

      {/* Empty State */}
      {!isLoading && !statistics && (
        <Card className="p-8 text-center">
          <i className="pi pi-chart-bar text-6xl text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold mb-2">Aucune statistique disponible</h3>
          <p className="text-muted-foreground">
            Ajustez les filtres pour voir les statistiques
          </p>
        </Card>
      )}
    </div>
  );
};

export default StatistiquesPage;
