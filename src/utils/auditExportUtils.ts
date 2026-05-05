import { AuditLog } from '@/types/user_app';
import { formatDateWithTime, formatAuditAction } from './formatters';

/**
 * Utility functions for audit log export functionality
 */

export interface ExportOptions {
  format: 'csv' | 'excel' | 'pdf';
  includeHeaders: boolean;
  includeStatistics: boolean;
  groupBy?: 'user' | 'action' | 'resource' | 'date';
  dateFormat?: 'iso' | 'local' | 'short';
  columns?: string[];
}

/**
 * Generate CSV content from audit logs
 */
export function generateCSV(
  logs: AuditLog[],
  options: ExportOptions = { format: 'csv', includeHeaders: true, includeStatistics: false }
): string {
  const columns = options.columns || [
    'timestamp',
    'user_email',
    'user_name',
    'action',
    'resource_type',
    'resource_id',
    'ip_address',
    'user_agent'
  ];

  const headers = [
    'Date/Heure',
    'Email Utilisateur',
    'Nom Utilisateur',
    'Action',
    'Type de Ressource',
    'ID Ressource',
    'Adresse IP',
    'Navigateur'
  ];

  let csvContent = '';

  // Add headers if requested
  if (options.includeHeaders) {
    csvContent += headers.join(',') + '\n';
  }

  // Add data rows
  logs.forEach(log => {
    const row = [
      formatDateForExport(log.timestamp, options.dateFormat),
      escapeCSVField(log.user?.email || 'Système'),
      escapeCSVField(`${log.user?.nom || ''} ${log.user?.prenom || ''}`.trim() || 'Système'),
      escapeCSVField(formatAuditAction(log.action)),
      escapeCSVField(log.type_ressource),
      escapeCSVField(log.id_ressource || ''),
      escapeCSVField(log.adresse_ip || ''),
      escapeCSVField(log.user_agent || '')
    ];
    csvContent += row.join(',') + '\n';
  });

  // Add statistics if requested
  if (options.includeStatistics) {
    csvContent += '\n\n--- STATISTIQUES ---\n';
    csvContent += generateStatisticsCSV(logs);
  }

  return csvContent;
}

/**
 * Generate statistics section for CSV export
 */
function generateStatisticsCSV(logs: AuditLog[]): string {
  const stats = calculateStatistics(logs);
  let statsContent = '';

  statsContent += `Total des logs,${stats.total}\n`;
  statsContent += `Période,${stats.dateRange.start} - ${stats.dateRange.end}\n`;
  statsContent += '\nActions par type:\n';
  
  stats.actionCounts.forEach(({ action, count }) => {
    statsContent += `${formatAuditAction(action)},${count}\n`;
  });

  statsContent += '\nRessources par type:\n';
  stats.resourceCounts.forEach(({ resource, count }) => {
    statsContent += `${resource},${count}\n`;
  });

  statsContent += '\nUtilisateurs les plus actifs:\n';
  stats.topUsers.forEach(({ user, count }) => {
    statsContent += `${user},${String(count)}\n`;
  });

  return statsContent;
}

/**
 * Generate Excel-compatible data structure
 */
export function generateExcelData(
  logs: AuditLog[],
  options: ExportOptions = { format: 'excel', includeHeaders: true, includeStatistics: false }
): {
  sheets: Array<{
    name: string;
    data: any[][];
    headers?: string[];
  }>;
} {
  const mainHeaders = [
    'Date/Heure',
    'Email Utilisateur',
    'Nom Utilisateur',
    'Action',
    'Type de Ressource',
    'ID Ressource',
    'Adresse IP',
    'Navigateur'
  ];

  const mainData = logs.map(log => [
    formatDateForExport(log.timestamp, options.dateFormat),
    log.user?.email || 'Système',
    `${log.user?.nom || ''} ${log.user?.prenom || ''}`.trim() || 'Système',
    formatAuditAction(log.action),
    log.type_ressource,
    log.id_ressource || '',
    log.adresse_ip || '',
    log.user_agent || ''
  ]);

  const sheets = [
    {
      name: 'Logs d\'audit',
      headers: options.includeHeaders ? mainHeaders : undefined,
      data: mainData
    }
  ];

  // Add statistics sheet if requested
  if (options.includeStatistics) {
    const stats = calculateStatistics(logs);
    const statsData = [
      ['Métrique', 'Valeur'],
      ['Total des logs', stats.total],
      ['Date de début', stats.dateRange.start],
      ['Date de fin', stats.dateRange.end],
      ['', ''],
      ['Actions par type', ''],
      ...stats.actionCounts.map(({ action, count }) => [formatAuditAction(action), count]),
      ['', ''],
      ['Ressources par type', ''],
      ...stats.resourceCounts.map(({ resource, count }) => [resource, count]),
      ['', ''],
      ['Utilisateurs les plus actifs', ''],
      ...stats.topUsers.map(({ user, count }) => [user, count])
    ];

    sheets.push({
      name: 'Statistiques',
      headers: [],
      data: statsData as any
    });
  }

  return { sheets };
}

/**
 * Generate PDF-compatible data structure
 */
export function generatePDFData(
  logs: AuditLog[],
  options: ExportOptions = { format: 'pdf', includeHeaders: true, includeStatistics: false }
): {
  title: string;
  subtitle: string;
  headers: string[];
  data: any[][];
  statistics?: any;
} {
  const headers = [
    'Date/Heure',
    'Utilisateur',
    'Action',
    'Ressource',
    'ID',
    'IP'
  ];

  const data = logs.map(log => [
    formatDateForExport(log.timestamp, 'short'),
    log.user?.email || 'Système',
    formatAuditAction(log.action),
    log.type_ressource,
    log.id_ressource || '-',
    log.adresse_ip || '-'
  ]);

  const result: any = {
    title: 'Rapport d\'Audit',
    subtitle: `Généré le ${new Date().toLocaleDateString('fr-FR')}`,
    headers,
    data
  };

  if (options.includeStatistics) {
    result.statistics = calculateStatistics(logs);
  }

  return result;
}

