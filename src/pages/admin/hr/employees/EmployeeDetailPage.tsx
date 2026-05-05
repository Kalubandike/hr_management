import React, { useMemo, useState } from 'react';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { TabView, TabPanel } from 'primereact/tabview';
import { Tag } from 'primereact/tag';
import { Avatar } from 'primereact/avatar';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { ProgressBar } from 'primereact/progressbar';
import { useParams, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useEmploye, useContrats, useDocumentsAdvanced, useAuditLogs } from '@/hooks/useUserApp';
import { useRBAC } from '@/hooks/useRBAC';
import { useSoldesConges, useDemandesConges } from '@/hooks/useCongeApp';
import { useEntrees } from '@/hooks/usePaieApp';
import { SEXE_OPTIONS, STATUT_MATRIMONIAL_OPTIONS, STATUT_EMPLOI_OPTIONS } from '@/types/user_app';
import {
  formatDate,
  formatPhoneNumber,
  formatAddress,
  formatAge,
  formatEmploymentDuration,
  getStatusSeverity,
  formatCurrency,
} from '@/utils/formatters';
import AccessDenied from '@/common/AccessDenied';
import EmptyState from '@/common/EmptyState';
import TableSkeleton from '@/common/TableSkeleton';

const EmployeeDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [activeIndex, setActiveIndex] = useState(0);

  const employeId = Number(id);
  const { hasPermission } = useRBAC();
  const canView = hasPermission('employee', 'read');

  // Data hooks
  const { data: employee, isLoading } = useEmploye(employeId);
  const { contrats, isLoading: isLoadingContracts } = useContrats({ employeId });
  const { documents, isLoading: isLoadingDocuments } = useDocumentsAdvanced({ employeId });
  const { auditLogs, isLoading: isLoadingAudit } = useAuditLogs();
  const { soldes, isLoading: isLoadingSoldes } = useSoldesConges({
    employe_id: employeId,
    expand: 'type_conge',
  });
  const { demandes, isLoading: isLoadingDemandes } = useDemandesConges({
    employe_id: employeId,
    expand: 'type_conge',
    ordering: '-date_debut',
  });
  const { entrees, isLoading: isLoadingEntrees } = useEntrees({ employe_id: employeId });

  const currentYearSoldes = useMemo(
    () => soldes.filter((s) => s.annee === new Date().getFullYear()),
    [soldes]
  );

  if (!canView) {
    return <AccessDenied />;
  }

  if (isLoading) {
    return (
      <div className="p-4">
        <TableSkeleton rows={6} columns={4} />
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="p-4">
        <EmptyState
          icon="pi pi-user"
          title={t('employees.employee_not_found', 'Employé non trouvé')}
          description={t(
            'employees.employee_not_found_description',
            "L'employé demandé n'existe pas ou n'est plus accessible."
          )}
        >
          <Button
            label={t('actions.back', 'Retour')}
            icon="pi pi-arrow-left"
            severity="secondary"
            onClick={() => navigate('/hr/employees')}
          />
        </EmptyState>
      </div>
    );
  }

  const getInitials = (nom: string, prenom: string) => {
    return `${nom.charAt(0)}${prenom.charAt(0)}`.toUpperCase();
  };

  const getStatusLabel = (status: string) => {
    return STATUT_EMPLOI_OPTIONS.find(opt => opt.value === status)?.label || status;
  };

  // Filter audit logs for this employee
  const employeeAuditLogs = auditLogs.filter(log => 
    log.type_ressource === 'employe' && log.id_ressource === id
  );

  // Contract columns
  const contractColumns = [
    {
      field: 'type_contrat',
      header: t('contract.columns.contract_type'),
      body: (rowData: any) => t(`contracts.types.${rowData.type_contrat?.toLowerCase()}`),
    },
    {
      field: 'date_debut',
      header: t('contract.columns.start_date'),
      body: (rowData: any) => formatDate(rowData.date_debut),
    },
    {
      field: 'date_fin',
      header: t('contract.columns.end_date'),
      body: (rowData: any) => rowData.date_fin ? formatDate(rowData.date_fin) : t('contract.status.indefinite'),
    },
    {
      field: 'salaire_base',
      header: t('contract.columns.base_salary'),
      body: (rowData: any) => formatCurrency(rowData.salaire_base, rowData.devise),
    },
    {
      field: 'statut',
      header: t('contract.columns.status'),
      body: (rowData: any) => (
        <Tag
          value={rowData.statut}
          severity={getStatusSeverity(rowData.statut)}
        />
      ),
    },
  ];

  // Document columns
  const documentColumns = [
    {
      field: 'titre',
      header: t('documents.columns.title'),
    },
    {
      field: 'document_type',
      header: t('documents.columns.type'),
      body: (rowData: any) => t(`documents.types.${rowData.document_type?.toLowerCase()}`),
    },
    {
      field: 'created_at',
      header: t('documents.columns.upload_date'),
      body: (rowData: any) => formatDate(rowData.created_at),
    },
    {
      field: 'expiry_date',
      header: t('documents.columns.expiry_date'),
      body: (rowData: any) => rowData.expiry_date ? formatDate(rowData.expiry_date) : '-',
    },
    {
      header: t('documents.columns.actions'),
      body: (rowData: any) => (
        <div className="flex gap-2">
          <Button
            icon="pi pi-eye"
            size="small"
            severity="info"
            tooltip={t('actions.preview')}
            onClick={() => {/* Handle preview */}}
          />
          <Button
            icon="pi pi-download"
            size="small"
            severity="secondary"
            tooltip={t('actions.download')}
            onClick={() => {/* Handle download */}}
          />
        </div>
      ),
    },
  ];

  // Audit log columns
  const auditColumns = [
    {
      field: 'timestamp',
      header: t('audit.columns.date_time'),
      body: (rowData: any) => formatDate(rowData.timestamp),
    },
    {
      field: 'action',
      header: t('audit.columns.action'),
      body: (rowData: any) => t(`audit.actions.${rowData.action?.toLowerCase()}`),
    },
    {
      field: 'user_id',
      header: t('audit.columns.user'),
      body: (rowData: any) => rowData.user_id || t('audit.system'),
    },
  ];

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-4">
          <Avatar
            label={getInitials(employee.nom, employee.prenom)}
            size="xlarge"
            shape="circle"
            className="bg-primary text-primary-contrast"
          />
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {`${employee.nom} ${employee.postnom || ''} ${employee.prenom}`.trim()}
            </h1>
            <p className="text-muted-foreground">
              {employee.matricule || `EMP-${employee.id}`} • {employee.poste?.service?.titre || t('employees.no_position')}
            </p>
            <div className="flex items-center gap-2 mt-2">
              <Tag
                value={getStatusLabel(employee.statut_emploi)}
                severity={getStatusSeverity(employee.statut_emploi)}
              />
              {employee.poste?.group && (
                <Tag
                  value={employee.poste.group.name}
                  severity="info"
                />
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            label={t('actions.edit')}
            icon="pi pi-pencil"
            severity="warning"
            onClick={() => navigate(`/hr/employees/${id}/edit`)}
          />
          <Button
            label={t('actions.back')}
            icon="pi pi-arrow-left"
            severity="secondary"
            onClick={() => navigate('/hr/employees')}
          />
        </div>
      </div>

      {/* Tab View */}
      <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)} scrollable>
        
        {/* Employee Information Tab */}
        <TabPanel header={t('employee.tabs.information')}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-2">
            
            {/* Personal Information */}
            <Card title={t('employee.personal_info')}>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="font-medium text-sm text-muted-foreground">
                      {t('employee.fields.birth_date')}
                    </label>
                    <p className="text-foreground">
                      {formatDate(employee.date_naissance)} ({formatAge(employee.date_naissance)})
                    </p>
                  </div>
                  <div>
                    <label className="font-medium text-sm text-muted-foreground">
                      {t('employee.fields.gender')}
                    </label>
                    <p className="text-foreground">
                      {SEXE_OPTIONS.find(opt => opt.value === employee.sexe)?.label}
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="font-medium text-sm text-muted-foreground">
                      {t('employee.fields.marital_status')}
                    </label>
                    <p className="text-foreground">
                      {STATUT_MATRIMONIAL_OPTIONS.find(opt => opt.value === employee.statut_matrimonial)?.label}
                    </p>
                  </div>
                  <div>
                    <label className="font-medium text-sm text-muted-foreground">
                      {t('employee.fields.nationality')}
                    </label>
                    <p className="text-foreground">{employee.nationalite}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="font-medium text-sm text-muted-foreground">
                      {t('employee.fields.children_count')}
                    </label>
                    <p className="text-foreground">{employee.nombre_enfants}</p>
                  </div>
                  {employee.nom_conjoint && (
                    <div>
                      <label className="font-medium text-sm text-muted-foreground">
                        {t('employee.fields.spouse_name')}
                      </label>
                      <p className="text-foreground">{employee.nom_conjoint}</p>
                    </div>
                  )}
                </div>

                {employee.biographie && (
                  <div>
                    <label className="font-medium text-sm text-muted-foreground">
                      {t('employee.fields.biography')}
                    </label>
                    <p className="text-foreground">{employee.biographie}</p>
                  </div>
                )}
              </div>
            </Card>

            {/* Contact Information */}
            <Card title={t('employee.contact_info')}>
              <div className="space-y-3">
                <div>
                  <label className="font-medium text-sm text-muted-foreground">
                    {t('employee.fields.personal_email')}
                  </label>
                  <p className="text-foreground">{employee.email_personnel}</p>
                </div>
                
                {employee.email_professionnel && (
                  <div>
                    <label className="font-medium text-sm text-muted-foreground">
                      {t('employee.fields.professional_email')}
                    </label>
                    <p className="text-foreground">{employee.email_professionnel}</p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="font-medium text-sm text-muted-foreground">
                      {t('employee.fields.personal_phone')}
                    </label>
                    <p className="text-foreground">{formatPhoneNumber(employee.telephone_personnel)}</p>
                  </div>
                  {employee.telephone_professionnel && (
                    <div>
                      <label className="font-medium text-sm text-muted-foreground">
                        {t('employee.fields.professional_phone')}
                      </label>
                      <p className="text-foreground">{formatPhoneNumber(employee.telephone_professionnel)}</p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="font-medium text-sm text-muted-foreground">
                    {t('employee.fields.address')}
                  </label>
                  <p className="text-foreground">
                    {formatAddress(
                      employee.adresse_ligne1,
                      employee.adresse_ligne2,
                      employee.ville,
                      employee.province,
                      employee.code_postal,
                      employee.pays
                    )}
                  </p>
                </div>
              </div>
            </Card>

            {/* Professional Information */}
            <Card title={t('employee.professional_info')}>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="font-medium text-sm text-muted-foreground">
                      {t('employee.fields.hire_date')}
                    </label>
                    <p className="text-foreground">
                      {formatDate(employee.date_embauche)} ({formatEmploymentDuration(employee.date_embauche)})
                    </p>
                  </div>
                  <div>
                    <label className="font-medium text-sm text-muted-foreground">
                      {t('employee.fields.education_level')}
                    </label>
                    <p className="text-foreground">{employee.niveau_etude}</p>
                  </div>
                </div>

                {employee.responsable && (
                  <div>
                    <label className="font-medium text-sm text-muted-foreground">
                      {t('employee.fields.manager')}
                    </label>
                    <p className="text-foreground">
                      {employee.responsable.nom} {employee.responsable.prenom}
                    </p>
                  </div>
                )}
              </div>
            </Card>

            {/* Banking & Administrative Information */}
            <Card title={t('employee.banking_info')}>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="font-medium text-sm text-muted-foreground">
                      {t('employee.fields.bank')}
                    </label>
                    <p className="text-foreground">{employee.banque}</p>
                  </div>
                  <div>
                    <label className="font-medium text-sm text-muted-foreground">
                      {t('employee.fields.account_number')}
                    </label>
                    <p className="text-foreground">{employee.numero_compte}</p>
                  </div>
                </div>

                <div>
                  <label className="font-medium text-sm text-muted-foreground">
                    {t('employee.fields.inss_number')}
                  </label>
                  <p className="text-foreground">{employee.numero_inss}</p>
                </div>

                <div>
                  <label className="font-medium text-sm text-muted-foreground">
                    {t('employee.fields.emergency_contact')}
                  </label>
                  <p className="text-foreground">
                    {employee.nom_contact_urgence} ({employee.lien_contact_urgence})
                  </p>
                  <p className="text-muted-foreground text-sm">
                    {formatPhoneNumber(employee.telephone_contact_urgence)}
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </TabPanel>

        {/* Contracts Tab */}
        <TabPanel header={t('employee.tabs.contracts')}>
          <Card title={t('contract.title')} className='mt-2'>
            <DataTable
              value={contrats}
              loading={isLoadingContracts}
              emptyMessage={t('contract.no_contracts')}
              paginator
              rows={10}
              className="p-datatable-sm"
            >
              {contractColumns.map((col, index) => (
                <Column
                  key={index}
                  field={col.field}
                  header={col.header}
                  body={col.body}
                />
              ))}
            </DataTable>
          </Card>
        </TabPanel>

        {/* Documents Tab */}
        <TabPanel header={t('employee.tabs.documents')}>
          <Card title={t('documents.title')} className='mt-2'>
            <DataTable
              value={documents}
              loading={isLoadingDocuments}
              emptyMessage={t('documents.no_documents')}
              paginator
              rows={10}
              className="p-datatable-sm"
            >
              {documentColumns.map((col, index) => (
                <Column
                  key={index}
                  field={col.field}
                  header={col.header}
                  body={col.body}
                />
              ))}
            </DataTable>
          </Card>
        </TabPanel>

        {/* Leaves Tab */}
        <TabPanel header={t('employee.tabs.leaves', 'Congés')}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-2">
            <Card title={t('conges.balances.title', 'Soldes de congés (année en cours)')}>
              {isLoadingSoldes ? (
                <TableSkeleton rows={3} columns={2} showHeader={false} />
              ) : currentYearSoldes.length === 0 ? (
                <EmptyState
                  icon="pi pi-calendar"
                  title={t('conges.balances.no_balances', 'Aucun solde défini')}
                  description={t(
                    'conges.balances.no_balances_description',
                    "Aucun solde de congé n'a encore été enregistré pour cet employé cette année."
                  )}
                />
              ) : (
                <div className="space-y-4">
                  {currentYearSoldes.map((solde) => {
                    const acquis = solde.jours_acquis + solde.jours_reportes;
                    const utilises = solde.jours_utilises;
                    const pct = acquis > 0 ? Math.min(100, Math.round((utilises / acquis) * 100)) : 0;
                    return (
                      <div key={solde.id}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-foreground">
                            {solde.type_conge?.nom || `#${solde.type_conge_id}`}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            {utilises} / {acquis}{' '}
                            {t('conges.balances.days_short', 'j')}
                          </span>
                        </div>
                        <ProgressBar value={pct} showValue={false} style={{ height: '0.5rem' }} />
                        <p className="text-xs text-muted-foreground mt-1">
                          {t('conges.balances.available', 'Disponible')}:{' '}
                          <span className="font-medium text-foreground">
                            {solde.jours_disponibles ?? acquis - utilises}
                          </span>
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>

            <Card title={t('conges.requests.recent', 'Demandes récentes')}>
              <DataTable
                value={demandes.slice(0, 20)}
                loading={isLoadingDemandes}
                emptyMessage={t('conges.requests.no_requests', 'Aucune demande de congé')}
                className="p-datatable-sm"
              >
                <Column
                  field="type_conge"
                  header={t('conges.columns.type', 'Type')}
                  body={(row) => row.type_conge?.nom || '-'}
                />
                <Column
                  field="date_debut"
                  header={t('conges.columns.start_date', 'Début')}
                  body={(row) => formatDate(row.date_debut)}
                />
                <Column
                  field="date_fin"
                  header={t('conges.columns.end_date', 'Fin')}
                  body={(row) => formatDate(row.date_fin)}
                />
                <Column
                  field="nb_jours_ouvrables"
                  header={t('conges.columns.days', 'Jours')}
                />
                <Column
                  field="statut"
                  header={t('conges.columns.status', 'Statut')}
                  body={(row) => (
                    <Tag value={row.statut} severity={getStatusSeverity(row.statut)} />
                  )}
                />
              </DataTable>
            </Card>
          </div>
        </TabPanel>

        {/* Payroll Tab */}
        <TabPanel header={t('employee.tabs.payroll', 'Paie')}>
          <Card title={t('paie.entries.title', 'Bulletins de paie')} className="mt-2">
            <DataTable
              value={entrees}
              loading={isLoadingEntrees}
              emptyMessage={t('paie.entries.no_entries', 'Aucun bulletin de paie')}
              paginator
              rows={10}
              className="p-datatable-sm"
            >
              <Column
                field="periode_paie"
                header={t('paie.columns.period', 'Période')}
                body={(row) =>
                  row.periode_paie
                    ? `${String(row.periode_paie.mois).padStart(2, '0')}/${row.periode_paie.annee}`
                    : '-'
                }
              />
              <Column
                field="salaire_base"
                header={t('paie.columns.base_salary', 'Salaire base')}
                body={(row) => formatCurrency(row.salaire_base)}
              />
              <Column
                field="salaire_brut"
                header={t('paie.columns.gross_salary', 'Salaire brut')}
                body={(row) => formatCurrency(row.salaire_brut)}
              />
              <Column
                field="total_retenues"
                header={t('paie.columns.deductions', 'Retenues')}
                body={(row) => formatCurrency(row.total_retenues)}
              />
              <Column
                field="salaire_net"
                header={t('paie.columns.net_salary', 'Salaire net')}
                body={(row) => (
                  <span className="font-semibold text-foreground">
                    {formatCurrency(row.salaire_net)}
                  </span>
                )}
              />
              <Column
                field="est_valide"
                header={t('paie.columns.status', 'Statut')}
                body={(row) => (
                  <Tag
                    value={
                      row.est_valide
                        ? t('paie.status.validated', 'Validé')
                        : t('paie.status.draft', 'Brouillon')
                    }
                    severity={row.est_valide ? 'success' : 'warning'}
                  />
                )}
              />
            </DataTable>
          </Card>
        </TabPanel>

        {/* History Tab */}
        <TabPanel header={t('employee.tabs.history')}>
          <Card title={t('audit.title')} className='mt-2'>
            <DataTable
              value={employeeAuditLogs}
              loading={isLoadingAudit}
              emptyMessage={t('audit.no_logs')}
              paginator
              rows={10}
              className="p-datatable-sm"
            >
              {auditColumns.map((col, index) => (
                <Column
                  key={index}
                  field={col.field}
                  header={col.header}
                  body={col.body}
                />
              ))}
            </DataTable>
          </Card>
        </TabPanel>
      </TabView>
    </div>
  );
};

export default EmployeeDetailPage;