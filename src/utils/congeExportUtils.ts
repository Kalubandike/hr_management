import { DemandeConge, SoldeConge, CongeStats } from '@/types/conge_app';
import { formatDate } from './formatters';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

/**
 * Utility functions for conge export functionality
 */

export interface CongeExportOptions {
  format: 'csv' | 'excel' | 'pdf';
  includeHeaders: boolean;
  includeStatistics?: boolean;
  title?: string;
  filters?: Record<string, any>;
}

/**
 * Escape CSV field to handle commas, quotes, and newlines
 */
function escapeCSVField(field: any): string {
  if (field === null || field === undefined) return '';
  const str = String(field);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Get status label in French
 */
function getStatutLabel(statut: string): string {
  const labels: Record<string, string> = {
    'BROUILLON': 'Brouillon',
    'EN_ATTENTE': 'En attente',
    'APPROUVEE': 'Approuvée',
    'REJETEE': 'Rejetée',
    'ANNULEE': 'Annulée',
  };
  return labels[statut] || statut;
}

/**
 * Generate CSV content from demandes
 */
export function generateDemandesCSV(
  demandes: DemandeConge[],
  options: CongeExportOptions = { format: 'csv', includeHeaders: true }
): string {
  const headers = [
    'Employé',
    'Type de congé',
    'Date début',
    'Date fin',
    'Jours ouvrables',
    'Statut',
    'Motif',
    'Date création',
  ];

  let csvContent = '';

  // Add headers
  if (options.includeHeaders) {
    csvContent += headers.join(',') + '\n';
  }

  // Add data rows
  demandes.forEach(demande => {
    const employeNom = demande.employe
      ? `${demande.employe.nom} ${demande.employe.prenom}`
      : 'N/A';
    const typeConge = demande.type_conge?.nom || 'N/A';

    const row = [
      escapeCSVField(employeNom),
      escapeCSVField(typeConge),
      escapeCSVField(formatDate(demande.date_debut)),
      escapeCSVField(formatDate(demande.date_fin)),
      escapeCSVField(demande.nb_jours_ouvrables),
      escapeCSVField(getStatutLabel(demande.statut)),
      escapeCSVField(demande.motif || ''),
      escapeCSVField(formatDate(demande.created_at)),
    ];
    csvContent += row.join(',') + '\n';
  });

  return csvContent;
}

/**
 * Generate CSV content from soldes
 */
export function generateSoldesCSV(
  soldes: SoldeConge[],
  options: CongeExportOptions = { format: 'csv', includeHeaders: true }
): string {
  const headers = [
    'Employé',
    'Type de congé',
    'Année',
    'Jours acquis',
    'Jours utilisés',
    'Jours reportés',
    'Jours disponibles',
  ];

  let csvContent = '';

  // Add headers
  if (options.includeHeaders) {
    csvContent += headers.join(',') + '\n';
  }

  // Add data rows
  soldes.forEach(solde => {
    const employeNom = solde.employe
      ? `${solde.employe.nom} ${solde.employe.prenom}`
      : 'N/A';
    const typeConge = solde.type_conge?.nom || 'N/A';
    const joursDisponibles = solde.jours_disponibles ?? 
      (solde.jours_acquis + solde.jours_reportes - solde.jours_utilises);

    const row = [
      escapeCSVField(employeNom),
      escapeCSVField(typeConge),
      escapeCSVField(solde.annee),
      escapeCSVField(solde.jours_acquis),
      escapeCSVField(solde.jours_utilises),
      escapeCSVField(solde.jours_reportes),
      escapeCSVField(joursDisponibles),
    ];
    csvContent += row.join(',') + '\n';
  });

  return csvContent;
}

/**
 * Generate Excel workbook from demandes
 */
export function generateDemandesExcel(
  demandes: DemandeConge[],
  options: CongeExportOptions = { format: 'excel', includeHeaders: true }
): XLSX.WorkBook {
  const workbook = XLSX.utils.book_new();

  // Prepare data
  const data = demandes.map(demande => {
    const employeNom = demande.employe
      ? `${demande.employe.nom} ${demande.employe.prenom}`
      : 'N/A';
    const typeConge = demande.type_conge?.nom || 'N/A';

    return {
      'Employé': employeNom,
      'Type de congé': typeConge,
      'Date début': formatDate(demande.date_debut),
      'Date fin': formatDate(demande.date_fin),
      'Jours ouvrables': demande.nb_jours_ouvrables,
      'Statut': getStatutLabel(demande.statut),
      'Motif': demande.motif || '',
      'Date création': formatDate(demande.created_at),
    };
  });

  // Create worksheet
  const worksheet = XLSX.utils.json_to_sheet(data);

  // Set column widths
  worksheet['!cols'] = [
    { wch: 25 }, // Employé
    { wch: 20 }, // Type de congé
    { wch: 12 }, // Date début
    { wch: 12 }, // Date fin
    { wch: 15 }, // Jours ouvrables
    { wch: 12 }, // Statut
    { wch: 30 }, // Motif
    { wch: 18 }, // Date création
  ];

  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Demandes de congés');

  // Add statistics sheet if requested
  if (options.includeStatistics && demandes.length > 0) {
    const statsData = generateDemandesStatistics(demandes);
    const statsWorksheet = XLSX.utils.json_to_sheet(statsData);
    XLSX.utils.book_append_sheet(workbook, statsWorksheet, 'Statistiques');
  }

  return workbook;
}

/**
 * Generate Excel workbook from soldes
 */
export function generateSoldesExcel(
  soldes: SoldeConge[],
  options: CongeExportOptions = { format: 'excel', includeHeaders: true }
): XLSX.WorkBook {
  const workbook = XLSX.utils.book_new();

  // Prepare data
  const data = soldes.map(solde => {
    const employeNom = solde.employe
      ? `${solde.employe.nom} ${solde.employe.prenom}`
      : 'N/A';
    const typeConge = solde.type_conge?.nom || 'N/A';
    const joursDisponibles = solde.jours_disponibles ?? 
      (solde.jours_acquis + solde.jours_reportes - solde.jours_utilises);

    return {
      'Employé': employeNom,
      'Type de congé': typeConge,
      'Année': solde.annee,
      'Jours acquis': solde.jours_acquis,
      'Jours utilisés': solde.jours_utilises,
      'Jours reportés': solde.jours_reportes,
      'Jours disponibles': joursDisponibles,
    };
  });

  // Create worksheet
  const worksheet = XLSX.utils.json_to_sheet(data);

  // Set column widths
  worksheet['!cols'] = [
    { wch: 25 }, // Employé
    { wch: 20 }, // Type de congé
    { wch: 10 }, // Année
    { wch: 15 }, // Jours acquis
    { wch: 15 }, // Jours utilisés
    { wch: 15 }, // Jours reportés
    { wch: 18 }, // Jours disponibles
  ];

  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Soldes de congés');

  return workbook;
}

/**
 * Generate PDF from demandes
 */
export function generateDemandesPDF(
  demandes: DemandeConge[],
  options: CongeExportOptions = { format: 'pdf', includeHeaders: true, title: 'Rapport des demandes de congés' }
): jsPDF {
  const doc = new jsPDF();

  // Add title
  doc.setFontSize(18);
  doc.text(options.title || 'Rapport des demandes de congés', 14, 20);

  // Add generation date
  doc.setFontSize(10);
  doc.text(`Généré le: ${new Date().toLocaleDateString('fr-FR')}`, 14, 28);

  // Add filters if provided
  if (options.filters) {
    let yPos = 35;
    doc.setFontSize(9);
    doc.text('Filtres appliqués:', 14, yPos);
    yPos += 5;
    Object.entries(options.filters).forEach(([key, value]) => {
      if (value) {
        doc.text(`  ${key}: ${value}`, 14, yPos);
        yPos += 5;
      }
    });
  }

  // Prepare table data
  const tableData = demandes.map(demande => {
    const employeNom = demande.employe
      ? `${demande.employe.nom} ${demande.employe.prenom}`
      : 'N/A';
    const typeConge = demande.type_conge?.nom || 'N/A';

    return [
      employeNom,
      typeConge,
      formatDate(demande.date_debut),
      formatDate(demande.date_fin),
      demande.nb_jours_ouvrables.toString(),
      getStatutLabel(demande.statut),
    ];
  });

  // Add table
  autoTable(doc, {
    startY: options.filters ? 50 : 35,
    head: [['Employé', 'Type', 'Début', 'Fin', 'Jours', 'Statut']],
    body: tableData,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [66, 139, 202] },
    alternateRowStyles: { fillColor: [245, 245, 245] },
  });

  // Add statistics if requested
  if (options.includeStatistics && demandes.length > 0) {
    const finalY = (doc as any).lastAutoTable.finalY || 35;
    doc.setFontSize(12);
    doc.text('Statistiques', 14, finalY + 10);

    const stats = calculateDemandesStats(demandes);
    const statsData = [
      ['Total demandes', stats.total.toString()],
      ['Approuvées', stats.approuvees.toString()],
      ['En attente', stats.enAttente.toString()],
      ['Rejetées', stats.rejetees.toString()],
      ['Total jours', stats.totalJours.toString()],
    ];

    autoTable(doc, {
      startY: finalY + 15,
      body: statsData,
      styles: { fontSize: 9 },
      theme: 'plain',
    });
  }

  return doc;
}

