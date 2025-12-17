'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, Users, FileText, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/lib/store';
import { Button } from '@/components/ui/button';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const { user, isAuthenticated, logout } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (mounted) {
            if (!isAuthenticated()) {
                router.push('/');
            } else if (user?.role !== 'admin') {
                router.push('/');
            }
        }
    }, [mounted, isAuthenticated, user, router]);

    if (!mounted) {
        return (
            <div className="min-h-screen bg-[#F5F7F6] flex items-center justify-center">
                <div className="text-[#6C7A73]">Loading...</div>
            </div>
        );
    }

    if (!user) return null;

    const navItems = [
        { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/admin/residents', label: 'Residents', icon: Users },
        { href: '/admin/reports', label: 'Reports', icon: FileText },
        { href: '/admin/incidents', label: 'Incidents', icon: ShieldAlert },
    ];

    return (
        <div className="min-h-screen bg-[#F5F7F6] flex">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-[#E8ECEA] hidden md:flex flex-col">
                <div className="p-6 border-b border-[#E8ECEA]">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-[#1BAA59] rounded-lg flex items-center justify-center text-white font-bold">
                            A
                        </div>
                        <span className="font-bold text-lg text-[#2B2F2D]">Admin Portal</span>
                    </div>
                </div>

                <nav className="flex-1 p-4 space-y-1">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive ? 'bg-[#F0FDF4] text-[#1BAA59]' : 'text-[#6C7A73] hover:bg-gray-50'
                                    }`}
                            >
                                <Icon className="w-5 h-5" />
                                <span className="font-medium">{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-[#E8ECEA]">
                    <div className="flex items-center gap-3 px-4 py-3 mb-2">
                        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-medium text-gray-600">
                            {user.name.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
                            <p className="text-xs text-gray-500 truncate">{user.email}</p>
                        </div>
                    </div>
                    <Button
                        variant="outline"
                        className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 border-red-100"
                        onClick={() => { logout(); router.push('/'); }}
                    >
                        <LogOut className="w-4 h-4 mr-2" />
                        Sign Out
                    </Button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto">
                <header className="bg-white border-b border-[#E8ECEA] px-6 py-4 md:hidden flex items-center justify-between sticky top-0 z-10">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-[#1BAA59] rounded-lg flex items-center justify-center text-white font-bold">
                            A
                        </div>
                        <span className="font-bold text-lg text-[#2B2F2D]">Admin</span>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => { logout(); router.push('/'); }}>
                        <LogOut className="w-4 h-4" />
                    </Button>
                </header>
                <div className="p-6 md:p-8 max-w-7xl mx-auto">
                    {children}
                </div>
            </main>

            {/* Mobile Bottom Nav */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-[#E8ECEA] px-6 py-2 flex justify-between items-center z-50">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-colors ${isActive ? 'text-[#1BAA59]' : 'text-[#6C7A73] hover:text-[#2B2F2D]'
                                }`}
                        >
                            <Icon className={`w-6 h-6 ${isActive ? 'fill-current' : ''}`} />
                            <span className="text-[10px] font-medium">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}
