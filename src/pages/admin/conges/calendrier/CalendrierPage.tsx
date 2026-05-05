import React, { useState, useMemo } from 'react';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { Card } from 'primereact/card';
import { Dialog } from 'primereact/dialog';
import { Calendar } from 'primereact/calendar';
import { useNavigate } from 'react-router';
import AccessDenied from '@/common/AccessDenied';
import { useDemandesConges, useTypesConges, useJoursFeries } from '@/hooks/useCongeApp';
import { useEmployes } from '@/hooks/useUserApp';
import { useRBAC } from '@/hooks/useRBAC';
import { DemandeConge, CalendarEvent, TypeConge, JourFerie } from '@/types/conge_app';
import { formatDate } from '@/utils/formatters';
import CalendarLegend from '@/components/conges/CalendarLegend';

const CalendrierPage: React.FC = () => {
  const navigate = useNavigate();
  const { hasPermission, hasAnyGroup } = useRBAC();
  
  // Check permissions
  const canView = hasPermission('conge', 'read');
  const canCreate = hasPermission('conge', 'create');
  
  // Determine user role for filtering
  const isHR = hasAnyGroup(['RH', 'HR']);
  const isManager = hasAnyGroup(['MANAGER', 'RESPONSABLE']);
  
  // State
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  const [typeCongeFilter, setTypeCongeFilter] = useState<number | null>(null);
  const [employeFilter, setEmployeFilter] = useState<number | null>(null);
  const [serviceFilter, setServiceFilter] = useState<number | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [showEventDialog, setShowEventDialog] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Calculate date range for current view
  const dateRange = useMemo(() => {
    const start = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const end = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    
    if (viewMode === 'week') {
      const weekStart = new Date(currentDate);
      weekStart.setDate(currentDate.getDate() - currentDate.getDay());
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      return { start: weekStart, end: weekEnd };
    }
    
    return { start, end };
  }, [currentDate, viewMode]);

  // Fetch approved leave requests for calendar
  const { demandes } = useDemandesConges({
    statut: 'APPROUVEE',
    date_debut_min: dateRange.start.toISOString().split('T')[0],
    date_fin_max: dateRange.end.toISOString().split('T')[0],
    employe_id: employeFilter || undefined,
    type_conge_id: typeCongeFilter || undefined,
    expand: 'employe,type_conge',
    no_pagination: true,
  });

  // Fetch holidays
  const { joursFeries } = useJoursFeries({
    date_min: dateRange.start.toISOString().split('T')[0],
    date_max: dateRange.end.toISOString().split('T')[0],
    no_pagination: true,
  });

  // Fetch types for filter
  const { typesConges } = useTypesConges({ no_pagination: true });

  // Fetch employees for filter
  const { employes } = useEmployes({ no_pagination: true });

  // Convert demandes to calendar events
  const calendarEvents = useMemo<CalendarEvent[]>(() => {
    const events: CalendarEvent[] = [];
    
    // Add leave requests
    demandes?.forEach((demande: DemandeConge) => {
      events.push({
        id: demande.id,
        title: `${demande.employe?.nom} ${demande.employe?.prenom} - ${demande.type_conge?.nom}`,
        start: demande.date_debut,
        end: demande.date_fin,
        color: demande.type_conge?.couleur || '#3b82f6',
        type: 'CONGE',
        employe_id: demande.employe_id,
        employe_nom: `${demande.employe?.nom} ${demande.employe?.prenom}`,
        type_conge: demande.type_conge?.nom,
        statut: demande.statut,
        demande,
      });
    });
    
    // Add holidays
    joursFeries?.forEach((ferie: JourFerie) => {
      events.push({
        id: ferie.id,
        title: ferie.nom,
        start: ferie.date,
        end: ferie.date,
        color: '#ef4444',
        type: 'FERIE',
      });
    });
    
    return events;
  }, [demandes, joursFeries]);

  // Access denied if no view permission
  if (!canView) {
    return (
      <AccessDenied description="Vous n'avez pas la permission de voir le calendrier des congés" />
    );
  }

  // Navigation handlers
  const handlePrevious = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'month') {
      newDate.setMonth(currentDate.getMonth() - 1);
    } else {
      newDate.setDate(currentDate.getDate() - 7);
    }
    setCurrentDate(newDate);
  };

  const handleNext = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'month') {
      newDate.setMonth(currentDate.getMonth() + 1);
    } else {
      newDate.setDate(currentDate.getDate() + 7);
    }
    setCurrentDate(newDate);
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const handleEventClick = (event: CalendarEvent) => {
    setSelectedEvent(event);
    setShowEventDialog(true);
  };

  const handleDateClick = (date: Date) => {
    if (canCreate) {
      setSelectedDate(date);
      setShowCreateDialog(true);
    }
  };

  const handleCreateDemande = () => {
    if (selectedDate) {
      navigate('/hr/conges/demandes/new', {
        state: { defaultDate: selectedDate },
      });
    }
  };

  const clearFilters = () => {
    setTypeCongeFilter(null);
    setEmployeFilter(null);
    setServiceFilter(null);
  };

  // Get current month/week label
  const getCurrentLabel = () => {
    if (viewMode === 'month') {
      return currentDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    } else {
      const weekEnd = new Date(dateRange.end);
      return `${dateRange.start.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} - ${weekEnd.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}`;
    }
  };

  // Render calendar grid
  const renderCalendarGrid = () => {
    const days = [];
    const startDate = new Date(dateRange.start);
    const endDate = new Date(dateRange.end);
    
    // Adjust to start from Monday
    const firstDay = startDate.getDay();
    const adjustedStart = new Date(startDate);
    adjustedStart.setDate(startDate.getDate() - (firstDay === 0 ? 6 : firstDay - 1));
    
    // Generate all days in the view
    const currentDay = new Date(adjustedStart);
    while (currentDay <= endDate || days.length % 7 !== 0) {
      days.push(new Date(currentDay));
      currentDay.setDate(currentDay.getDate() + 1);
    }
    
    return (
      <div className="grid grid-cols-7 gap-1">
        {/* Day headers */}
        {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((day) => (
          <div key={day} className="p-2 text-center font-semibold text-sm bg-gray-100 dark:bg-gray-800">
            {day}
          </div>
        ))}
        
        {/* Calendar days */}
        {days.map((day, index) => {
          const isCurrentMonth = day.getMonth() === currentDate.getMonth();
          const isToday = day.toDateString() === new Date().toDateString();
          const dayEvents = calendarEvents.filter(event => {
            const eventStart = new Date(event.start);
            const eventEnd = new Date(event.end);
            return day >= eventStart && day <= eventEnd;
          });
          
          return (
            <div
              key={index}
              className={`min-h-[100px] p-2 border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 ${
                !isCurrentMonth ? 'bg-gray-50 dark:bg-gray-900 opacity-50' : ''
              } ${isToday ? 'bg-blue-50 dark:bg-blue-900' : ''}`}
              onClick={() => handleDateClick(day)}
            >
              <div className={`text-sm font-medium mb-1 ${isToday ? 'text-blue-600 font-bold' : ''}`}>
                {day.getDate()}
              </div>
              <div className="space-y-1">
                {dayEvents.slice(0, 3).map((event) => (
                  <div
                    key={`${event.type}-${event.id}`}
                    className="text-xs p-1 rounded truncate cursor-pointer hover:opacity-80"
                    style={{ backgroundColor: event.color, color: 'white' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEventClick(event);
                    }}
                    title={event.title}
                  >
                    {event.title}
                  </div>
                ))}
                {dayEvents.length > 3 && (
                  <div className="text-xs text-gray-500">
                    +{dayEvents.length - 3} plus
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Button
              icon="pi pi-arrow-left"
              text
              severity="secondary"
              onClick={() => navigate('/hr/conges/demandes')}
              tooltip="Retour aux demandes"
            />
            <h1 className="text-2xl font-bold text-foreground">Calendrier des Congés</h1>
          </div>
          <p className="text-muted-foreground mt-1">
            Vue d'ensemble des congés approuvés et jours fériés
          </p>
        </div>
        <div className="flex gap-2">
          {canCreate && (
            <Button
              label="Nouvelle Demande"
              icon="pi pi-plus"
              onClick={() => navigate('/hr/conges/demandes/new')}
            />
          )}
        </div>
      </div>

      {/* Filters and Controls */}
      <Card>
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="flex gap-2 items-center">
            <Button
              icon="pi pi-chevron-left"
              onClick={handlePrevious}
              outlined
            />
            <Button
              label="Aujourd'hui"
              onClick={handleToday}
              outlined
            />
            <Button
              icon="pi pi-chevron-right"
              onClick={handleNext}
              outlined
            />
            <h2 className="text-xl font-semibold ml-4 capitalize">
              {getCurrentLabel()}
            </h2>
          </div>
          
          <div className="flex gap-2 items-center">
            <Dropdown
              value={viewMode}
              options={[
                { label: 'Mois', value: 'month' },
                { label: 'Semaine', value: 'week' },
              ]}
              onChange={(e) => setViewMode(e.value)}
              className="w-32"
            />
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row gap-4 mt-4">
          <div className="flex-1">
            <Dropdown
              value={typeCongeFilter}
              options={[
                { label: 'Tous les types', value: null },
                ...typesConges.map(type => ({ label: type.nom, value: type.id })),
              ]}
              onChange={(e) => setTypeCongeFilter(e.value)}
              placeholder="Type de congé"
              className="w-full"
            />
          </div>
          
          <div className="flex-1">
            <Dropdown
              value={employeFilter}
              options={[
                { label: 'Tous les employés', value: null },
                ...employes.map(emp => ({ 
                  label: `${emp.nom} ${emp.prenom}`, 
                  value: emp.id 
                })),
              ]}
              onChange={(e) => setEmployeFilter(e.value)}
              placeholder="Employé"
              className="w-full"
              filter
              filterBy="label"
            />
          </div>
          
          <Button
            label="Effacer"
            icon="pi pi-times"
            severity="secondary"
            outlined
            onClick={clearFilters}
          />
        </div>
      </Card>

      {/* Legend */}
      <CalendarLegend typesConges={typesConges} />

      {/* Calendar Grid */}
      <Card>
        {renderCalendarGrid()}
      </Card>

      {/* Event Details Dialog */}
      <Dialog
        header="Détails de l'événement"
        visible={showEventDialog}
        style={{ width: '500px' }}
        onHide={() => setShowEventDialog(false)}
      >
        {selectedEvent && (
          <div className="space-y-4">
            {selectedEvent.type === 'CONGE' && selectedEvent.demande && (
              <>
                <div>
                  <label className="font-semibold">Employé:</label>
                  <p>{selectedEvent.employe_nom}</p>
                </div>
                <div>
                  <label className="font-semibold">Type de congé:</label>
                  <p className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: selectedEvent.color }}
                    />
                    {selectedEvent.type_conge}
                  </p>
                </div>
                <div>
                  <label className="font-semibold">Période:</label>
                  <p>
                    Du {formatDate(selectedEvent.start)} au {formatDate(selectedEvent.end)}
                  </p>
                </div>
                <div>
                  <label className="font-semibold">Nombre de jours:</label>
                  <p>{selectedEvent.demande.nb_jours_ouvrables} jour(s) ouvrable(s)</p>
                </div>
                {selectedEvent.demande.motif && (
                  <div>
                    <label className="font-semibold">Motif:</label>
                    <p>{selectedEvent.demande.motif}</p>
                  </div>
                )}
                <div className="flex gap-2 justify-end mt-4">
                  <Button
                    label="Voir détails"
                    icon="pi pi-eye"
                    onClick={() => {
                      navigate(`/hr/conges/demandes/${selectedEvent.demande?.id}`);
                      setShowEventDialog(false);
                    }}
                  />
                </div>
              </>
            )}
            
            {selectedEvent.type === 'FERIE' && (
              <>
                <div>
                  <label className="font-semibold">Jour férié:</label>
                  <p>{selectedEvent.title}</p>
                </div>
                <div>
                  <label className="font-semibold">Date:</label>
                  <p>{formatDate(selectedEvent.start)}</p>
                </div>
              </>
            )}
          </div>
        )}
      </Dialog>

      {/* Create Demande Dialog */}
      <Dialog
        header="Créer une demande de congé"
        visible={showCreateDialog}
        style={{ width: '400px' }}
        onHide={() => setShowCreateDialog(false)}
      >
        <div className="space-y-4">
          <p>
            Créer une nouvelle demande de congé pour le{' '}
            <strong>{selectedDate?.toLocaleDateString('fr-FR')}</strong> ?
          </p>
          <div className="flex gap-2 justify-end">
            <Button
              label="Annuler"
              severity="secondary"
              outlined
              onClick={() => setShowCreateDialog(false)}
            />
            <Button
              label="Créer"
              icon="pi pi-plus"
              onClick={handleCreateDemande}
            />
          </div>
        </div>
      </Dialog>
    </div>
  );
};

export default CalendrierPage;
