'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Calendar, User, Clock, CheckCircle2, XCircle, AlertCircle, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/lib/store';
import { formatDateShort } from '@/lib/utils';

interface Pass {
    id: string;
    type: string;
    code: string;
    pin6: string;
    validFrom: string;
    validTo: string;
    status: string;
    payload: {
        name: string;
        phone: string;
        purpose: string;
    };
    createdAt: string;
}

export default function HistoryPage() {
    const router = useRouter();
    const { accessToken } = useAuth();
    const [passes, setPasses] = useState<Pass[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'active' | 'expired' | 'revoked'>('all');

    useEffect(() => {
        const fetchPasses = async () => {
            setLoading(true);
            try {
                const url = filter === 'all' ? '/api/passes' : `/api/passes?status=${filter}`;
                const res = await fetch(url, {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                });
                if (res.ok) {
                    const data = await res.json();
                    setPasses(data.passes);
                }
            } catch (error) {
                console.error('Failed to fetch passes', error);
            } finally {
                setLoading(false);
            }
        };

        fetchPasses();
    }, [filter, accessToken]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active': return 'text-green-600 bg-green-50 border-green-100';
            case 'expired': return 'text-gray-600 bg-gray-50 border-gray-100';
            case 'revoked': return 'text-red-600 bg-red-50 border-red-100';
            default: return 'text-gray-600 bg-gray-50 border-gray-100';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'active': return <CheckCircle2 className="w-3.5 h-3.5" />;
            case 'expired': return <Clock className="w-3.5 h-3.5" />;
            case 'revoked': return <XCircle className="w-3.5 h-3.5" />;
            default: return <AlertCircle className="w-3.5 h-3.5" />;
        }
    };

    return (
        <div className="space-y-6 pb-20 animate-fade-in">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => router.back()}
                    className="hover:bg-gray-100 rounded-full"
                >
                    <ArrowLeft className="w-6 h-6 text-gray-700" />
                </Button>
                <h1 className="text-2xl font-bold text-gray-900">Pass History</h1>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-6 px-6">
                {(['all', 'active', 'expired', 'revoked'] as const).map((status) => (
                    <button
                        key={status}
                        onClick={() => setFilter(status)}
                        className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all border ${filter === status
                                ? 'bg-[#1BAA59] text-white border-[#1BAA59] shadow-md shadow-green-500/20'
                                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                            }`}
                    >
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                    </button>
                ))}
            </div>

            {/* Passes List */}
            {loading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-24 bg-gray-100 rounded-2xl animate-pulse" />
                    ))}
                </div>
            ) : passes.length === 0 ? (
                <Card className="border-2 border-dashed border-gray-200 bg-gray-50/50">
                    <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm">
                            <Filter className="w-8 h-8 text-gray-300" />
                        </div>
                        <p className="text-base font-semibold text-gray-900 mb-1">No passes found</p>
                        <p className="text-sm text-gray-500">
                            {filter === 'all' ? 'Create your first pass to see history' : `No ${filter} passes found`}
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-4">
                    {passes.map((pass) => (
                        <Card key={pass.id} className="border-0 shadow-sm bg-white overflow-hidden hover:shadow-md transition-shadow">
                            <CardContent className="p-0">
                                <div className="flex items-center gap-4 p-4">
                                    <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center text-gray-500 flex-shrink-0">
                                        <User className="w-6 h-6" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start mb-1">
                                            <h4 className="font-bold text-gray-900 truncate pr-2">{pass.payload.name}</h4>
                                            <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStatusColor(pass.status)}`}>
                                                {getStatusIcon(pass.status)}
                                                {pass.status}
                                            </div>
                                        </div>
                                        <p className="text-xs text-gray-500 mb-2 truncate">{pass.payload.purpose}</p>
                                        <div className="flex items-center gap-4 text-xs text-gray-400">
                                            <div className="flex items-center gap-1">
                                                <span className="font-mono font-medium text-gray-600 bg-gray-100 px-1.5 py-0.5 rounded">
                                                    {pass.pin6}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Calendar className="w-3 h-3" />
                                                <span>{formatDateShort(pass.validTo)}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
