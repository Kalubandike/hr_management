import React from 'react';
import { Tag } from 'primereact/tag';
import { DemandeStatut, getStatutSeverity, getStatutLabel } from '@/types/conge_app';

interface StatutBadgeProps {
  statut: DemandeStatut;
  className?: string;
}

const StatutBadge: React.FC<StatutBadgeProps> = ({ statut, className }) => {
  const severity = getStatutSeverity(statut);
  const label = getStatutLabel(statut);

  const getIcon = () => {
    switch (statut) {
      case 'APPROUVEE':
        return 'pi pi-check-circle';
      case 'EN_ATTENTE':
        return 'pi pi-clock';
      case 'REJETEE':
        return 'pi pi-times-circle';
      case 'ANNULEE':
        return 'pi pi-ban';
      default:
        return 'pi pi-circle';
    }
  };

  return (
    <Tag
      value={label}
      severity={severity}
      icon={getIcon()}
      className={className}
    />
  );
};

export default StatutBadge;
