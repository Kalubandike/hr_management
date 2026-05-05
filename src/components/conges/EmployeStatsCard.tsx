import React from 'react';
import { Card } from 'primereact/card';
import { ProgressBar } from 'primereact/progressbar';
import { Skeleton } from 'primereact/skeleton';
import { EmployeStats } from '@/types/conge_app';

interface EmployeStatsCardProps {
  stats: EmployeStats;
  loading?: boolean;
  onClick?: () => void;
}

const EmployeStatsCard: React.FC<EmployeStatsCardProps> = ({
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

  const totalJours = stats.jours_pris + stats.jours_disponibles;
  const utilisationPct = totalJours > 0 ? (stats.jours_pris / totalJours) * 100 : 0;

  return (
    <Card
      className={`shadow-sm hover:shadow-md transition-shadow ${onClick ? 'cursor-pointer' : ''}`}
      onClick={onClick}
    >
      <div className="space-y-3">
        {/* Employee Name */}
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground">{stats.employe_nom}</h3>
          {stats.demandes_en_cours > 0 && (
            <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs font-medium rounded-full">
              {stats.demandes_en_cours} en cours
            </span>
          )}
        </div>

        {/* Days Summary */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-muted-foreground mb-1">Jours pris</p>
            <p className="text-xl font-bold text-foreground">{stats.jours_pris}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1">Jours disponibles</p>
            <p className="text-xl font-bold text-green-600">{stats.jours_disponibles}</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div>
          <div className="flex justify-between text-xs text-muted-foreground mb-1">
            <span>Utilisation</span>
            <span>{utilisationPct.toFixed(0)}%</span>
          </div>
          <ProgressBar
            value={utilisationPct}
            showValue={false}
            style={{ height: '8px' }}
            color={utilisationPct > 80 ? '#ef4444' : utilisationPct > 50 ? '#f59e0b' : '#10b981'}
          />
        </div>

        {/* Balances by Type */}
        {stats.soldes_par_type && stats.soldes_par_type.length > 0 && (
          <div className="pt-2 border-t border-border">
            <p className="text-xs font-medium text-muted-foreground mb-2">Soldes par type</p>
            <div className="space-y-1">
              {stats.soldes_par_type.slice(0, 3).map((solde) => (
                <div key={solde.type_conge_id} className="flex justify-between text-xs">
                  <span className="text-muted-foreground">{solde.type_conge_nom}</span>
                  <span className="font-medium">
                    {solde.jours_disponibles}/{solde.jours_acquis}
                  </span>
                </div>
              ))}
              {stats.soldes_par_type.length > 3 && (
                <p className="text-xs text-muted-foreground italic">
                  +{stats.soldes_par_type.length - 3} autres types
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

export default EmployeStatsCard;
