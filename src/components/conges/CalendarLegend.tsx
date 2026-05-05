import React from 'react';
import { Card } from 'primereact/card';
import { TypeConge } from '@/types/conge_app';

interface CalendarLegendProps {
  typesConges: TypeConge[];
}

const CalendarLegend: React.FC<CalendarLegendProps> = ({ typesConges }) => {
  return (
    <Card className="shadow-sm">
      <div className="flex flex-wrap gap-4 items-center">
        <span className="font-semibold text-sm">Légende:</span>
        
        {/* Leave types */}
        {typesConges.map((type) => (
          <div key={type.id} className="flex items-center gap-2">
            <div
              className="w-4 h-4 rounded"
              style={{ backgroundColor: type.couleur }}
            />
            <span className="text-sm">{type.nom}</span>
          </div>
        ))}
        
        {/* Holidays */}
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-red-500" />
          <span className="text-sm">Jours fériés</span>
        </div>
      </div>
    </Card>
  );
};

export default CalendarLegend;
