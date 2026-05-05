import React, { useState, useEffect } from 'react';
import { Card } from 'primereact/card';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Badge } from 'primereact/badge';
import { Dialog } from 'primereact/dialog';
import { Divider } from 'primereact/divider';
import { useTranslation } from 'react-i18next';
import { SecurityService } from '@/services/securityService';
import { useSecurity } from '@/contexts/SecurityContext';

interface SecurityEvent {
  id: string;
  type: 'LOGIN_ATTEMPT' | 'RATE_LIMIT' | 'SESSION_CREATE' | 'SESSION_REMOVE';
  email?: string;
  timestamp: number;
  success?: boolean;
  ip?: string;
  userAgent?: string;
  details?: any;
}

interface SecurityStats {
  totalLoginAttempts: number;
  failedLoginAttempts: number;
  lockedAccounts: number;
  activeSessions: number;
  rateLimitedRequests: number;
}

const SecurityDashboard: React.FC = () => {
  const { t } = useTranslation();
  const { securityConfig, isInitialized } = useSecurity();
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([]);
  const [securityStats, setSecurityStats] = useState<SecurityStats>({
    totalLoginAttempts: 0,
    failedLoginAttempts: 0,
    lockedAccounts: 0,
    activeSessions: 0,
    rateLimitedRequests: 0,
  });
  const [selectedEvent, setSelectedEvent] = useState<SecurityEvent | null>(null);
  const [showEventDialog, setShowEventDialog] = useState(false);

  // Load security data
  useEffect(() => {
    if (!isInitialized) return;

    loadSecurityData();
    
    // Refresh data every 30 seconds
    const interval = setInterval(loadSecurityData, 30000);
    
    return () => clearInterval(interval);
  }, [isInitialized]);

  const loadSecurityData = () => {
    try {
      // This would typically come from an API, but for now we'll simulate with localStorage data
      const loginAttempts = JSON.parse(localStorage.getItem('security_login_attempts') || '[]');
      const activeSessions = JSON.parse(localStorage.getItem('security_active_sessions') || '[]');
      const rateLimits = JSON.parse(localStorage.getItem('security_rate_limits') || '{}');

      // Calculate stats
      const now = Date.now();
      const oneHourAgo = now - (60 * 60 * 1000);
      
      const recentAttempts = loginAttempts.filter((attempt: any) => attempt.timestamp > oneHourAgo);
      const failedAttempts = recentAttempts.filter((attempt: any) => !attempt.success);
      
      // Count locked accounts
      const lockedEmails = new Set();
      const emailGroups = recentAttempts.reduce((acc: any, attempt: any) => {
        if (!acc[attempt.email]) acc[attempt.email] = [];
        acc[attempt.email].push(attempt);
        return acc;
      }, {});
      
      Object.entries(emailGroups).forEach(([email, attempts]: [string, any]) => {
        const failedCount = attempts.filter((a: any) => !a.success).length;
        if (failedCount >= (securityConfig?.MAX_LOGIN_ATTEMPTS || 5)) {
          lockedEmails.add(email);
        }
      });

      setSecurityStats({
        totalLoginAttempts: recentAttempts.length,
        failedLoginAttempts: failedAttempts.length,
        lockedAccounts: lockedEmails.size,
        activeSessions: activeSessions.length,
        rateLimitedRequests: Object.keys(rateLimits).length,
      });

      // Convert login attempts to security events
      const events: SecurityEvent[] = recentAttempts.map((attempt: any, index: number) => ({
        id: `login_${index}`,
        type: 'LOGIN_ATTEMPT' as const,
        email: attempt.email,
        timestamp: attempt.timestamp,
        success: attempt.success,
        ip: attempt.ip,
        userAgent: attempt.userAgent,
      }));

      setSecurityEvents(events.sort((a, b) => b.timestamp - a.timestamp));
    } catch (error) {
      console.error('Failed to load security data:', error);
    }
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const getEventSeverity = (event: SecurityEvent) => {
    if (event.type === 'LOGIN_ATTEMPT' && !event.success) return 'danger';
    if (event.type === 'RATE_LIMIT') return 'warning';
    return 'success';
  };

  const getEventIcon = (event: SecurityEvent) => {
    switch (event.type) {
      case 'LOGIN_ATTEMPT':
        return event.success ? 'pi pi-check-circle' : 'pi pi-times-circle';
      case 'RATE_LIMIT':
        return 'pi pi-exclamation-triangle';
      case 'SESSION_CREATE':
        return 'pi pi-sign-in';
      case 'SESSION_REMOVE':
        return 'pi pi-sign-out';
      default:
        return 'pi pi-info-circle';
    }
  };

  const clearSecurityLogs = () => {
    try {
      localStorage.removeItem('security_login_attempts');
      localStorage.removeItem('security_rate_limits');
      setSecurityEvents([]);
      setSecurityStats({
        totalLoginAttempts: 0,
        failedLoginAttempts: 0,
        lockedAccounts: 0,
        activeSessions: securityStats.activeSessions, // Keep active sessions
        rateLimitedRequests: 0,
      });
    } catch (error) {
      console.error('Failed to clear security logs:', error);
    }
  };

  const typeBodyTemplate = (event: SecurityEvent) => {
    return (
      <div className="flex items-center gap-2">
        <i className={`${getEventIcon(event)} text-${getEventSeverity(event)}`} />
        <Badge 
          value={event.type.replace('_', ' ')} 
          severity={getEventSeverity(event)}
        />
      </div>
    );
  };

  const timestampBodyTemplate = (event: SecurityEvent) => {
    return formatTimestamp(event.timestamp);
  };

  const statusBodyTemplate = (event: SecurityEvent) => {
    if (event.type === 'LOGIN_ATTEMPT') {
      return (
        <Badge 
          value={event.success ? 'Success' : 'Failed'} 
          severity={event.success ? 'success' : 'danger'}
        />
      );
    }
    return '-';
  };

  const actionBodyTemplate = (event: SecurityEvent) => {
    return (
      <Button
        icon="pi pi-eye"
        size="small"
        text
        onClick={() => {
          setSelectedEvent(event);
          setShowEventDialog(true);
        }}
        tooltip="View Details"
      />
    );
  };

  if (!isInitialized) {
    return (
      <Card title="Security Dashboard">
        <div className="text-center p-4">
          <i className="pi pi-spin pi-spinner text-2xl" />
          <p className="mt-2">Loading security data...</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Security Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="text-center">
          <div className="flex flex-col items-center">
            <i className="pi pi-sign-in text-3xl text-blue-500 mb-2" />
            <h3 className="text-2xl font-bold">{securityStats.totalLoginAttempts}</h3>
            <p className="text-sm text-muted-foreground">Login Attempts (1h)</p>
          </div>
        </Card>
        
        <Card className="text-center">
          <div className="flex flex-col items-center">
            <i className="pi pi-times-circle text-3xl text-red-500 mb-2" />
            <h3 className="text-2xl font-bold">{securityStats.failedLoginAttempts}</h3>
            <p className="text-sm text-muted-foreground">Failed Attempts</p>
          </div>
        </Card>
        
        <Card className="text-center">
          <div className="flex flex-col items-center">
            <i className="pi pi-lock text-3xl text-orange-500 mb-2" />
            <h3 className="text-2xl font-bold">{securityStats.lockedAccounts}</h3>
            <p className="text-sm text-muted-foreground">Locked Accounts</p>
          </div>
        </Card>
        
        <Card className="text-center">
          <div className="flex flex-col items-center">
            <i className="pi pi-users text-3xl text-green-500 mb-2" />
            <h3 className="text-2xl font-bold">{securityStats.activeSessions}</h3>
            <p className="text-sm text-muted-foreground">Active Sessions</p>
          </div>
        </Card>
        
        <Card className="text-center">
          <div className="flex flex-col items-center">
            <i className="pi pi-exclamation-triangle text-3xl text-yellow-500 mb-2" />
            <h3 className="text-2xl font-bold">{securityStats.rateLimitedRequests}</h3>
            <p className="text-sm text-muted-foreground">Rate Limited</p>
          </div>
        </Card>
      </div>

      {/* Security Events Table */}
      <Card 
        title="Recent Security Events"
        subTitle="Login attempts and security events from the last hour"
      >
        <div className="flex justify-between items-center mb-4">
          <Button
            label="Refresh"
            icon="pi pi-refresh"
            size="small"
            outlined
            onClick={loadSecurityData}
          />
          <Button
            label="Clear Logs"
            icon="pi pi-trash"
            size="small"
            severity="danger"
            outlined
            onClick={clearSecurityLogs}
          />
        </div>
        
        <DataTable
          value={securityEvents}
          paginator
          rows={10}
          emptyMessage="No security events found"
          className="p-datatable-sm"
        >
          <Column 
            field="type" 
            header="Event Type" 
            body={typeBodyTemplate}
            style={{ width: '200px' }}
          />
          <Column 
            field="email" 
            header="Email" 
            style={{ width: '250px' }}
          />
          <Column 
            field="timestamp" 
            header="Timestamp" 
            body={timestampBodyTemplate}
            style={{ width: '200px' }}
          />
          <Column 
            field="success" 
            header="Status" 
            body={statusBodyTemplate}
            style={{ width: '120px' }}
          />
          <Column 
            field="ip" 
            header="IP Address" 
            style={{ width: '150px' }}
          />
          <Column 
            header="Actions" 
            body={actionBodyTemplate}
            style={{ width: '100px' }}
          />
        </DataTable>
      </Card>

      {/* Event Details Dialog */}
      <Dialog
        visible={showEventDialog}
        onHide={() => setShowEventDialog(false)}
        header="Security Event Details"
        style={{ width: '600px' }}
      >
        {selectedEvent && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="font-semibold">Event Type:</label>
                <p>{selectedEvent.type.replace('_', ' ')}</p>
              </div>
              <div>
                <label className="font-semibold">Timestamp:</label>
                <p>{formatTimestamp(selectedEvent.timestamp)}</p>
              </div>
              {selectedEvent.email && (
                <div>
                  <label className="font-semibold">Email:</label>
                  <p>{selectedEvent.email}</p>
                </div>
              )}
              {selectedEvent.success !== undefined && (
                <div>
                  <label className="font-semibold">Success:</label>
                  <p>{selectedEvent.success ? 'Yes' : 'No'}</p>
                </div>
              )}
              {selectedEvent.ip && (
                <div>
                  <label className="font-semibold">IP Address:</label>
                  <p>{selectedEvent.ip}</p>
                </div>
              )}
            </div>
            
            {selectedEvent.userAgent && (
              <>
                <Divider />
                <div>
                  <label className="font-semibold">User Agent:</label>
                  <p className="text-sm break-all">{selectedEvent.userAgent}</p>
                </div>
              </>
            )}
            
            {selectedEvent.details && (
              <>
                <Divider />
                <div>
                  <label className="font-semibold">Additional Details:</label>
                  <pre className="text-sm bg-gray-100 p-2 rounded mt-2 overflow-auto">
                    {JSON.stringify(selectedEvent.details, null, 2)}
                  </pre>
                </div>
              </>
            )}
          </div>
        )}
      </Dialog>
    </div>
  );
};

export default SecurityDashboard;