'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Share2, Clock, Ban, Building2, Home as HomeIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/lib/store';
import { formatDateShort, generateWhatsAppShareText } from '@/lib/utils';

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
    shareUrl?: string;
}

export default function ResidentHome() {
    const { user } = useAuth();
    const [activePasses, setActivePasses] = useState<Pass[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPasses = async () => {
            try {
                const res = await fetch('/api/passes?status=active', {
                    headers: {
                        Authorization: `Bearer ${useAuth.getState().accessToken}`,
                    },
                });
                if (res.ok) {
                    const data = await res.json();
                    setActivePasses(data.passes);
                }
            } catch (error) {
                console.error('Failed to fetch passes', error);
            } finally {
                setLoading(false);
            }
        };

        fetchPasses();
    }, []);

    const handleShare = (pass: Pass) => {
        const shareUrl = `${window.location.origin}/pass/${pass.code}?pin=${pass.pin6}`;
        const text = generateWhatsAppShareText(
            pass.payload.name,
            pass.pin6,
            formatDateShort(pass.validTo),
            shareUrl
        );
        window.open(`https://wa.me/?text=${text}`, '_blank');
    };

    const handleRevoke = async (id: string) => {
        if (!confirm('Are you sure you want to revoke this pass?')) return;

        try {
            const res = await fetch(`/api/passes/${id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${useAuth.getState().accessToken}`,
                },
                body: JSON.stringify({ revoke: true }),
            });

            if (res.ok) {
                setActivePasses(activePasses.filter(p => p.id !== id));
            }
        } catch (error) {
            console.error('Failed to revoke pass', error);
        }
    };

    return (
        <div className="space-y-6 pb-24 animate-fade-in">
            {/* Header with Estate Info */}
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-[#1BAA59] to-[#16A34A] rounded-xl flex items-center justify-center text-white shadow-lg">
                        <Building2 className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-sm font-semibold text-gray-600">{user?.estate?.name || 'Lagos Estate'}</h2>
                        <div className="flex items-center gap-2 mt-0.5">
                            <HomeIcon className="w-3.5 h-3.5 text-[#1BAA59]" />
                            <span className="text-lg font-bold text-gray-900">{user?.home?.houseNo || 'H01'}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Welcome Section */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-1">
                    Hello, {user?.name?.split(' ')[0]},
                </h1>
                <p className="text-gray-600">Manage your visitors</p>
            </div>

            {/* Active Passes Section */}
            <section>
                <h3 className="text-lg font-bold text-gray-900 mb-4">Active Passes</h3>

                {loading ? (
                    <div className="space-y-4">
                        {[1, 2].map(i => (
                            <div key={i} className="h-40 bg-gray-100 rounded-2xl animate-pulse" />
                        ))}
                    </div>
                ) : activePasses.length === 0 ? (
                    <Card className="border-2 border-dashed border-gray-200 bg-gray-50/50">
                        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-4 shadow-sm">
                                <Plus className="w-8 h-8 text-[#1BAA59]" />
                            </div>
                            <p className="text-base font-semibold text-gray-900 mb-1">No active passes</p>
                            <p className="text-sm text-gray-500 mb-6 max-w-xs">
                                Create a pass for your expected visitors
                            </p>
                            <Link href="/resident/create-pass">
                                <Button className="bg-gradient-to-r from-[#1BAA59] to-[#16A34A] hover:from-[#16A34A] hover:to-[#1BAA59] shadow-lg shadow-green-500/30 h-11 px-6">
                                    <Plus className="w-4 h-4 mr-2" />
                                    Create Pass
                                </Button>
                            </Link>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {activePasses.map((pass) => (
                            <Card key={pass.id} className="border-2 border-[#1BAA59] bg-gradient-to-br from-white to-emerald-50/30 shadow-lg overflow-hidden card-hover">
                                <CardContent className="p-6">
                                    {/* Visitor Info */}
                                    <div className="mb-4">
                                        <h4 className="text-xl font-bold text-gray-900 mb-1">{pass.payload.name}</h4>
                                        <p className="text-sm text-gray-600">{pass.payload.purpose}</p>
                                    </div>

                                    {/* PIN Display - Large and Prominent */}
                                    <div className="bg-white rounded-2xl p-6 mb-4 text-center shadow-sm border border-gray-100">
                                        <div className="text-5xl font-bold text-[#1BAA59] tracking-[0.2em] mb-2">
                                            {pass.pin6.match(/.{1,3}/g)?.join(' ')}
                                        </div>
                                        <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">
                                            Valid until {formatDateShort(pass.validTo)}
                                        </p>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex gap-3">
                                        <Button
                                            className="flex-1 bg-[#1BAA59] hover:bg-[#16A34A] text-white h-12 rounded-xl shadow-md"
                                            onClick={() => handleShare(pass)}
                                        >
                                            <Share2 className="w-4 h-4 mr-2" />
                                            Share
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="flex-1 border-2 border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 h-12 rounded-xl"
                                            onClick={() => handleRevoke(pass.id)}
                                        >
                                            <Ban className="w-4 h-4 mr-2" />
                                            Revoke
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
