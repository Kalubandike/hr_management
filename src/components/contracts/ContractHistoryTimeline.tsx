import React from 'react';
import { Timeline } from 'primereact/timeline';
import { Card } from 'primereact/card';
import { Tag } from 'primereact/tag';
import { useHistoriqueContrats } from '@/hooks/useUserApp';
import { HistoriqueContrat } from '@/types/user_app';
import { formatDate, formatCurrency } from '@/utils/formatters';

interface ContractHistoryTimelineProps {
  contractId: number;
  currency?: string;
}

const ContractHistoryTimeline: React.FC<ContractHistoryTimelineProps> = ({ 
  contractId, 
  currency = 'USD' 
}) => {
  const { historiqueContrats, isLoading } = useHistoriqueContrats(contractId);

  // Calculate delta and percentage for salary changes
  const calculateChange = (oldValue: number, newValue: number) => {
    const delta = newValue - oldValue;
    const percentage = oldValue !== 0 ? ((delta / oldValue) * 100).toFixed(2) : '0.00';
    return { delta, percentage };
  };

  const customizedMarker = (item: HistoriqueContrat) => {
    const { delta } = calculateChange(item.ancien_salaire, item.nouveau_salaire);
    
    return (
      <span 
        className={`flex w-8 h-8 items-center justify-center rounded-full z-10 shadow-md ${
          delta > 0 
            ? 'bg-green-500' 
            : delta < 0 
            ? 'bg-red-500' 
            : 'bg-blue-500'
        }`}
      >
        <i className={`pi ${
          delta > 0 
            ? 'pi-arrow-up' 
            : delta < 0 
            ? 'pi-arrow-down' 
            : 'pi-minus'
        } text-white text-sm`}></i>
      </span>
    );
  };

  const customizedContent = (item: HistoriqueContrat) => {
    const salaryChange = calculateChange(item.ancien_salaire, item.nouveau_salaire);
    
    return (
      <Card className="mt-3 shadow-sm">
        <div className="space-y-3">
          {/* Date */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <i className="pi pi-calendar"></i>
            <span>{formatDate(item.date_modification)}</span>
          </div>

          {/* Salary Change */}
          <div className="space-y-2">
            <h4 className="font-semibold text-foreground">Changement de Salaire</h4>
            <div className="flex items-center gap-3">
              <span className="text-red-600 line-through">
                {formatCurrency(item.ancien_salaire, currency)}
              </span>
              <i className="pi pi-arrow-right text-gray-400"></i>
              <span className="text-green-600 font-semibold">
                {formatCurrency(item.nouveau_salaire, currency)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Tag 
                value={`${salaryChange.delta >= 0 ? '+' : ''}${formatCurrency(salaryChange.delta, currency)}`}
                severity={salaryChange.delta > 0 ? 'success' : salaryChange.delta < 0 ? 'danger' : 'info'}
              />
              <Tag 
                value={`${salaryChange.percentage}%`}
                severity={salaryChange.delta > 0 ? 'success' : salaryChange.delta < 0 ? 'danger' : 'info'}
              />
            </div>
          </div>

          {/* Prime de Fonction */}
          {item.prime_fonction > 0 && (
            <div className="space-y-1">
              <h5 className="text-sm font-medium text-foreground">Prime de Fonction</h5>
              <p className="text-sm text-muted-foreground">
                {formatCurrency(item.prime_fonction, currency)}
              </p>
            </div>
          )}

          {/* Indemnités */}
          {item.indemnites && Object.keys(item.indemnites).length > 0 && (
            <div className="space-y-1">
              <h5 className="text-sm font-medium text-foreground">Indemnités</h5>
              <div className="space-y-1">
                {Object.entries(item.indemnites).map(([key, value]) => (
                  <div key={key} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{key}:</span>
                    <span className="font-medium">{formatCurrency(value as number, currency)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Cotisations */}
          {item.cotisations && Object.keys(item.cotisations).length > 0 && (
            <div className="space-y-1">
              <h5 className="text-sm font-medium text-foreground">Cotisations</h5>
              <div className="space-y-1">
                {Object.entries(item.cotisations).map(([key, value]) => (
                  <div key={key} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{key}:</span>
                    <span className="font-medium">{value}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Allocation Familiale */}
          {item.allocation_familiale > 0 && (
            <div className="space-y-1">
              <h5 className="text-sm font-medium text-foreground">Allocation Familiale</h5>
              <p className="text-sm text-muted-foreground">
                {formatCurrency(item.allocation_familiale, currency)}
              </p>
            </div>
          )}

          {/* Autres Avantages */}
          {item.autres_avantages > 0 && (
            <div className="space-y-1">
              <h5 className="text-sm font-medium text-foreground">Autres Avantages</h5>
              <p className="text-sm text-muted-foreground">
                {formatCurrency(item.autres_avantages, currency)}
              </p>
            </div>
          )}

          {/* Commentaire */}
          {item.commentaire && (
            <div className="space-y-1 pt-2 border-t border-border">
              <h5 className="text-sm font-medium text-foreground">Commentaire</h5>
              <p className="text-sm text-muted-foreground italic">
                {item.commentaire}
              </p>
            </div>
          )}
        </div>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-32">
        <i className="pi pi-spin pi-spinner text-2xl text-blue-500"></i>
      </div>
    );
  }

  if (!historiqueContrats || historiqueContrats.length === 0) {
    return (
      <div className="text-center text-muted-foreground/90 py-8">
        <i className="pi pi-history text-4xl mb-4 block"></i>
        <p>Aucune modification enregistrée pour ce contrat.</p>
      </div>
    );
  }

  return (
    <div className="contract-history-timeline">
      <Timeline
        value={historiqueContrats}
        align="alternate"
        className="customized-timeline"
        marker={customizedMarker}
        content={customizedContent}
      />
    </div>
  );
};

export default ContractHistoryTimeline;