/**
 * Calculate statistics from audit logs
 */
function calculateStatistics(logs: AuditLog[]) {
  const actionCounts = logs.reduce((acc, log) => {
    acc[log.action] = (acc[log.action] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const resourceCounts = logs.reduce((acc, log) => {
    acc[log.type_ressource] = (acc[log.type_ressource] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const userCounts = logs.reduce((acc, log) => {
    const userKey = log.user?.email || 'Système';
    acc[userKey] = (acc[userKey] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const dates = logs.map(log => new Date(log.timestamp)).sort((a, b) => a.getTime() - b.getTime());
  const dateRange = {
    start: dates.length > 0 ? dates[0].toLocaleDateString('fr-FR') : '',
    end: dates.length > 0 ? dates[dates.length - 1].toLocaleDateString('fr-FR') : ''
  };

  return {
    total: logs.length,
    dateRange,
    actionCounts: Object.entries(actionCounts)
      .map(([action, count]) => ({ action, count }))
      .sort((a, b) => b.count - a.count),
    resourceCounts: Object.entries(resourceCounts)
      .map(([resource, count]) => ({ resource, count }))
      .sort((a, b) => b.count - a.count),
    topUsers: Object.entries(userCounts)
      .map(([user, count]) => ({ user, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10) // Top 10 users
  };
}

/**
 * Format date for export based on format preference
 */
function formatDateForExport(dateString: string, format: 'iso' | 'local' | 'short' = 'local'): string {
  const date = new Date(dateString);
  
  switch (format) {
    case 'iso':
      return date.toISOString();
    case 'short':
      return date.toLocaleDateString('fr-FR') + ' ' + date.toLocaleTimeString('fr-FR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    case 'local':
    default:
      return formatDateWithTime(dateString);
  }
}

/**
 * Escape CSV field to handle commas, quotes, and newlines
 */
function escapeCSVField(field: string): string {
  if (field.includes(',') || field.includes('"') || field.includes('\n')) {
    return `"${field.replace(/"/g, '""')}"`;
  }
  return field;
}

/**
 * Group logs by specified criteria
 */
export function groupLogs(logs: AuditLog[], groupBy: 'user' | 'action' | 'resource' | 'date'): Record<string, AuditLog[]> {
  return logs.reduce((groups, log) => {
    let key: string;
    
    switch (groupBy) {
      case 'user':
        key = log.user?.email || 'Système';
        break;
      case 'action':
        key = log.action;
        break;
      case 'resource':
        key = log.type_ressource;
        break;
      case 'date':
        key = new Date(log.timestamp).toLocaleDateString('fr-FR');
        break;
      default:
        key = 'all';
    }
    
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(log);
    
    return groups;
  }, {} as Record<string, AuditLog[]>);
}

/**
 * Filter logs based on criteria
 */
export function filterLogs(logs: AuditLog[], filters: {
  startDate?: Date;
  endDate?: Date;
  actions?: string[];
  resources?: string[];
  users?: string[];
  search?: string;
}): AuditLog[] {
  return logs.filter(log => {
    // Date range filter
    if (filters.startDate || filters.endDate) {
      const logDate = new Date(log.timestamp);
      if (filters.startDate && logDate < filters.startDate) return false;
      if (filters.endDate && logDate > filters.endDate) return false;
    }
    
    // Action filter
    if (filters.actions && filters.actions.length > 0) {
      if (!filters.actions.includes(log.action)) return false;
    }
    
    // Resource filter
    if (filters.resources && filters.resources.length > 0) {
      if (!filters.resources.includes(log.type_ressource)) return false;
    }
    
    // User filter
    if (filters.users && filters.users.length > 0) {
      const userEmail = log.user?.email || 'Système';
      if (!filters.users.includes(userEmail)) return false;
    }
    
    // Search filter
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      const searchableText = [
        log.user?.email,
        log.user?.nom,
        log.user?.prenom,
        log.type_ressource,
        log.id_ressource,
        log.adresse_ip,
        formatAuditAction(log.action)
      ].join(' ').toLowerCase();
      
      if (!searchableText.includes(searchTerm)) return false;
    }
    
    return true;
  });
}

/**
 * Sort logs based on criteria
 */
export function sortLogs(logs: AuditLog[], sortBy: 'timestamp' | 'user' | 'action' | 'resource', order: 'asc' | 'desc' = 'desc'): AuditLog[] {
  return [...logs].sort((a, b) => {
    let comparison = 0;
    
    switch (sortBy) {
      case 'timestamp':
        comparison = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
        break;
      case 'user':
        const userA = a.user?.email || 'Système';
        const userB = b.user?.email || 'Système';
        comparison = userA.localeCompare(userB);
        break;
      case 'action':
        comparison = a.action.localeCompare(b.action);
        break;
      case 'resource':
        comparison = a.type_ressource.localeCompare(b.type_ressource);
        break;
    }
    
    return order === 'desc' ? -comparison : comparison;
  });
}

/**
 * Generate filename for export
 */
export function generateExportFilename(format: string, filters?: any): string {
  const timestamp = new Date().toISOString().split('T')[0];
  let filename = `audit_logs_${timestamp}`;
  
  if (filters?.startDate && filters?.endDate) {
    const start = filters.startDate.toISOString().split('T')[0];
    const end = filters.endDate.toISOString().split('T')[0];
    filename += `_${start}_to_${end}`;
  }
  
  return `${filename}.${format}`;
}