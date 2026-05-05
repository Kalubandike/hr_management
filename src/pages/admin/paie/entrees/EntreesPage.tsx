import React, { useState, useMemo } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { Card } from 'primereact/card';
import { useNavigate } from 'react-router';
import { IconField } from 'primereact/iconfield';
import { InputIcon } from 'primereact/inputicon';
import { useDispatch } from 'react-redux';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import TablePagination from '@/components/TablePagination';
import AccessDenied from '@/common/AccessDenied';
import { useEntrees, usePeriodes } from '@/hooks/usePaieApp';
import { useEmployes, useServices } from '@/hooks/useUserApp';
import { useRBAC } from '@/hooks/useRBAC';
import { Can } from '@/components/rbac/Can';
import { EntreePaie } from '@/types/paie_app';
import { formatDate, formatCurrency } from '@/utils/formatters';
import { setToastAction } from '@/store/actions/appActions';
import { entreeService } from '@/services/paieAppService';

const EntreesPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { hasPermission } = useRBAC();

  // Check permissions
  const canView = hasPermission('entree', 'view');
  const canUpdate = hasPermission('entree', 'update');

  // Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [periodeFilter, setPeriodeFilter] = useState<number | null>(null);
  const [employeFilter, setEmployeFilter] = useState<number | null>(null);
  const [serviceFilter, setServiceFilter] = useState<number | null>(null);
  const [valideFilter, setValideFilter] = useState<boolean | null>(null);

  // Pagination state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // Build filters for API
  const apiFilters = useMemo(() => {
    const params: any = {
      page,
      limit,
    };

    if (searchTerm) params.search = searchTerm;
    if (periodeFilter) params.periode_paie_id = periodeFilter;
    if (employeFilter) params.employe_id = employeFilter;
    if (serviceFilter) params.service_id = serviceFilter;
    if (valideFilter !== null) params.est_valide = valideFilter;

    return params;
  }, [searchTerm, periodeFilter, employeFilter, serviceFilter, valideFilter, page, limit]);

  // Data hooks
  const { entrees, totalCount, isLoading } = useEntrees(apiFilters);
  const { periodes } = usePeriodes();
  const { employes } = useEmployes({ no_pagination: true });
  const { services } = useServices();

  // Access denied if no view permission
  if (!canView) {
    return (
      <AccessDenied description="Vous n'avez pas la permission de voir les entrées de paie" />
    );
  }

  // Options for dropdowns
  const periodeOptions = [
    { label: 'Toutes les périodes', value: null },
    ...periodes.map(p => ({
      label: `${p.mois}/${p.annee}`,
      value: p.id
    })),
  ];

  const employeOptions = [
    { label: 'Tous les employés', value: null },
    ...employes.map(emp => ({
      label: `${emp.nom} ${emp.prenom}`,
      value: emp.id
    })),
  ];

  const valideOptions = [
    { label: 'Tous', value: null },
    { label: 'Validé', value: true },
    { label: 'Non validé', value: false },
  ];

  // Get unique services from employees
  const serviceOptions = [
      { label: 'Tous les services', value: null },
      ...services.map(p => ({ label: p?.titre || '', value: p?.id || 0 })),
  ];

  // Handle recalculate
  const handleRecalculate = async (entreeId: number) => {
    confirmDialog({
      message: 'Voulez-vous recalculer cette entrée de paie ?',
      header: 'Confirmation',
      icon: 'pi pi-refresh',
      acceptLabel: 'Recalculer',
      rejectLabel: 'Annuler',
      accept: async () => {
        try {
          await entreeService.recalculateEntree(entreeId);
          dispatch(setToastAction({
            severity: 'success',
            summary: 'Succès',
            detail: 'Entrée recalculée avec succès',
            life: 3000
          }));
          // Refresh data
          window.location.reload();
        } catch (error: any) {
          dispatch(setToastAction({
            severity: 'error',
            summary: 'Erreur',
            detail: error.message || 'Erreur lors du recalcul',
            life: 3000
          }));
        }
      },
    });
  };

  // Table columns
  const columns: any[] = [
    {
      field: 'employe',
      header: 'Employé',
      sortable: false,
      body: (rowData: EntreePaie) => {
        if (rowData.employe) {
          return (
            <div>
              <div className="font-medium">{rowData.employe.nom} {rowData.employe.prenom}</div>
              <small className="text-muted-foreground">{rowData.employe.matricule || '-'}</small>
            </div>
          );
        }
        return '-';
      },
    },
    {
      field: 'service',
      header: 'Service',
      sortable: false,
      body: (rowData: EntreePaie) => {
        return rowData.employe?.service?.nom || '-';
      },
    },
    {
      field: 'salaire_brut',
      header: 'Salaire brut',
      sortable: false,
      body: (rowData: EntreePaie) => (
        <span className="font-semibold">{formatCurrency(rowData.salaire_brut)}</span>
      ),
    },
    {
      field: 'salaire_net',
      header: 'Salaire net',
      sortable: false,
      body: (rowData: EntreePaie) => (
        <span className="font-semibold text-green-600">{formatCurrency(rowData.salaire_net)}</span>
      ),
    },
    {
      field: 'est_valide',
      header: 'Statut validation',
      sortable: false,
      body: (rowData: EntreePaie) => (
        <Tag
          value={rowData.est_valide ? 'Validé' : 'Non validé'}
          severity={rowData.est_valide ? 'success' : 'warning'}
        />
      ),
    },
    {
      header: 'Actions',
      body: (rowData: EntreePaie) => (
        <div className="flex gap-2">
          <Button
            icon="pi pi-eye"
            size="small"
            severity="info"
            tooltip="Voir détails"
            onClick={() => navigate(`${rowData.id}`)}
          />
          <Can resource="entree" action="update">
            <Button
              icon="pi pi-pencil"
              size="small"
              severity="warning"
              tooltip="Modifier"
              onClick={() => navigate(`${rowData.id}/edit`)}
            />
          </Can>
          <Can resource="entree" action="update">
            <Button
              icon="pi pi-refresh"
              size="small"
              severity="secondary"
              tooltip="Recalculer"
              onClick={() => handleRecalculate(rowData.id)}
            />
          </Can>
        </div>
      ),
    },
  ];

  const clearFilters = () => {
    setSearchTerm('');
    setPeriodeFilter(null);
    setEmployeFilter(null);
    setServiceFilter(null);
    setValideFilter(null);
    setPage(1);
  };

  // Calculate totals
  const totals = useMemo(() => {
    return {
      totalBrut: entrees.reduce((sum, e) => sum + e.salaire_brut, 0),
      totalNet: entrees.reduce((sum, e) => sum + e.salaire_net, 0),
      totalINSS: entrees.reduce((sum, e) => sum + e.inss_employe, 0),
      totalIRE: entrees.reduce((sum, e) => sum + e.ire, 0),
    };
  }, [entrees]);

  // Handle pagination
  const handlePageChange = (event: any) => {
    setPage(event.page + 1);
    setLimit(event.rows);
  };

  return (
    <div className="p-4 space-y-4">
      <ConfirmDialog />
      
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Entrées de paie</h1>
          <p className="text-muted-foreground mt-1">
            Gérer et consulter les entrées de paie des employés
          </p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm font-medium">Total entrées</p>
              <p className="text-2xl font-bold text-foreground">
                {isLoading ? '...' : totalCount}
              </p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-blue-500 flex items-center justify-center">
              <i className="pi pi-users text-white text-xl" />
            </div>
          </div>
        </Card>

        <Card className="shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm font-medium">Total brut</p>
              <p className="text-2xl font-bold text-foreground">
                {isLoading ? '...' : formatCurrency(totals.totalBrut)}
              </p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-green-500 flex items-center justify-center">
              <i className="pi pi-money-bill text-white text-xl" />
            </div>
          </div>
        </Card>

        <Card className="shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm font-medium">Total net</p>
              <p className="text-2xl font-bold text-green-600">
                {isLoading ? '...' : formatCurrency(totals.totalNet)}
              </p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-purple-500 flex items-center justify-center">
              <i className="pi pi-wallet text-white text-xl" />
            </div>
          </div>
        </Card>

        <Card className="shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm font-medium">Validées</p>
              <p className="text-2xl font-bold text-foreground">
                {isLoading ? '...' : entrees.filter(e => e.est_valide).length}
              </p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-orange-500 flex items-center justify-center">
              <i className="pi pi-check-circle text-white text-xl" />
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <div className="bg-background rounded-lg shadow-xs p-4 border border-border">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col md:flex-row gap-4 flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <IconField iconPosition="left" className="w-full">
                <InputIcon className="pi pi-search" />
                <InputText
                  placeholder="Rechercher..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </IconField>
            </div>

            <div className="flex-1 min-w-[200px]">
              <Dropdown
                value={periodeFilter}
                options={periodeOptions}
                onChange={(e) => setPeriodeFilter(e.value)}
                placeholder="Période"
                className="w-full"
              />
            </div>

            <div className="flex-1 min-w-[200px]">
              <Dropdown
                value={employeFilter}
                options={employeOptions}
                onChange={(e) => setEmployeFilter(e.value)}
                placeholder="Employé"
                className="w-full"
                filter
                filterBy="label"
              />
            </div>

            <div className="flex-1 min-w-[200px]">
              <Dropdown
                value={serviceFilter}
                options={serviceOptions}
                onChange={(e) => setServiceFilter(e.value)}
                placeholder="Service"
                className="w-full"
              />
            </div>

            <div className="flex-1 min-w-[200px]">
              <Dropdown
                value={valideFilter}
                options={valideOptions}
                onChange={(e) => setValideFilter(e.value)}
                placeholder="Statut validation"
                className="w-full"
              />
            </div>

            <div className="flex items-end gap-2">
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

      {/* Table */}
      <div className="bg-background rounded-lg shadow-xs p-1 border border-border">
        <TablePagination
          value={entrees}
          columns={columns}
          loading={isLoading}
          rows={limit}
          first={(page - 1) * limit}
          totalRecords={totalCount}
          onPageChange={handlePageChange}
        />
      </div>

      {/* Totals */}
      {entrees.length > 0 && (
        <Card className="bg-muted">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Total salaire brut</p>
              <p className="text-xl font-bold">{formatCurrency(totals.totalBrut)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total salaire net</p>
              <p className="text-xl font-bold text-green-600">{formatCurrency(totals.totalNet)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total INSS employé</p>
              <p className="text-xl font-bold">{formatCurrency(totals.totalINSS)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total IRE</p>
              <p className="text-xl font-bold">{formatCurrency(totals.totalIRE)}</p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default EntreesPage;
