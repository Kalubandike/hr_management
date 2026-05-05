import React, { useMemo } from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';
import { useEmployes, useContrats, useDocuments, useAuditLogs } from '@/hooks/useUserApp';
import { useRBAC } from '@/hooks/useRBAC';
import { formatDate } from '@/utils/formatters';
import AccessDenied from '@/common/AccessDenied';
import EmptyState from '@/common/EmptyState';
import TableSkeleton from '@/common/TableSkeleton';

const EMPLOYEE_STATUS_COLORS = ['#10b981', '#f59e0b', '#ef4444', '#6b7280'];
const CONTRACT_TYPE_COLORS = ['#3b82f6', '#8b5cf6', '#06b6d4', '#f97316'];

type PieDatum = { name: string; value: number };

interface PieTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; payload: PieDatum }>;
}

const PieTooltip: React.FC<PieTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const entry = payload[0];
  return (
    <div className="bg-background border border-border rounded-lg shadow-lg p-2">
      <p className="text-sm font-medium text-foreground">{entry.name}</p>
      <p className="text-xs text-muted-foreground">
        <span className="font-semibold text-foreground">{entry.value}</span>
      </p>
    </div>
  );
};

const HRDashboard: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { hasPermission } = useRBAC();
  const canView = hasPermission('employee', 'read');

  // Data hooks
  const { employes, isLoading: isLoadingEmployes } = useEmployes();
  const { contrats, isLoading: isLoadingContrats } = useContrats();
  const { documents, isLoading: isLoadingDocuments } = useDocuments();
  const { auditLogs, isLoading: isLoadingAudit } = useAuditLogs();

  const isLoading =
    isLoadingEmployes || isLoadingContrats || isLoadingDocuments || isLoadingAudit;

  const stats = useMemo(
    () => ({
      totalEmployees: employes.length,
      activeEmployees: employes.filter((emp) => emp.statut_emploi === 'ACTIVE').length,
      inactiveEmployees: employes.filter((emp) => emp.statut_emploi === 'INACTIVE').length,
      terminatedEmployees: employes.filter((emp) => emp.statut_emploi === 'TERMINATED').length,
      suspendedEmployees: employes.filter((emp) => emp.statut_emploi === 'SUSPENDED').length,
      totalContracts: contrats.length,
      activeContracts: contrats.filter((contract) => contract.statut === 'en_cours').length,
      totalDocuments: documents.length,
      expiredDocuments: documents.filter(
        (doc) => doc.expiry_date && new Date(doc.expiry_date) < new Date()
      ).length,
      recentLogins: auditLogs.filter(
        (log) =>
          log.action === 'LOGIN' &&
          new Date(log.timestamp) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      ).length,
    }),
    [employes, contrats, documents, auditLogs]
  );

  const employeeStatusData: PieDatum[] = useMemo(
    () => [
      { name: t('dashboard.charts.active', 'Actifs'), value: stats.activeEmployees },
      { name: t('dashboard.charts.inactive', 'Inactifs'), value: stats.inactiveEmployees },
      { name: t('dashboard.charts.terminated', 'Résiliés'), value: stats.terminatedEmployees },
      { name: t('dashboard.charts.suspended', 'Suspendus'), value: stats.suspendedEmployees },
    ],
    [stats, t]
  );

  const contractTypeData: PieDatum[] = useMemo(
    () => [
      {
        name: t('dashboard.charts.permanent', 'Permanent'),
        value: contrats.filter((c) => c.type_contrat === 'PERMANENT').length,
      },
      {
        name: t('dashboard.charts.temporary', 'Temporaire'),
        value: contrats.filter((c) => c.type_contrat === 'TEMPORARY').length,
      },
      {
        name: t('dashboard.charts.internship', 'Stage'),
        value: contrats.filter((c) => c.type_contrat === 'INTERNSHIP').length,
      },
      {
        name: t('dashboard.charts.consultant', 'Consultant'),
        value: contrats.filter((c) => c.type_contrat === 'CONSULTANT').length,
      },
    ],
    [contrats, t]
  );

  const recentActivities = useMemo(
    () =>
      [...auditLogs]
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 10),
    [auditLogs]
  );

  const upcomingExpirations = useMemo(
    () =>
      documents
        .filter((doc) => {
          if (!doc.expiry_date) return false;
          const expiryDate = new Date(doc.expiry_date);
          const thirtyDaysFromNow = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
          return expiryDate <= thirtyDaysFromNow && expiryDate >= new Date();
        })
        .sort(
          (a, b) =>
            new Date(a.expiry_date!).getTime() - new Date(b.expiry_date!).getTime()
        )
        .slice(0, 5),
    [documents]
  );

  if (!canView) {
    return <AccessDenied />;
  }

  if (isLoading) {
    return (
      <div className="p-4 space-y-4">
        <TableSkeleton rows={4} columns={4} />
      </div>
    );
  }

  const hasEmployeeStatusData = employeeStatusData.some((d) => d.value > 0);
  const hasContractTypeData = contractTypeData.some((d) => d.value > 0);

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">
          {t('dashboard.title', 'Tableau de Bord RH')}
        </h1>
        <p className="text-muted-foreground mt-1">
          {t(
            'dashboard.description',
            "Vue d'ensemble des ressources humaines de votre organisation"
          )}
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                {t('dashboard.cards.total_employees', 'Total Employés')}
              </p>
              <p className="text-3xl font-bold text-foreground">{stats.totalEmployees}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.activeEmployees} {t('dashboard.cards.active_short', 'actifs')}
              </p>
            </div>
            <div className="p-3 rounded-full bg-primary/10 text-primary">
              <i className="pi pi-users text-2xl" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                {t('dashboard.cards.active_contracts', 'Contrats Actifs')}
              </p>
              <p className="text-3xl font-bold text-foreground">{stats.activeContracts}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {t('dashboard.cards.on', 'sur')} {stats.totalContracts}{' '}
                {t('dashboard.cards.total', 'total')}
              </p>
            </div>
            <div className="p-3 rounded-full bg-primary/10 text-primary">
              <i className="pi pi-file-edit text-2xl" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                {t('dashboard.cards.documents', 'Documents')}
              </p>
              <p className="text-3xl font-bold text-foreground">{stats.totalDocuments}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {stats.expiredDocuments} {t('dashboard.cards.expired', 'expirés')}
              </p>
            </div>
            <div className="p-3 rounded-full bg-accent text-accent-foreground">
              <i className="pi pi-folder text-2xl" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                {t('dashboard.cards.connections_7d', 'Connexions (7j)')}
              </p>
              <p className="text-3xl font-bold text-foreground">{stats.recentLogins}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {t('dashboard.cards.last_week', 'dernière semaine')}
              </p>
            </div>
            <div className="p-3 rounded-full bg-secondary text-secondary-foreground">
              <i className="pi pi-sign-in text-2xl" />
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        {/* Employee Status Chart */}
        <Card title={t('dashboard.charts.employee_distribution', 'Répartition des Employés')}>
          <div style={{ height: 300 }}>
            {hasEmployeeStatusData ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={employeeStatusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                  >
                    {employeeStatusData.map((_, index) => (
                      <Cell
                        key={`emp-cell-${index}`}
                        fill={EMPLOYEE_STATUS_COLORS[index % EMPLOYEE_STATUS_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<PieTooltip />} />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    iconType="circle"
                    wrapperStyle={{ fontSize: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState
                icon="pi pi-chart-pie"
                title={t('dashboard.charts.no_data', 'Aucune donnée à afficher')}
              />
            )}
          </div>
        </Card>

        {/* Contract Type Chart */}
        <Card title={t('dashboard.charts.types_contracts', 'Types de Contrats')}>
          <div style={{ height: 300 }}>
            {hasContractTypeData ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={contractTypeData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                  >
                    {contractTypeData.map((_, index) => (
                      <Cell
                        key={`ctr-cell-${index}`}
                        fill={CONTRACT_TYPE_COLORS[index % CONTRACT_TYPE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<PieTooltip />} />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    iconType="circle"
                    wrapperStyle={{ fontSize: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState
                icon="pi pi-chart-pie"
                title={t('dashboard.charts.no_data', 'Aucune donnée à afficher')}
              />
            )}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Activities */}
        <Card title={t('dashboard.recent_activities.title', 'Activités Récentes')}>
          <div className="space-y-3">
            {recentActivities.length > 0 ? (
              recentActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-center justify-between p-3 bg-muted/50 rounded"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Tag
                        value={activity.action}
                        severity={activity.action === 'LOGIN' ? 'success' : 'info'}
                        className="text-xs"
                      />
                      <span className="text-sm font-medium text-foreground">
                        {activity.type_ressource}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {activity.user?.email ||
                        t('dashboard.recent_activities.system', 'Système')}{' '}
                      - {formatDate(activity.timestamp)}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState
                icon="pi pi-history"
                title={t('dashboard.recent_activities.no_activities', 'Aucune activité récente')}
              />
            )}
            <div className="text-center pt-2">
              <Button
                label={t('dashboard.recent_activities.view_all_logs', 'Voir tous les logs')}
                icon="pi pi-external-link"
                link
                onClick={() => navigate('/hr/audit')}
              />
            </div>
          </div>
        </Card>

        {/* Upcoming Document Expirations */}
        <Card title={t('dashboard.documents_expiring.title', 'Documents à Expirer')}>
          <div className="space-y-3">
            {upcomingExpirations.length > 0 ? (
              upcomingExpirations.map((document) => (
                <div
                  key={document.id}
                  className="flex items-center justify-between p-3 bg-muted/50 rounded border border-border"
                >
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{document.titre}</p>
                    <p className="text-sm text-muted-foreground">
                      {document.employe?.nom} {document.employe?.prenom}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {t('dashboard.documents_expiring.expires_on', 'Expire le')}{' '}
                      {formatDate(document.expiry_date!)}
                    </p>
                  </div>
                  <Tag
                    value={t('dashboard.documents_expiring.renew', 'À renouveler')}
                    severity="warning"
                  />
                </div>
              ))
            ) : (
              <EmptyState
                icon="pi pi-calendar"
                title={t(
                  'dashboard.documents_expiring.no_expiring',
                  'Aucun document à expirer prochainement'
                )}
              />
            )}
            <div className="text-center pt-2">
              <Button
                label={t('dashboard.documents_expiring.manage_documents', 'Gérer les documents')}
                icon="pi pi-external-link"
                link
                onClick={() => navigate('/hr/documents')}
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card title={t('dashboard.quick_actions.title', 'Actions Rapides')} className="mt-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Button
            label={t('dashboard.quick_actions.new_employee', 'Nouvel Employé')}
            icon="pi pi-user-plus"
            className="p-3"
            onClick={() => navigate('/hr/employees/create')}
          />
          <Button
            label={t('dashboard.quick_actions.new_contract', 'Nouveau Contrat')}
            icon="pi pi-file-plus"
            className="p-3"
            severity="secondary"
            onClick={() => navigate('/hr/contracts/create')}
          />
          <Button
            label={t('dashboard.quick_actions.upload_document', 'Télécharger Document')}
            icon="pi pi-upload"
            className="p-3"
            severity="help"
            onClick={() => navigate('/hr/documents/upload')}
          />
          <Button
            label={t('dashboard.quick_actions.new_user', 'Nouvel Utilisateur')}
            icon="pi pi-user-plus"
            className="p-3"
            severity="warning"
            onClick={() => navigate('/hr/users/create')}
          />
        </div>
      </Card>
    </div>
  );
};

export default HRDashboard;
