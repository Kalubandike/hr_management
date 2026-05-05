import React from 'react';
import { Card } from 'primereact/card';
import { Skeleton } from 'primereact/skeleton';
import { ServiceStats } from '@/types/conge_app';

interface ServiceStatsCardProps {
  stats: ServiceStats;
  loading?: boolean;
  onClick?: () => void;
}

const ServiceStatsCard: React.FC<ServiceStatsCardProps> = ({
  stats,
  loading = false,
  onClick,
}) => {
  if (loading) {
    return (
      <Card className="shadow-sm">
        <div className="space-y-3">
          <Skeleton width="60%" height="1.5rem" />
          <Skeleton width="100%" height="1rem" />
          <Skeleton width="100%" height="1rem" />
          <Skeleton width="80%" height="1rem" />
        </div>
      </Card>
    );
  }

  const getTauxAbsenceColor = (taux: number): string => {
    if (taux > 15) return 'text-red-600';
    if (taux > 10) return 'text-orange-600';
    return 'text-green-600';
  };

  const getTauxAbsenceBgColor = (taux: number): string => {
    if (taux > 15) return 'bg-red-100';
    if (taux > 10) return 'bg-orange-100';
    return 'bg-green-100';
  };

  return (
    <Card
      className={`shadow-sm hover:shadow-md transition-shadow ${onClick ? 'cursor-pointer' : ''}`}
      onClick={onClick}
    >
      <div className="space-y-3">
        {/* Service Name */}
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground">{stats.service_nom}</h3>
          <div className={`px-2 py-1 ${getTauxAbsenceBgColor(stats.taux_absence)} rounded-full`}>
            <span className={`text-xs font-bold ${getTauxAbsenceColor(stats.taux_absence)}`}>
              {stats.taux_absence.toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-3 gap-2">
          <div className="text-center p-2 bg-muted rounded-lg">
            <p className="text-xs text-muted-foreground mb-1">Employés</p>
            <p className="text-lg font-bold text-foreground">{stats.total_employes}</p>
          </div>
          <div className="text-center p-2 bg-muted rounded-lg">
            <p className="text-xs text-muted-foreground mb-1">Absents</p>
            <p className="text-lg font-bold text-orange-600">{stats.employes_absents_aujourdhui}</p>
          </div>
          <div className="text-center p-2 bg-muted rounded-lg">
            <p className="text-xs text-muted-foreground mb-1">En cours</p>
            <p className="text-lg font-bold text-blue-600">{stats.demandes_en_cours}</p>
          </div>
        </div>

        {/* Average Days */}
        <div className="flex items-center justify-between p-2 bg-muted rounded-lg">
          <span className="text-sm text-muted-foreground">Jours moyens/employé</span>
          <span className="text-lg font-bold text-foreground">
            {stats.jours_moyens_par_employe.toFixed(1)}
          </span>
        </div>

        {/* Peak Period */}
        {stats.periode_pic_absences && (
          <div className="pt-2 border-t border-border">
            <p className="text-xs font-medium text-muted-foreground mb-1">Période de pic</p>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">
                {new Date(stats.periode_pic_absences.debut).toLocaleDateString('fr-FR', {
                  day: '2-digit',
                  month: 'short',
                })}
                {' - '}
                {new Date(stats.periode_pic_absences.fin).toLocaleDateString('fr-FR', {
                  day: '2-digit',
                  month: 'short',
                })}
              </span>
              <span className="font-medium text-red-600">
                {stats.periode_pic_absences.nb_absents} absents
              </span>
            </div>
          </div>
        )}

        {/* Absence Rate Indicator */}
        <div className="pt-2 border-t border-border">
          <div className="flex items-center gap-2">
            <i
              className={`pi ${
                stats.taux_absence > 15
                  ? 'pi-exclamation-triangle'
                  : stats.taux_absence > 10
                  ? 'pi-info-circle'
                  : 'pi-check-circle'
              } ${getTauxAbsenceColor(stats.taux_absence)}`}
            />
            <span className="text-xs text-muted-foreground">
              {stats.taux_absence > 15
                ? 'Taux d\'absence élevé'
                : stats.taux_absence > 10
                ? 'Taux d\'absence modéré'
                : 'Taux d\'absence normal'}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default ServiceStatsCard;
