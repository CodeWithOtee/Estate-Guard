import Papa from 'papaparse';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { formatDate } from './utils';

// ============================================
// CSV Export
// ============================================

export interface ExportData {
    headers: string[];
    rows: any[][];
    filename: string;
}

export function exportToCSV(data: ExportData): void {
    const csv = Papa.unparse({
        fields: data.headers,
        data: data.rows,
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    downloadFile(blob, `${data.filename}.csv`);
}

// ============================================
// PDF Export
// ============================================

export interface PDFExportOptions {
    title: string;
    subtitle?: string;
    headers: string[];
    rows: any[][];
    filename: string;
    orientation?: 'portrait' | 'landscape';
}

export function exportToPDF(options: PDFExportOptions): void {
    const {
        title,
        subtitle,
        headers,
        rows,
        filename,
        orientation = 'portrait',
    } = options;

    const doc = new jsPDF({
        orientation,
        unit: 'mm',
        format: 'a4',
    });

    // Add title
    doc.setFontSize(18);
    doc.setTextColor(27, 170, 89); // Brand green
    doc.text(title, 14, 20);

    // Add subtitle if provided
    if (subtitle) {
        doc.setFontSize(11);
        doc.setTextColor(100, 100, 100);
        doc.text(subtitle, 14, 28);
    }

    // Add generation date
    doc.setFontSize(9);
    doc.setTextColor(150, 150, 150);
    doc.text(`Generated: ${formatDate(new Date())}`, 14, subtitle ? 34 : 28);

    // Add table
    (doc as any).autoTable({
        head: [headers],
        body: rows,
        startY: subtitle ? 40 : 34,
        theme: 'grid',
        headStyles: {
            fillColor: [27, 170, 89], // Brand green
            textColor: [255, 255, 255],
            fontStyle: 'bold',
            halign: 'left',
        },
        styles: {
            fontSize: 9,
            cellPadding: 3,
        },
        alternateRowStyles: {
            fillColor: [245, 247, 246],
        },
        margin: { top: 40, left: 14, right: 14 },
    });

    // Add footer with page numbers
    const pageCount = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(
            `Page ${i} of ${pageCount}`,
            doc.internal.pageSize.width / 2,
            doc.internal.pageSize.height - 10,
            { align: 'center' }
        );
    }

    // Save PDF
    doc.save(`${filename}.pdf`);
}

// ============================================
// Event Report Export
// ============================================

export interface EventReportData {
    id: string;
    type: string;
    timestamp: Date;
    passCode?: string;
    visitorName?: string;
    vehiclePlate?: string;
    guardName: string;
    homeNumber: string;
    notes?: string;
}

export function exportEventReport(
    events: EventReportData[],
    format: 'csv' | 'pdf',
    dateRange?: { from: Date; to: Date }
): void {
    const headers = [
        'Date/Time',
        'Type',
        'Visitor/Vehicle',
        'Pass Code',
        'Home',
        'Guard',
        'Notes',
    ];

    const rows = events.map((event) => [
        formatDate(event.timestamp),
        event.type.toUpperCase(),
        event.visitorName || event.vehiclePlate || 'N/A',
        event.passCode || 'N/A',
        event.homeNumber,
        event.guardName,
        event.notes || '',
    ]);

    const dateRangeStr = dateRange
        ? `${formatDate(dateRange.from)} to ${formatDate(dateRange.to)}`
        : 'All Time';

    const filename = `event-report-${Date.now()}`;

    if (format === 'csv') {
        exportToCSV({
            headers,
            rows,
            filename,
        });
    } else {
        exportToPDF({
            title: 'Event Report',
            subtitle: `Period: ${dateRangeStr}`,
            headers,
            rows,
            filename,
            orientation: 'landscape',
        });
    }
}

// ============================================
// Visitor Pass Report Export
// ============================================

export interface PassReportData {
    code: string;
    visitorName: string;
    purpose: string;
    validFrom: Date;
    validTo: Date;
    status: string;
    homeNumber: string;
    residentName: string;
    vehiclePlate?: string;
}

export function exportPassReport(
    passes: PassReportData[],
    format: 'csv' | 'pdf'
): void {
    const headers = [
        'Pass Code',
        'Visitor Name',
        'Purpose',
        'Valid From',
        'Valid To',
        'Status',
        'Home',
        'Resident',
        'Vehicle',
    ];

    const rows = passes.map((pass) => [
        pass.code,
        pass.visitorName,
        pass.purpose,
        formatDate(pass.validFrom),
        formatDate(pass.validTo),
        pass.status.toUpperCase(),
        pass.homeNumber,
        pass.residentName,
        pass.vehiclePlate || 'N/A',
    ]);

    const filename = `pass-report-${Date.now()}`;

    if (format === 'csv') {
        exportToCSV({
            headers,
            rows,
            filename,
        });
    } else {
        exportToPDF({
            title: 'Visitor Pass Report',
            subtitle: `Total Passes: ${passes.length}`,
            headers,
            rows,
            filename,
            orientation: 'landscape',
        });
    }
}

// ============================================
// Resident Activity Report Export
// ============================================

export interface ResidentActivityData {
    residentName: string;
    homeNumber: string;
    totalPasses: number;
    activePasses: number;
    expiredPasses: number;
    revokedPasses: number;
    lastActivity: Date;
}

export function exportResidentActivityReport(
    residents: ResidentActivityData[],
    format: 'csv' | 'pdf'
): void {
    const headers = [
        'Resident',
        'Home',
        'Total Passes',
        'Active',
        'Expired',
        'Revoked',
        'Last Activity',
    ];

    const rows = residents.map((resident) => [
        resident.residentName,
        resident.homeNumber,
        resident.totalPasses.toString(),
        resident.activePasses.toString(),
        resident.expiredPasses.toString(),
        resident.revokedPasses.toString(),
        formatDate(resident.lastActivity),
    ]);

    const filename = `resident-activity-${Date.now()}`;

    if (format === 'csv') {
        exportToCSV({
            headers,
            rows,
            filename,
        });
    } else {
        exportToPDF({
            title: 'Resident Activity Report',
            subtitle: `Total Residents: ${residents.length}`,
            headers,
            rows,
            filename,
        });
    }
}

// ============================================
// Audit Log Export
// ============================================

export interface AuditLogData {
    timestamp: Date;
    userId: string;
    userName: string;
    action: string;
    resource: string;
    details?: string;
    ipAddress?: string;
}

export function exportAuditLog(
    logs: AuditLogData[],
    format: 'csv' | 'pdf',
    dateRange?: { from: Date; to: Date }
): void {
    const headers = [
        'Timestamp',
        'User',
        'Action',
        'Resource',
        'Details',
        'IP Address',
    ];

    const rows = logs.map((log) => [
        formatDate(log.timestamp),
        log.userName,
        log.action,
        log.resource,
        log.details || '',
        log.ipAddress || 'N/A',
    ]);

    const dateRangeStr = dateRange
        ? `${formatDate(dateRange.from)} to ${formatDate(dateRange.to)}`
        : 'All Time';

    const filename = `audit-log-${Date.now()}`;

    if (format === 'csv') {
        exportToCSV({
            headers,
            rows,
            filename,
        });
    } else {
        exportToPDF({
            title: 'Audit Log',
            subtitle: `Period: ${dateRangeStr}`,
            headers,
            rows,
            filename,
            orientation: 'landscape',
        });
    }
}

// ============================================
// Helper Functions
// ============================================

function downloadFile(blob: Blob, filename: string): void {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
}
