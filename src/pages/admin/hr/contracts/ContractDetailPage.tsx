import React, { useState } from 'react';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Tag } from 'primereact/tag';
import { Divider } from 'primereact/divider';
import { TabView, TabPanel } from 'primereact/tabview';
import { useParams, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { contratService } from '@/services/userAppService';
import { TYPE_CONTRAT_OPTIONS, TYPE_SALAIRE_OPTIONS } from '@/types/user_app';
import { formatDate, formatCurrency, getStatusSeverity } from '@/utils/formatters';
import ContractHistoryView from '@/components/contracts/ContractHistoryView';
import ContractHistoryTimeline from '@/components/contracts/ContractHistoryTimeline';

const ContractDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [activeIndex, setActiveIndex] = useState(0);

  const { data: contratData, isLoading } = useQuery({
    queryKey: ['contrat', id],
    queryFn: () => contratService.getById(Number(id)),
    enabled: !!id,
  });

  const contrat = contratData;

  if (isLoading) {
    return (
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-center h-64">
          <i className="pi pi-spin pi-spinner text-4xl text-blue-500"></i>
        </div>
      </div>
    );
  }

  if (!contrat) {
    return (
      <div className="p-4 space-y-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-2">Contrat non trouvé</h2>
          <p className="text-muted-foreground mb-4">Le contrat demandé n'existe pas ou a été supprimé.</p>
          <Button
            label="Retour à la liste"
            icon="pi pi-arrow-left"
            onClick={() => navigate('/hr/contracts')}
          />
        </div>
      </div>
    );
  }

  // Calculate salary components
  const calculateSalaryComponents = () => {
    const base = contrat.salaire_base;
    const indemniteLogement = (base * contrat.indemnite_logement) / 100;
    const indemniteDeplacement = (base * contrat.indemnite_deplacement) / 100;
    const primeFonction = (base * contrat.prime_fonction) / 100;
    const salaireBrut = base + indemniteLogement + indemniteDeplacement + primeFonction + contrat.autre_avantage;

    return {
      base,
      indemniteLogement,
      indemniteDeplacement,
      primeFonction,
      autreAvantage: contrat.autre_avantage,
      salaireBrut,
    };
  };

  const salaryComponents = calculateSalaryComponents();

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Détails du Contrat</h1>
          <p className="text-muted-foreground mt-1">
            Contrat de {contrat.employe?.nom} {contrat.employe?.prenom}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            label="Modifier"
            icon="pi pi-pencil"
            severity="warning"
            onClick={() => navigate(`/hr/contracts/${contrat.id}/edit`)}
          />
          <Button
            label="Retour"
            icon="pi pi-arrow-left"
            severity="secondary"
            onClick={() => navigate('/hr/contracts/')}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        
        {/* Informations générales */}
        <Card title="Informations Générales">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="font-medium text-foreground/90">Employé:</span>
              <span className="text-foreground">
                {contrat.employe?.nom} {contrat.employe?.prenom}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="font-medium text-foreground/90">Poste:</span>
              <span className="text-foreground">
                {contrat.employe?.poste?.group?.name || '-'}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="font-medium text-foreground/90">Service:</span>
              <span className="text-foreground">
                {contrat.employe?.poste?.service?.titre || '-'}
              </span>
            </div>

            <Divider />

            <div className="flex justify-between items-center">
              <span className="font-medium text-foreground/90">Type de contrat:</span>
              <Tag
                value={TYPE_CONTRAT_OPTIONS.find(opt => opt.value === contrat.type_contrat)?.label}
                severity="info"
              />
            </div>

            <div className="flex justify-between items-center">
              <span className="font-medium text-foreground/90">Type de salaire:</span>
              <span className="text-foreground">
                {TYPE_SALAIRE_OPTIONS.find(opt => opt.value === contrat.type_salaire)?.label}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="font-medium text-foreground/90">Date de début:</span>
              <span className="text-foreground">{formatDate(contrat.date_debut)}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="font-medium text-foreground/90">Date de fin:</span>
              <span className="text-foreground">
                {contrat.date_fin ? formatDate(contrat.date_fin) : 'Indéterminée'}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="font-medium text-foreground/90">Statut:</span>
              <Tag
                value={contrat.statut}
                severity={getStatusSeverity(contrat.statut)}
              />
            </div>

            {contrat.commentaire && (
              <>
                <Divider />
                <div>
                  <span className="font-medium text-foreground/90 block mb-2">Commentaire:</span>
                  <p className="text-foreground bg-gray-50 p-3 rounded">
                    {contrat.commentaire}
                  </p>
                </div>
              </>
            )}
          </div>
        </Card>

        {/* Informations salariales */}
        <Card title="Informations Salariales">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="font-medium text-foreground/90">Devise:</span>
              <span className="text-foreground">{contrat.devise}</span>
            </div>

            <Divider />

            <div className="flex justify-between items-center">
              <span className="font-medium text-foreground/90">Salaire de base:</span>
              <span className="text-foreground font-semibold">
                {formatCurrency(salaryComponents.base, contrat.devise)}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Indemnité logement ({contrat.indemnite_logement}%):</span>
              <span className="text-foreground">
                {formatCurrency(salaryComponents.indemniteLogement, contrat.devise)}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Indemnité déplacement ({contrat.indemnite_deplacement}%):</span>
              <span className="text-foreground">
                {formatCurrency(salaryComponents.indemniteDeplacement, contrat.devise)}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Prime de fonction ({contrat.prime_fonction}%):</span>
              <span className="text-foreground">
                {formatCurrency(salaryComponents.primeFonction, contrat.devise)}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Autres avantages:</span>
              <span className="text-foreground">
                {formatCurrency(salaryComponents.autreAvantage, contrat.devise)}
              </span>
            </div>

            <Divider />

            <div className="flex justify-between items-center bg-blue-50 p-3 rounded">
              <span className="font-bold text-blue-900">Salaire brut total:</span>
              <span className="text-blue-900 font-bold text-lg">
                {formatCurrency(salaryComponents.salaireBrut, contrat.devise)}
              </span>
            </div>
          </div>
        </Card>

        {/* Cotisations sociales */}
        <Card title="Cotisations Sociales" className="lg:col-span-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold text-foreground mb-3">Cotisations Patronales</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Assurance:</span>
                  <span className="text-foreground">{contrat.assurance_patronale}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">FPC:</span>
                  <span className="text-foreground">{contrat.fpc_patronale}%</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-3">Cotisations Salariales</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Assurance:</span>
                  <span className="text-foreground">{contrat.assurance_salariale}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">FPC:</span>
                  <span className="text-foreground">{contrat.fpc_salariale}%</span>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Contract History with Tabs */}
      <Card>
        <TabView activeIndex={activeIndex} onTabChange={(e) => setActiveIndex(e.index)}>
          <TabPanel header="Vue Tableau" leftIcon="pi pi-table mr-2">
            <ContractHistoryView contractId={contrat.id} currency={contrat.devise} />
          </TabPanel>
          <TabPanel header="Historique" leftIcon="pi pi-history mr-2">
            <ContractHistoryTimeline contractId={contrat.id} currency={contrat.devise} />
          </TabPanel>
        </TabView>
      </Card>
    </div>
  );
};

export default ContractDetailPage;