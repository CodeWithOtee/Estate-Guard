'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Users, Car, ShieldAlert, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useAuth } from '@/lib/store';

export default function AdminDashboard() {
    const [stats, setStats] = useState({
        residents: 0,
        vehicles: 0,
        incidents: 0,
        activePasses: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const token = useAuth.getState().accessToken;
                const res = await fetch('/api/admin/residents', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (res.ok) {
                    const residents = await res.json();
                    setStats(prev => ({ ...prev, residents: residents.length }));
                }
            } catch (error) {
                console.error('Failed to fetch stats', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const statCards = [
        { label: 'Total Residents', value: stats.residents, icon: Users, color: 'text-blue-600', bg: 'bg-blue-100' },
        { label: 'Active Passes', value: '12', icon: Activity, color: 'text-green-600', bg: 'bg-green-100' }, // Mocked
        { label: 'Registered Vehicles', value: '8', icon: Car, color: 'text-purple-600', bg: 'bg-purple-100' }, // Mocked
        { label: 'Security Incidents', value: '0', icon: ShieldAlert, color: 'text-red-600', bg: 'bg-red-100' }, // Mocked
    ];

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-[#2B2F2D]">Dashboard Overview</h1>
                <p className="text-[#6C7A73]">Welcome back, Admin. Here's what's happening in Lagos Estate.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <Card key={index} className="border-none shadow-sm">
                            <CardContent className="p-6 flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                                    <h3 className="text-2xl font-bold text-gray-900 mt-1">
                                        {loading ? '-' : stat.value}
                                    </h3>
                                </div>
                                <div className={`p-3 rounded-full ${stat.bg}`}>
                                    <Icon className={`w-6 h-6 ${stat.color}`} />
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card className="border-none shadow-sm">
                    <CardHeader>
                        <CardTitle>Quick Actions</CardTitle>
                        <CardDescription>Manage your estate efficiently</CardDescription>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 gap-4">
                        <Link href="/admin/residents">
                            <Button variant="outline" className="w-full h-24 flex flex-col gap-2 hover:bg-gray-50 border-dashed">
                                <Users className="w-6 h-6 text-gray-600" />
                                <span>Manage Residents</span>
                            </Button>
                        </Link>
                        <Link href="/admin/reports">
                            <Button variant="outline" className="w-full h-24 flex flex-col gap-2 hover:bg-gray-50 border-dashed">
                                <Activity className="w-6 h-6 text-gray-600" />
                                <span>View Reports</span>
                            </Button>
                        </Link>
                    </CardContent>
                </Card>

                <Card className="border-none shadow-sm">
                    <CardHeader>
                        <CardTitle>Recent Activity</CardTitle>
                        <CardDescription>Latest events in the estate</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {[1, 2, 3].map((_, i) => (
                                <div key={i} className="flex items-center gap-4 pb-4 border-b last:border-0 last:pb-0">
                                    <div className="w-2 h-2 rounded-full bg-[#1BAA59]" />
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-gray-900">Visitor Entry Approved</p>
                                        <p className="text-xs text-gray-500">2 minutes ago • Gate A</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
