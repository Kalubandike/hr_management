import { AuditLog } from '@/types/user_app';
import { auditLogService } from './userAppService';
import { 
  generateCSV, 
  generateExcelData, 
  generatePDFData, 
  ExportOptions,
  filterLogs,
  sortLogs,
  groupLogs,
  generateExportFilename
} from '@/utils/auditExportUtils';

export interface AuditReportConfig {
  format: 'csv' | 'excel' | 'pdf';
  filters: {
    startDate?: Date;
    endDate?: Date;
    actions?: string[];
    resources?: string[];
    users?: string[];
    search?: string;
  };
  options: {
    includeHeaders: boolean;
    includeStatistics: boolean;
    includeDetails: boolean;
    groupBy?: 'user' | 'action' | 'resource' | 'date' | 'none';
    sortBy: 'timestamp' | 'user' | 'action' | 'resource';
    sortOrder: 'asc' | 'desc';
    dateFormat?: 'iso' | 'local' | 'short';
    maxRecords?: number;
  };
  metadata?: {
    title?: string;
    description?: string;
    generatedBy?: string;
    department?: string;
  };
}

export class AuditReportService {
  /**
   * Generate a comprehensive audit report
   */
  static async generateReport(config: AuditReportConfig): Promise<{
    data: any;
    filename: string;
    mimeType: string;
    size: number;
  }> {
    // Fetch audit logs based on filters
    const logs = await this.fetchFilteredLogs(config.filters);
    
    // Apply additional filtering and sorting
    const processedLogs = this.processLogs(logs, config);
    
    // Generate report based on format
    let data: any;
    let mimeType: string;
    
    switch (config.format) {
      case 'csv':
        data = this.generateCSVReport(processedLogs, config);
        mimeType = 'text/csv';
        break;
      case 'excel':
        data = this.generateExcelReport(processedLogs, config);
        mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
        break;
      case 'pdf':
        data = this.generatePDFReport(processedLogs, config);
        mimeType = 'application/pdf';
        break;
      default:
        throw new Error(`Unsupported format: ${config.format}`);
    }
    
    const filename = generateExportFilename(config.format, config.filters);
    const size = this.calculateDataSize(data);
    
    return {
      data,
      filename,
      mimeType,
      size
    };
  }

  /**
   * Fetch logs from the API with filters
   */
  private static async fetchFilteredLogs(filters: AuditReportConfig['filters']): Promise<AuditLog[]> {
    const apiFilters: any = {};
    
    if (filters.startDate) {
      apiFilters.start_date = filters.startDate.toISOString().split('T')[0];
    }
    if (filters.endDate) {
      apiFilters.end_date = filters.endDate.toISOString().split('T')[0];
    }
    if (filters.actions && filters.actions.length > 0) {
      apiFilters.action = filters.actions.join(',');
    }
    if (filters.resources && filters.resources.length > 0) {
      apiFilters.type_ressource = filters.resources.join(',');
    }
    if (filters.users && filters.users.length > 0) {
      apiFilters.user_id = filters.users.join(',');
    }
    if (filters.search) {
      apiFilters.search = filters.search;
    }
    
    // Fetch all pages of results
    let allLogs: AuditLog[] = [];
    let page = 1;
    let hasMore = true;
    
    while (hasMore) {
      const response = await auditLogService.getWithFilters({
        ...apiFilters,
        page,
        limit: 100 // Fetch in batches of 100
      });
      
      allLogs = allLogs.concat(response.results);
      hasMore = response.next !== null;
      page++;
    }
    
    return allLogs;
  }

  /**
   * Process logs (filter, sort, group)
   */
  private static processLogs(logs: AuditLog[], config: AuditReportConfig): AuditLog[] {
    let processedLogs = [...logs];
    
    // Apply client-side filtering if needed
    processedLogs = filterLogs(processedLogs, config.filters);
    
    // Sort logs
    processedLogs = sortLogs(processedLogs, config.options.sortBy, config.options.sortOrder);
    
    // Limit records if specified
    if (config.options.maxRecords && config.options.maxRecords > 0) {
      processedLogs = processedLogs.slice(0, config.options.maxRecords);
    }
    
    return processedLogs;
  }

  /**
   * Generate CSV report
   */
  private static generateCSVReport(logs: AuditLog[], config: AuditReportConfig): string {
    const exportOptions: ExportOptions = {
      format: 'csv',
      includeHeaders: config.options.includeHeaders,
      includeStatistics: config.options.includeStatistics,
      dateFormat: config.options.dateFormat || 'local'
    };
    
    let csvContent = '';
    
    // Add metadata header if provided
    if (config.metadata) {
      csvContent += this.generateMetadataHeader(config.metadata);
      csvContent += '\n\n';
    }
    
    // Group logs if requested
    if (config.options.groupBy && config.options.groupBy !== 'none') {
      const groupedLogs = groupLogs(logs, config.options.groupBy);
      
      Object.entries(groupedLogs).forEach(([groupName, groupLogs]) => {
        csvContent += `--- ${groupName.toUpperCase()} ---\n`;
        csvContent += generateCSV(groupLogs, exportOptions);
        csvContent += '\n';
      });
    } else {
      csvContent += generateCSV(logs, exportOptions);
    }
    
    return csvContent;
  }

