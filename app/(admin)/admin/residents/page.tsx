'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    ArrowLeft,
    UserPlus,
    Search,
    Mail,
    Phone,
    Home as HomeIcon,
    MoreVertical,
    Edit,
    Trash2,
    CheckCircle,
    XCircle
} from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Resident {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    isActive: boolean;
    home: {
        houseNo: string;
    } | null;
    createdAt: string;
}

export default function AdminResidentsPage() {
    const router = useRouter();
    const [residents, setResidents] = useState<Resident[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        fetchResidents();
    }, []);

    const fetchResidents = async () => {
        try {
            const res = await fetch('/api/admin/residents');
            if (!res.ok) {
                throw new Error('Failed to fetch residents');
            }
            const data = await res.json();
            setResidents(data.residents || []);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const toggleResidentStatus = async (residentId: string, currentStatus: boolean) => {
        try {
            const res = await fetch(`/api/admin/residents/${residentId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isActive: !currentStatus }),
            });

            if (!res.ok) {
                throw new Error('Failed to update resident');
            }

            // Refresh the list
            fetchResidents();
        } catch (err: any) {
            alert(err.message);
        }
    };

    const filteredResidents = residents.filter(resident =>
        resident.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        resident.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        resident.home?.houseNo.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 p-4">
            <div className="max-w-6xl mx-auto py-8">
                {/* Header */}
                <div className="mb-6">
                    <Button
                        variant="ghost"
                        onClick={() => router.push('/admin')}
                        className="mb-4"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Dashboard
                    </Button>
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold gradient-text">Resident Management</h1>
                            <p className="text-gray-600 mt-2">Manage estate residents and their access</p>
                        </div>
                        <Button
                            onClick={() => router.push('/admin/residents/new')}
                            className="bg-gradient-to-r from-[#1BAA59] to-[#16A34A]"
                        >
                            <UserPlus className="w-4 h-4 mr-2" />
                            Add Resident
                        </Button>
                    </div>
                </div>

                {/* Search */}
                <Card className="mb-6">
                    <CardContent className="pt-6">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <Input
                                type="text"
                                placeholder="Search by name, email, or house number..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 h-12"
                            />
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
                            <p className="text-center text-gray-500">Loading residents...</p>
                        </CardContent>
                    </Card>
                ) : (
                    <>
                        {/* Stats */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                            <Card>
                                <CardHeader className="pb-3">
                                    <CardDescription>Total Residents</CardDescription>
                                    <CardTitle className="text-3xl">{residents.length}</CardTitle>
                                </CardHeader>
                            </Card>
                            <Card>
                                <CardHeader className="pb-3">
                                    <CardDescription>Active</CardDescription>
                                    <CardTitle className="text-3xl text-green-600">
                                        {residents.filter(r => r.isActive).length}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                            <Card>
                                <CardHeader className="pb-3">
                                    <CardDescription>Inactive</CardDescription>
                                    <CardTitle className="text-3xl text-gray-400">
                                        {residents.filter(r => !r.isActive).length}
                                    </CardTitle>
                                </CardHeader>
                            </Card>
                        </div>

                        {/* Residents List */}
                        <Card>
                            <CardHeader>
                                <CardTitle>
                                    Residents ({filteredResidents.length})
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {filteredResidents.length === 0 ? (
                                    <p className="text-center text-gray-500 py-8">
                                        {searchQuery ? 'No residents found matching your search' : 'No residents yet'}
                                    </p>
                                ) : (
                                    <div className="space-y-3">
                                        {filteredResidents.map((resident) => (
                                            <div
                                                key={resident.id}
                                                className="flex items-center justify-between p-4 bg-white border rounded-lg hover:shadow-md transition-shadow"
                                            >
                                                <div className="flex items-center gap-4 flex-1">
                                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${resident.isActive ? 'bg-green-500' : 'bg-gray-400'
                                                        }`}>
                                                        {resident.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2">
                                                            <h3 className="font-semibold text-gray-900">{resident.name}</h3>
                                                            {resident.isActive ? (
                                                                <CheckCircle className="w-4 h-4 text-green-500" />
                                                            ) : (
                                                                <XCircle className="w-4 h-4 text-gray-400" />
                                                            )}
                                                        </div>
                                                        <div className="flex flex-wrap gap-4 mt-1 text-sm text-gray-600">
                                                            <div className="flex items-center gap-1">
                                                                <Mail className="w-3 h-3" />
                                                                {resident.email}
                                                            </div>
                                                            {resident.phone && (
                                                                <div className="flex items-center gap-1">
                                                                    <Phone className="w-3 h-3" />
                                                                    {resident.phone}
                                                                </div>
                                                            )}
                                                            {resident.home && (
                                                                <div className="flex items-center gap-1">
                                                                    <HomeIcon className="w-3 h-3" />
                                                                    House {resident.home.houseNo}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="sm">
                                                            <MoreVertical className="w-4 h-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem
                                                            onClick={() => toggleResidentStatus(resident.id, resident.isActive)}
                                                        >
                                                            {resident.isActive ? (
                                                                <>
                                                                    <XCircle className="w-4 h-4 mr-2" />
                                                                    Deactivate
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <CheckCircle className="w-4 h-4 mr-2" />
                                                                    Activate
                                                                </>
                                                            )}
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            onClick={() => router.push(`/admin/residents/${resident.id}/edit`)}
                                                        >
                                                            <Edit className="w-4 h-4 mr-2" />
                                                            Edit
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            className="text-red-600"
                                                            onClick={() => {
                                                                if (confirm(`Delete ${resident.name}? This cannot be undone.`)) {
                                                                    // TODO: Implement delete
                                                                    alert('Delete functionality coming soon');
                                                                }
                                                            }}
                                                        >
                                                            <Trash2 className="w-4 h-4 mr-2" />
                                                            Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </>
                )}
            </div>
        </div>
    );
}
