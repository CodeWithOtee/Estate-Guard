'use client';

import { useState } from 'react';
import { FileDown, FileSpreadsheet, Calendar, Users, Shield, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/lib/store';
import {
    exportEventReport,
    exportPassReport,
    exportResidentActivityReport,
    exportAuditLog,
    type EventReportData,
    type PassReportData,
    type ResidentActivityData,
    type AuditLogData,
} from '@/lib/export';

type ReportType = 'events' | 'passes' | 'residents' | 'audit';

export default function ReportsPage() {
    const { accessToken } = useAuth();
    const [loading, setLoading] = useState(false);
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');

    const handleExport = async (reportType: ReportType, format: 'csv' | 'pdf') => {
        if (!accessToken) return;

        setLoading(true);
        try {
            let endpoint = '';
            let exportFunction: any;

            switch (reportType) {
                case 'events':
                    endpoint = '/api/admin/reports';
                    exportFunction = exportEventReport;
                    break;
                case 'passes':
                    endpoint = '/api/admin/reports/passes';
                    exportFunction = exportPassReport;
                    break;
                case 'residents':
                    endpoint = '/api/admin/reports/residents';
                    exportFunction = exportResidentActivityReport;
                    break;
                case 'audit':
                    endpoint = '/api/admin/audit';
                    exportFunction = exportAuditLog;
                    break;
            }

            const params = new URLSearchParams();
            if (dateFrom) params.append('from', dateFrom);
            if (dateTo) params.append('to', dateTo);

            const response = await fetch(`${endpoint}?${params.toString()}`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });

            if (!response.ok) {
                throw new Error('Failed to fetch report data');
            }

            const result = await response.json();
            const data = result.data;

            // Transform data based on report type
            if (reportType === 'events') {
                const eventData: EventReportData[] = data.map((item: any) => ({
                    id: item.id,
                    type: item.type,
                    timestamp: new Date(item.timestamp),
                    passCode: item.passCode,
                    visitorName: item.visitorName,
                    vehiclePlate: item.plate,
                    guardName: item.guard,
                    homeNumber: item.home,
                    notes: item.notes,
                }));

                exportFunction(
                    eventData,
                    format,
                    dateFrom && dateTo
                        ? { from: new Date(dateFrom), to: new Date(dateTo) }
                        : undefined
                );
            } else if (reportType === 'passes') {
                const passData: PassReportData[] = data.map((item: any) => ({
                    code: item.code,
                    visitorName: item.visitorName,
                    purpose: item.purpose,
                    validFrom: new Date(item.validFrom),
                    validTo: new Date(item.validTo),
                    status: item.status,
                    homeNumber: item.homeNumber,
                    residentName: item.residentName,
                    vehiclePlate: item.vehiclePlate,
                }));

                exportFunction(passData, format);
            } else if (reportType === 'residents') {
                const residentData: ResidentActivityData[] = data.map((item: any) => ({
                    residentName: item.residentName,
                    homeNumber: item.homeNumber,
                    totalPasses: item.totalPasses,
                    activePasses: item.activePasses,
                    expiredPasses: item.expiredPasses,
                    revokedPasses: item.revokedPasses,
                    lastActivity: new Date(item.lastActivity),
                }));

                exportFunction(residentData, format);
            } else if (reportType === 'audit') {
                const auditData: AuditLogData[] = data.map((item: any) => ({
                    timestamp: new Date(item.timestamp),
                    userId: item.userId,
                    userName: item.userName,
                    action: item.action,
                    resource: item.resource,
                    details: item.details,
                    ipAddress: item.ipAddress,
                }));

                exportFunction(
                    auditData,
                    format,
                    dateFrom && dateTo
                        ? { from: new Date(dateFrom), to: new Date(dateTo) }
                        : undefined
                );
            }
        } catch (error) {
            console.error('Export error:', error);
            alert('Failed to export report. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Reports & Export</h1>
                <p className="text-gray-600">Generate and download reports in CSV or PDF format</p>
            </div>

            {/* Date Range Filter */}
            <Card className="mb-6 border-0 shadow-sm">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <Calendar className="w-5 h-5 text-[#1BAA59]" />
                        Date Range Filter
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                From Date
                            </label>
                            <Input
                                type="date"
                                value={dateFrom}
                                onChange={(e) => setDateFrom(e.target.value)}
                                className="w-full"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                To Date
                            </label>
                            <Input
                                type="date"
                                value={dateTo}
                                onChange={(e) => setDateTo(e.target.value)}
                                className="w-full"
                            />
                        </div>
                    </div>
                    {dateFrom && dateTo && (
                        <p className="mt-3 text-sm text-gray-600">
                            Showing data from {new Date(dateFrom).toLocaleDateString()} to{' '}
                            {new Date(dateTo).toLocaleDateString()}
                        </p>
                    )}
                </CardContent>
            </Card>

            {/* Report Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Event Report */}
                <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Activity className="w-5 h-5 text-[#1BAA59]" />
                            Event Report
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-gray-600 mb-4">
                            Entry/exit logs, visitor arrivals, and gate events
                        </p>
                        <div className="flex gap-2">
                            <Button
                                onClick={() => handleExport('events', 'csv')}
                                disabled={loading}
                                variant="outline"
                                className="flex-1"
                            >
                                <FileSpreadsheet className="w-4 h-4 mr-2" />
                                CSV
                            </Button>
                            <Button
                                onClick={() => handleExport('events', 'pdf')}
                                disabled={loading}
                                className="flex-1 bg-[#1BAA59] hover:bg-[#16A34A] text-white"
                            >
                                <FileDown className="w-4 h-4 mr-2" />
                                PDF
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Pass Report */}
                <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Shield className="w-5 h-5 text-[#1BAA59]" />
                            Visitor Pass Report
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-gray-600 mb-4">
                            All visitor passes with status and validity details
                        </p>
                        <div className="flex gap-2">
                            <Button
                                onClick={() => handleExport('passes', 'csv')}
                                disabled={loading}
                                variant="outline"
                                className="flex-1"
                            >
                                <FileSpreadsheet className="w-4 h-4 mr-2" />
                                CSV
                            </Button>
                            <Button
                                onClick={() => handleExport('passes', 'pdf')}
                                disabled={loading}
                                className="flex-1 bg-[#1BAA59] hover:bg-[#16A34A] text-white"
                            >
                                <FileDown className="w-4 h-4 mr-2" />
                                PDF
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Resident Activity Report */}
                <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="w-5 h-5 text-[#1BAA59]" />
                            Resident Activity
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-gray-600 mb-4">
                            Resident pass usage statistics and activity summary
                        </p>
                        <div className="flex gap-2">
                            <Button
                                onClick={() => handleExport('residents', 'csv')}
                                disabled={loading}
                                variant="outline"
                                className="flex-1"
                            >
                                <FileSpreadsheet className="w-4 h-4 mr-2" />
                                CSV
                            </Button>
                            <Button
                                onClick={() => handleExport('residents', 'pdf')}
                                disabled={loading}
                                className="flex-1 bg-[#1BAA59] hover:bg-[#16A34A] text-white"
                            >
                                <FileDown className="w-4 h-4 mr-2" />
                                PDF
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Audit Log */}
                <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Shield className="w-5 h-5 text-[#1BAA59]" />
                            Audit Log
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-gray-600 mb-4">
                            Complete audit trail of all system actions
                        </p>
                        <div className="flex gap-2">
                            <Button
                                onClick={() => handleExport('audit', 'csv')}
                                disabled={loading}
                                variant="outline"
                                className="flex-1"
                            >
                                <FileSpreadsheet className="w-4 h-4 mr-2" />
                                CSV
                            </Button>
                            <Button
                                onClick={() => handleExport('audit', 'pdf')}
                                disabled={loading}
                                className="flex-1 bg-[#1BAA59] hover:bg-[#16A34A] text-white"
                            >
                                <FileDown className="w-4 h-4 mr-2" />
                                PDF
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {loading && (
                <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 shadow-xl">
                        <div className="flex items-center gap-3">
                            <div className="w-6 h-6 border-3 border-[#1BAA59] border-t-transparent rounded-full animate-spin" />
                            <p className="text-gray-900 font-medium">Generating report...</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
