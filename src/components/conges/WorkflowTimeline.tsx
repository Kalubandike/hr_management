import React from 'react';
import { Timeline } from 'primereact/timeline';
import { Card } from 'primereact/card';
import { Tag } from 'primereact/tag';
import { HistoriqueConge, ValidationAction } from '@/types/conge_app';
import { formatDate } from '@/utils/formatters';

interface WorkflowTimelineProps {
  historique: HistoriqueConge[];
  className?: string;
}

const WorkflowTimeline: React.FC<WorkflowTimelineProps> = ({ historique, className }) => {
  const getActionColor = (action: ValidationAction): string => {
    switch (action) {
      case 'SOUMISE':
        return 'cyan';
      case 'APPROUVEE':
        return 'green';
      case 'REJETEE':
        return 'red';
      case 'ANNULEE':
        return 'orange';
      case 'MODIFIEE':
        return 'purple';
      default:
        return 'gray';
    }
  };

  const getActionIcon = (action: ValidationAction): string => {
    switch (action) {
      case 'SOUMISE':
        return 'pi pi-send';
      case 'APPROUVEE':
        return 'pi pi-check-circle';
      case 'REJETEE':
        return 'pi pi-times-circle';
      case 'ANNULEE':
        return 'pi pi-ban';
      case 'MODIFIEE':
        return 'pi pi-pencil';
      default:
        return 'pi pi-circle';
    }
  };

  const getActionLabel = (action: ValidationAction): string => {
    switch (action) {
      case 'SOUMISE':
        return 'Soumise';
      case 'APPROUVEE':
        return 'Approuvée';
      case 'REJETEE':
        return 'Rejetée';
      case 'ANNULEE':
        return 'Annulée';
      case 'MODIFIEE':
        return 'Modifiée';
      default:
        return action;
    }
  };

  const customizedMarker = (item: HistoriqueConge) => {
    const color = getActionColor(item.action);
    const icon = getActionIcon(item.action);
    
    return (
      <span
        className={`flex w-2rem h-2rem align-items-center justify-center text-white border-circle z-1 shadow-1`}
        style={{ backgroundColor: `var(--${color}-500)` }}
      >
        <i className={icon} />
      </span>
    );
  };

  const customizedContent = (item: HistoriqueConge) => {
    const color = getActionColor(item.action);
    const label = getActionLabel(item.action);
    
    return (
      <Card className="mt-3">
        <div className="flex flex-column gap-2">
          <div className="flex justify-between align-items-center">
            <Tag value={label} severity={color as 'success' | 'warning' | 'danger' | 'info' | 'secondary'} />
            <span className="text-sm text-gray-500">
              {formatDate(item.date_action || item.created_at)}
            </span>
          </div>
          
          {item.validateur && (
            <div className="text-sm">
              <span className="text-gray-600">Par: </span>
              <span className="font-medium">
                {item.validateur.full_name || `${item.validateur.nom} ${item.validateur.prenom}`}
              </span>
            </div>
          )}
          
          {item.niveau_validation && (
            <div className="text-sm">
              <span className="text-gray-600">Niveau de validation: </span>
              <span className="font-medium">{item.niveau_validation}</span>
            </div>
          )}
          
          {item.commentaire && (
            <div className="text-sm">
              <span className="text-gray-600">Commentaire: </span>
              <p className="mt-1 p-2 bg-gray-50 border-round">{item.commentaire}</p>
            </div>
          )}
        </div>
      </Card>
    );
  };

  if (!historique || historique.length === 0) {
    return (
      <Card className={className}>
        <div className="text-center text-gray-500 py-4">
          <i className="pi pi-info-circle text-3xl mb-2" />
          <p>Aucun historique disponible</p>
        </div>
      </Card>
    );
  }

  // Sort by date descending (most recent first)
  const sortedHistorique = [...historique].sort(
    (a, b) => new Date(b.date_action || b.created_at).getTime() - new Date(a.date_action || a.created_at).getTime()
  );

  return (
    <div className={className}>
      <Timeline
        value={sortedHistorique}
        align="alternate"
        className="customized-timeline"
        marker={customizedMarker}
        content={customizedContent}
      />
    </div>
  );
};

export default WorkflowTimeline;
