import React from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { DemandeConge } from '@/types/conge_app';
import StatutBadge from './StatutBadge';
import { formatDate } from '@/utils/formatters';;
import { useNavigate } from 'react-router';

interface DemandeCongeCardProps {
  demande: DemandeConge;
  onEdit?: (demande: DemandeConge) => void;
  onDelete?: (demande: DemandeConge) => void;
  showActions?: boolean;
}

const DemandeCongeCard: React.FC<DemandeCongeCardProps> = ({
  demande,
  onEdit,
  onDelete,
  showActions = true,
}) => {
  const navigate = useNavigate();

  const handleViewDetails = () => {
    navigate(`/hr/conges/demandes/${demande.id}`);
  };

  const cardHeader = (
    <div
      className="p-3"
      style={{
        backgroundColor: demande.type_conge?.couleur || '#3B82F6',
        color: 'white',
      }}
    >
      <div className="flex justify-between align-items-center">
        <div>
          <h3 className="m-0 text-xl font-bold">{demande.type_conge?.nom || 'Type inconnu'}</h3>
          <p className="m-0 mt-1 text-sm opacity-90">
            {demande.employe.full_name}
          </p>
        </div>
        <StatutBadge statut={demande.statut} />
      </div>
    </div>
  );

  const cardFooter = showActions && (
    <div className="flex gap-2 justify-end">
      <Button
        label="Détails"
        icon="pi pi-eye"
        severity="info"
        text
        onClick={handleViewDetails}
      />
      {onEdit && (
        <Button
          label="Modifier"
          icon="pi pi-pencil"
          severity="secondary"
          text
          onClick={() => onEdit(demande)}
        />
      )}
      {onDelete && (
        <Button
          label="Supprimer"
          icon="pi pi-trash"
          severity="danger"
          text
          onClick={() => onDelete(demande)}
        />
      )}
    </div>
  );

  return (
    <Card header={cardHeader} footer={cardFooter} className="shadow-2">
      <div className="flex flex-column gap-3">
        {/* Période */}
        <div className="flex align-items-center gap-2">
          <i className="pi pi-calendar text-blue-500" />
          <div>
            <div className="text-sm text-gray-600">Période</div>
            <div className="font-medium">
              {formatDate(demande.date_debut)}
              {' → '}
              {formatDate(demande.date_fin)}
            </div>
          </div>
        </div>

        {/* Durée */}
        <div className="flex align-items-center gap-2">
          <i className="pi pi-clock text-purple-500" />
          <div>
            <div className="text-sm text-gray-600">Durée</div>
            <div className="font-medium">
              {demande.nb_jours_ouvrables} jour{demande.nb_jours_ouvrables > 1 ? 's' : ''} ouvrable{demande.nb_jours_ouvrables > 1 ? 's' : ''}
            </div>
          </div>
        </div>

        {/* Demi-journées */}
        {(demande.demi_journee_debut || demande.demi_journee_fin) && (
          <div className="flex align-items-center gap-2">
            <i className="pi pi-sun text-orange-500" />
            <div>
              <div className="text-sm text-gray-600">Demi-journées</div>
              <div className="font-medium text-sm">
                {demande.demi_journee_debut && `Début: ${demande.demi_journee_debut}`}
                {demande.demi_journee_debut && demande.demi_journee_fin && ' | '}
                {demande.demi_journee_fin && `Fin: ${demande.demi_journee_fin}`}
              </div>
            </div>
          </div>
        )}

        {/* Service */}
        {demande.employe?.poste?.service && (
          <div className="flex align-items-center gap-2">
            <i className="pi pi-building text-green-500" />
            <div>
              <div className="text-sm text-gray-600">Service</div>
              <div className="font-medium">{demande.employe.poste.service.titre}</div>
            </div>
          </div>
        )}

        {/* Motif */}
        {demande.motif && (
          <div className="flex align-items-start gap-2">
            <i className="pi pi-comment text-gray-500 mt-1" />
            <div className="flex-1">
              <div className="text-sm text-gray-600">Motif</div>
              <div className="text-sm mt-1 p-2 bg-gray-50 border-round">
                {demande.motif}
              </div>
            </div>
          </div>
        )}

        {/* Date de soumission */}
        {demande.created_at && (
          <div className="text-xs text-gray-500 mt-2 pt-2 border-top-1 border-gray-200">
            Soumis le {formatDate(demande.created_at)}
          </div>
        )}
      </div>
    </Card>
  );
};

export default DemandeCongeCard;