/**
 * Generate PDF from soldes
 */
export function generateSoldesPDF(
  soldes: SoldeConge[],
  options: CongeExportOptions = { format: 'pdf', includeHeaders: true, title: 'Rapport des soldes de congés' }
): jsPDF {
  const doc = new jsPDF();

  // Add title
  doc.setFontSize(18);
  doc.text(options.title || 'Rapport des soldes de congés', 14, 20);

  // Add generation date
  doc.setFontSize(10);
  doc.text(`Généré le: ${new Date().toLocaleDateString('fr-FR')}`, 14, 28);

  // Prepare table data
  const tableData = soldes.map(solde => {
    const employeNom = solde.employe
      ? `${solde.employe.nom} ${solde.employe.prenom}`
      : 'N/A';
    const typeConge = solde.type_conge?.nom || 'N/A';
    const joursDisponibles = solde.jours_disponibles ?? 
      (solde.jours_acquis + solde.jours_reportes - solde.jours_utilises);

    return [
      employeNom,
      typeConge,
      solde.annee.toString(),
      solde.jours_acquis.toString(),
      solde.jours_utilises.toString(),
      solde.jours_reportes.toString(),
      joursDisponibles.toString(),
    ];
  });

  // Add table
  autoTable(doc, {
    startY: 35,
    head: [['Employé', 'Type', 'Année', 'Acquis', 'Utilisés', 'Reportés', 'Disponibles']],
    body: tableData,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [66, 139, 202] },
    alternateRowStyles: { fillColor: [245, 245, 245] },
  });

  return doc;
}

