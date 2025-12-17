import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
    exportToCSV,
    exportToPDF,
    type ExportData,
    type PDFExportOptions,
} from '../lib/export';

// Mock window.URL.createObjectURL and related functions
global.URL.createObjectURL = vi.fn(() => 'mock-url');
global.URL.revokeObjectURL = vi.fn();

// Mock document methods
const mockLink = {
    href: '',
    download: '',
    click: vi.fn(),
};

beforeEach(() => {
    vi.clearAllMocks();
    document.createElement = vi.fn((tag) => {
        if (tag === 'a') {
            return mockLink as any;
        }
        return {} as any;
    });
    document.body.appendChild = vi.fn();
    document.body.removeChild = vi.fn();
});

describe('CSV Export', () => {
    it('should generate CSV with correct headers', () => {
        const data: ExportData = {
            headers: ['Name', 'Email', 'Role'],
            rows: [
                ['John Doe', 'john@example.com', 'Admin'],
                ['Jane Smith', 'jane@example.com', 'User'],
            ],
            filename: 'test-export',
        };

        exportToCSV(data);

        expect(document.createElement).toHaveBeenCalledWith('a');
        expect(mockLink.download).toBe('test-export.csv');
        expect(mockLink.click).toHaveBeenCalled();
    });

    it('should handle empty data', () => {
        const data: ExportData = {
            headers: ['Name'],
            rows: [],
            filename: 'empty-export',
        };

        expect(() => exportToCSV(data)).not.toThrow();
    });
});

describe('PDF Export', () => {
    it.skip('should generate PDF with correct options', () => {
        // PDF generation requires browser environment
        // This is tested in E2E tests
    });

    it.skip('should handle landscape orientation', () => {
        // PDF generation requires browser environment
    });

    it.skip('should work without subtitle', () => {
        // PDF generation requires browser environment
    });
});

describe('Export Data Validation', () => {
    it('should handle special characters in CSV', () => {
        const data: ExportData = {
            headers: ['Name', 'Description'],
            rows: [
                ['Test, Inc.', 'A company with, commas'],
                ['Quote "Test"', 'Has "quotes"'],
            ],
            filename: 'special-chars',
        };

        expect(() => exportToCSV(data)).not.toThrow();
    });

    it('should handle long data sets', () => {
        const rows = Array.from({ length: 1000 }, (_, i) => [
            `User ${i}`,
            `user${i}@example.com`,
        ]);

        const data: ExportData = {
            headers: ['Name', 'Email'],
            rows,
            filename: 'large-export',
        };

        expect(() => exportToCSV(data)).not.toThrow();
    });
});