  /**
   * Generate Excel report
   */
  private static generateExcelReport(logs: AuditLog[], config: AuditReportConfig): any {
    const exportOptions: ExportOptions = {
      format: 'excel',
      includeHeaders: config.options.includeHeaders,
      includeStatistics: config.options.includeStatistics,
      dateFormat: config.options.dateFormat || 'local'
    };
    
    let excelData;
    
    // Group logs if requested
    if (config.options.groupBy && config.options.groupBy !== 'none') {
      const groupedLogs = groupLogs(logs, config.options.groupBy);
      const sheets: any[] = [];
      
      Object.entries(groupedLogs).forEach(([groupName, groupLogs]) => {
        const groupData = generateExcelData(groupLogs, exportOptions);
        sheets.push({
          name: groupName,
          ...groupData.sheets[0]
        });
      });
      
      // Add statistics sheet if requested
      if (config.options.includeStatistics) {
        const statsData = generateExcelData(logs, exportOptions);
        const statsSheet = statsData.sheets.find(sheet => sheet.name === 'Statistiques');
        if (statsSheet) {
          sheets.push(statsSheet);
        }
      }
      
      excelData = { sheets };
    } else {
      excelData = generateExcelData(logs, exportOptions);
    }
    
    // Add metadata sheet if provided
    if (config.metadata) {
      const metadataSheet = {
        name: 'Métadonnées',
        data: Object.entries(config.metadata).map(([key, value]) => [key, value])
      };
      excelData.sheets.unshift(metadataSheet);
    }
    
    return excelData;
  }

  /**
   * Generate PDF report
   */
  private static generatePDFReport(logs: AuditLog[], config: AuditReportConfig): any {
    const exportOptions: ExportOptions = {
      format: 'pdf',
      includeHeaders: config.options.includeHeaders,
      includeStatistics: config.options.includeStatistics,
      dateFormat: config.options.dateFormat || 'short'
    };
    
    const pdfData = generatePDFData(logs, exportOptions);
    
    // Add metadata
    if (config.metadata) {
      pdfData.title = config.metadata.title || pdfData.title;
      pdfData.subtitle = config.metadata.description || pdfData.subtitle;
    }
    
    // Add grouping information if requested
    // if (config.options.groupBy && config.options.groupBy !== 'none') {
    //   const groupedLogs = groupLogs(logs, config.options.groupBy);
    //   pdfData.groups = Object.entries(groupedLogs).map(([groupName, groupLogs]) => ({
    //     name: groupName,
    //     count: groupLogs.length,
    //     data: groupLogs.map(log => [
    //       log.timestamp,
    //       log.user?.email || 'Système',
    //       log.action,
    //       log.type_ressource,
    //       log.id_ressource || '-',
    //       log.adresse_ip || '-'
    //     ])
    //   }));
    // }
    
    return pdfData;
  }

  /**
   * Generate metadata header for reports
   */
  private static generateMetadataHeader(metadata: NonNullable<AuditReportConfig['metadata']>): string {
    let header = '--- MÉTADONNÉES DU RAPPORT ---\n';
    
    if (metadata.title) header += `Titre: ${metadata.title}\n`;
    if (metadata.description) header += `Description: ${metadata.description}\n`;
    if (metadata.generatedBy) header += `Généré par: ${metadata.generatedBy}\n`;
    if (metadata.department) header += `Département: ${metadata.department}\n`;
    
    header += `Date de génération: ${new Date().toLocaleString('fr-FR')}\n`;
    
    return header;
  }

  /**
   * Calculate approximate data size
   */
  private static calculateDataSize(data: any): number {
    if (typeof data === 'string') {
      return new Blob([data]).size;
    }
    
    // For objects, estimate size based on JSON serialization
    return new Blob([JSON.stringify(data)]).size;
  }

  /**
   * Get available export formats
   */
  static getAvailableFormats(): Array<{
    value: string;
    label: string;
    description: string;
    mimeType: string;
  }> {
    return [
      {
        value: 'csv',
        label: 'CSV',
        description: 'Fichier de valeurs séparées par des virgules',
        mimeType: 'text/csv'
      },
      {
        value: 'excel',
        label: 'Excel',
        description: 'Classeur Microsoft Excel',
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      },
      {
        value: 'pdf',
        label: 'PDF',
        description: 'Document PDF',
        mimeType: 'application/pdf'
      }
    ];
  }

  /**
   * Validate report configuration
   */
  static validateConfig(config: AuditReportConfig): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    // Validate format
    if (!['csv', 'excel', 'pdf'].includes(config.format)) {
      errors.push('Format de rapport invalide');
    }
    
    // Validate date range
    if (config.filters.startDate && config.filters.endDate) {
      if (config.filters.startDate > config.filters.endDate) {
        errors.push('La date de début doit être antérieure à la date de fin');
      }
    }
    
    // Validate max records
    if (config.options.maxRecords && config.options.maxRecords < 1) {
      errors.push('Le nombre maximum d\'enregistrements doit être supérieur à 0');
    }
    
    // Validate sort options
    if (!['timestamp', 'user', 'action', 'resource'].includes(config.options.sortBy)) {
      errors.push('Critère de tri invalide');
    }
    
    if (!['asc', 'desc'].includes(config.options.sortOrder)) {
      errors.push('Ordre de tri invalide');
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Get report preview (first 10 records)
   */
  static async getReportPreview(config: Partial<AuditReportConfig>): Promise<AuditLog[]> {
    const previewConfig: AuditReportConfig = {
      format: 'csv',
      filters: config.filters || {},
      options: {
        includeHeaders: true,
        includeStatistics: false,
        includeDetails: true,
        sortBy: config.options?.sortBy || 'timestamp',
        sortOrder: config.options?.sortOrder || 'desc',
        maxRecords: 10
      }
    };
    
    const logs = await this.fetchFilteredLogs(previewConfig.filters);
    return this.processLogs(logs, previewConfig);
  }
}