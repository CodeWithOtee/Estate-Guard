'use client';

import Link from 'next/link';
import { QrCode, Search, Car, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export default function GuardDashboard() {
    return (
        <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold text-gray-900">Guard Dashboard</h2>

            <div className="grid grid-cols-2 gap-4">
                {/* Scan Pass - Large Green Card */}
                <Link href="/guard/scan" className="col-span-2">
                    <Card className="bg-[#1BAA59] hover:bg-[#16A34A] text-white border-0 shadow-lg shadow-green-500/30 transition-all hover:scale-[1.02] active:scale-[0.98]">
                        <CardContent className="p-8 flex flex-row items-center justify-center gap-6 min-h-[160px]">
                            <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm">
                                <QrCode className="w-12 h-12" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-2xl font-bold">Scan Pass</span>
                                <span className="text-green-100">QR Code or PIN</span>
                            </div>
                        </CardContent>
                    </Card>
                </Link>

                {/* Manual Lookup - Blue Card */}
                <Link href="/guard/lookup">
                    <Card className="h-full bg-[#3B82F6] hover:bg-[#2563EB] text-white border-0 shadow-lg shadow-blue-500/30 transition-all hover:scale-[1.02] active:scale-[0.98]">
                        <CardContent className="p-6 flex flex-col items-center justify-center gap-4 min-h-[160px]">
                            <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                                <Search className="w-7 h-7" />
                            </div>
                            <div className="text-center">
                                <span className="font-bold text-lg block">Manual</span>
                                <span className="font-bold text-lg block">Lookup</span>
                            </div>
                        </CardContent>
                    </Card>
                </Link>

                {/* Plate Check - Orange Card */}
                <Link href="/guard/plate">
                    <Card className="h-full bg-[#F59E0B] hover:bg-[#D97706] text-white border-0 shadow-lg shadow-amber-500/30 transition-all hover:scale-[1.02] active:scale-[0.98]">
                        <CardContent className="p-6 flex flex-col items-center justify-center gap-4 min-h-[160px]">
                            <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                                <Car className="w-7 h-7" />
                            </div>
                            <div className="text-center">
                                <span className="font-bold text-lg block">Plate</span>
                                <span className="font-bold text-lg block">Check</span>
                            </div>
                        </CardContent>
                    </Card>
                </Link>
            </div>

            {/* Incident Log - Red Button */}
            <div className="pt-2">
                <Link href="/guard/incident">
                    <Card className="bg-[#EF4444] hover:bg-[#DC2626] text-white border-0 shadow-lg shadow-red-500/30 transition-all hover:scale-[1.02] active:scale-[0.98]">
                        <CardContent className="p-4 flex items-center justify-center gap-3 h-16">
                            <AlertTriangle className="w-6 h-6" />
                            <span className="font-bold text-lg">Log Security Incident</span>
                        </CardContent>
                    </Card>
                </Link>
            </div>

            {/* Recent Activity Section */}
            <div className="pt-4">
                <h3 className="font-bold text-gray-900 mb-3 text-lg">Recent Activity</h3>
                <Card className="bg-white border border-gray-100 shadow-sm">
                    <CardContent className="p-8 text-center text-gray-500 flex flex-col items-center gap-2">
                        <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center">
                            <Search className="w-5 h-5 text-gray-400" />
                        </div>
                        <p>No recent activity logged this session.</p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
