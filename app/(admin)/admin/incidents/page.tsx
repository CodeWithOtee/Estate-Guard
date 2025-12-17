'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    ArrowLeft,
    AlertTriangle,
    Search,
    Calendar,
    User,
    FileText,
    Filter
} from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '@/lib/store';

interface Incident {
    id: string;
    severity: string;
    note: string;
    createdAt: string;
    createdBy: {
        name: string;
        role: string;
    };
    event: {
        gateName: string;
        eventType: string;
        home: {
            houseNo: string;
        };
    } | null;
}

export default function AdminIncidentsPage() {
    const router = useRouter();
    const [incidents, setIncidents] = useState<Incident[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [severityFilter, setSeverityFilter] = useState<string>('all');
    const [error, setError] = useState('');

    const { accessToken, hydrated } = useAuth();

    useEffect(() => {
        if (hydrated && accessToken) {
            fetchIncidents();
        }
    }, [accessToken, hydrated]);

    const fetchIncidents = async () => {
        if (!accessToken) {
            return;
        }

        try {
            const res = await fetch('/api/admin/incidents', {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                },
                cache: 'no-store'
            });


            if (!res.ok) {
                const errorText = await res.text();

                throw new Error(`Failed to fetch incidents: ${res.status} ${errorText}`);
            }
            const data = await res.json();

            setIncidents(data.incidents || []);
        } catch (err: any) {

            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'high':
                return 'bg-red-100 text-red-800 border-red-200';
            case 'med':
                return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'low':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const getSeverityIcon = (severity: string) => {
        const className = severity === 'high' ? 'text-red-600' : severity === 'med' ? 'text-yellow-600' : 'text-blue-600';
        return <AlertTriangle className={`w-5 h-5 ${className}`} />;
    };

    const filteredIncidents = incidents.filter(incident => {
        const matchesSearch =
            incident.note.toLowerCase().includes(searchQuery.toLowerCase()) ||
            incident.createdBy.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            incident.event?.home?.houseNo.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesSeverity = severityFilter === 'all' || incident.severity === severityFilter;

        return matchesSearch && matchesSeverity;
    });

    const stats = {
        total: incidents.length,
        high: incidents.filter(i => i.severity === 'high').length,
        med: incidents.filter(i => i.severity === 'med').length,
        low: incidents.filter(i => i.severity === 'low').length,
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 p-4">
            <div className="max-w-6xl mx-auto py-8">
                {/* Header */}
                <div className="mb-6 flex justify-between items-start">
                    <div>
                        <Button
                            variant="ghost"
                            onClick={() => router.push('/admin')}
                            className="mb-4"
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Dashboard
                        </Button>
                        <div>
                            <h1 className="text-3xl font-bold gradient-text">Incident Reports</h1>
                            <p className="text-gray-600 mt-2">View and manage security incidents</p>
                        </div>
                    </div>
                    <Button onClick={fetchIncidents} variant="outline">
                        Refresh Incidents
                    </Button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardDescription>Total Incidents</CardDescription>
                            <CardTitle className="text-3xl">{stats.total}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card className="border-red-200 bg-red-50">
                        <CardHeader className="pb-3">
                            <CardDescription className="text-red-700">High Severity</CardDescription>
                            <CardTitle className="text-3xl text-red-600">{stats.high}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card className="border-yellow-200 bg-yellow-50">
                        <CardHeader className="pb-3">
                            <CardDescription className="text-yellow-700">Medium Severity</CardDescription>
                            <CardTitle className="text-3xl text-yellow-600">{stats.med}</CardTitle>
                        </CardHeader>
                    </Card>
                    <Card className="border-blue-200 bg-blue-50">
                        <CardHeader className="pb-3">
                            <CardDescription className="text-blue-700">Low Severity</CardDescription>
                            <CardTitle className="text-3xl text-blue-600">{stats.low}</CardTitle>
                        </CardHeader>
                    </Card>
                </div>

                {/* Filters */}
                <Card className="mb-6">
                    <CardContent className="pt-6">
                        <div className="flex flex-col md:flex-row gap-4">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <Input
                                    type="text"
                                    placeholder="Search incidents..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10 h-12"
                                />
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    variant={severityFilter === 'all' ? 'primary' : 'outline'}
                                    onClick={() => setSeverityFilter('all')}
                                >
                                    All
                                </Button>
                                <Button
                                    variant={severityFilter === 'high' ? 'primary' : 'outline'}
                                    onClick={() => setSeverityFilter('high')}
                                    className={severityFilter === 'high' ? 'bg-red-600 hover:bg-red-700' : ''}
                                >
                                    High
                                </Button>
                                <Button
                                    variant={severityFilter === 'med' ? 'primary' : 'outline'}
                                    onClick={() => setSeverityFilter('med')}
                                    className={severityFilter === 'med' ? 'bg-yellow-600 hover:bg-yellow-700' : ''}
                                >
                                    Medium
                                </Button>
                                <Button
                                    variant={severityFilter === 'low' ? 'primary' : 'outline'}
                                    onClick={() => setSeverityFilter('low')}
                                    className={severityFilter === 'low' ? 'bg-blue-600 hover:bg-blue-700' : ''}
                                >
                                    Low
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Error */}
                {error && (
                    <Card className="mb-6 border-red-200 bg-red-50">
                        <CardContent className="pt-6">
                            <p className="text-red-700">{error}</p>
                        </CardContent>
                    </Card>
                )}

                {/* Loading */}
                {loading ? (
                    <Card>
                        <CardContent className="pt-6">
                            <p className="text-center text-gray-500">Loading incidents...</p>
                        </CardContent>
                    </Card>
                ) : (
                    <Card>
                        <CardHeader>
                            <CardTitle>
                                Incidents ({filteredIncidents.length})
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {filteredIncidents.length === 0 ? (
                                <p className="text-center text-gray-500 py-8">
                                    {searchQuery || severityFilter !== 'all'
                                        ? 'No incidents found matching your filters'
                                        : 'No incidents reported yet'}
                                </p>
                            ) : (
                                <div className="space-y-4">
                                    {filteredIncidents.map((incident) => (
                                        <div
                                            key={incident.id}
                                            className="p-4 bg-white border rounded-lg hover:shadow-md transition-shadow"
                                        >
                                            <div className="flex items-start justify-between mb-3">
                                                <div className="flex items-center gap-3">
                                                    {getSeverityIcon(incident.severity)}
                                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getSeverityColor(incident.severity)}`}>
                                                        {incident.severity.toUpperCase()} SEVERITY
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                                    <Calendar className="w-4 h-4" />
                                                    {format(new Date(incident.createdAt), 'MMM dd, yyyy HH:mm')}
                                                </div>
                                            </div>

                                            <div className="mb-3">
                                                <div className="flex items-start gap-2">
                                                    <FileText className="w-4 h-4 text-gray-400 mt-1" />
                                                    <p className="text-gray-900 flex-1">{incident.note}</p>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                                                <div className="flex items-center gap-1">
                                                    <User className="w-3 h-3" />
                                                    <span>Reported by: <strong>{incident.createdBy.name}</strong> ({incident.createdBy.role})</span>
                                                </div>
                                                {incident.event && (
                                                    <>
                                                        <div className="flex items-center gap-1">
                                                            <span>Gate: <strong>{incident.event.gateName}</strong></span>
                                                        </div>
                                                        <div className="flex items-center gap-1">
                                                            <span>House: <strong>{incident.event.home.houseNo}</strong></span>
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