/**
 * Generate statistics from demandes
 */
function generateDemandesStatistics(demandes: DemandeConge[]): any[] {
  const stats = calculateDemandesStats(demandes);

  return [
    { 'Statistique': 'Total demandes', 'Valeur': stats.total },
    { 'Statistique': 'Approuvées', 'Valeur': stats.approuvees },
    { 'Statistique': 'En attente', 'Valeur': stats.enAttente },
    { 'Statistique': 'Rejetées', 'Valeur': stats.rejetees },
    { 'Statistique': 'Annulées', 'Valeur': stats.annulees },
    { 'Statistique': 'Total jours', 'Valeur': stats.totalJours },
  ];
}

/**
 * Calculate statistics from demandes
 */
function calculateDemandesStats(demandes: DemandeConge[]) {
  return {
    total: demandes.length,
    approuvees: demandes.filter(d => d.statut === 'APPROUVEE').length,
    enAttente: demandes.filter(d => d.statut === 'EN_ATTENTE').length,
    rejetees: demandes.filter(d => d.statut === 'REJETEE').length,
    annulees: demandes.filter(d => d.statut === 'ANNULEE').length,
    totalJours: demandes.reduce((sum, d) => sum + d.nb_jours_ouvrables, 0),
  };
}

/**
 * Download file helper
 */
export function downloadFile(content: string | Blob, filename: string, mimeType: string) {
  const blob = typeof content === 'string' 
    ? new Blob([content], { type: mimeType })
    : content;
  
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

/**
 * Export demandes to file
 */
export function exportDemandes(
  demandes: DemandeConge[],
  format: 'csv' | 'excel' | 'pdf',
  options?: Partial<CongeExportOptions>
) {
  const timestamp = new Date().toISOString().split('T')[0];
  const defaultOptions: CongeExportOptions = {
    format,
    includeHeaders: true,
    includeStatistics: true,
    title: 'Rapport des demandes de congés',
    ...options,
  };

  switch (format) {
    case 'csv': {
      const csv = generateDemandesCSV(demandes, defaultOptions);
      downloadFile(csv, `demandes_conges_${timestamp}.csv`, 'text/csv;charset=utf-8;');
      break;
    }
    case 'excel': {
      const workbook = generateDemandesExcel(demandes, defaultOptions);
      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      downloadFile(blob, `demandes_conges_${timestamp}.xlsx`, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      break;
    }
    case 'pdf': {
      const pdf = generateDemandesPDF(demandes, defaultOptions);
      pdf.save(`demandes_conges_${timestamp}.pdf`);
      break;
    }
  }
}

/**
 * Export soldes to file
 */
export function exportSoldes(
  soldes: SoldeConge[],
  format: 'csv' | 'excel' | 'pdf',
  options?: Partial<CongeExportOptions>
) {
  const timestamp = new Date().toISOString().split('T')[0];
  const defaultOptions: CongeExportOptions = {
    format,
    includeHeaders: true,
    title: 'Rapport des soldes de congés',
    ...options,
  };

  switch (format) {
    case 'csv': {
      const csv = generateSoldesCSV(soldes, defaultOptions);
      downloadFile(csv, `soldes_conges_${timestamp}.csv`, 'text/csv;charset=utf-8;');
      break;
    }
    case 'excel': {
      const workbook = generateSoldesExcel(soldes, defaultOptions);
      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      downloadFile(blob, `soldes_conges_${timestamp}.xlsx`, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      break;
    }
    case 'pdf': {
      const pdf = generateSoldesPDF(soldes, defaultOptions);
      pdf.save(`soldes_conges_${timestamp}.pdf`);
      break;
    }
  }
}
