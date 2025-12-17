'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, QrCode, Search, Car, LogOut } from 'lucide-react';
import { useAuth } from '@/lib/store';
import { Button } from '@/components/ui/button';

export default function GuardLayout({ children }: { children: React.ReactNode }) {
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
            } else if (user?.role !== 'guard' && user?.role !== 'admin') {
                router.push('/');
            }
        }
    }, [mounted, isAuthenticated, user, router]);

    if (!mounted) {
        return (
            <div className="min-h-screen bg-[#F8FAFB] flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-10 h-10 border-4 border-[#1BAA59] border-t-transparent rounded-full animate-spin"></div>
                    <div className="text-gray-500 font-medium">Loading...</div>
                </div>
            </div>
        );
    }

    if (!user) return null;

    const navItems = [
        { href: '/guard', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/guard/scan', label: 'Scan', icon: QrCode },
        { href: '/guard/lookup', label: 'Lookup', icon: Search },
        { href: '/guard/plate', label: 'Plate', icon: Car },
    ];

    return (
        <div className="min-h-screen bg-[#F8FAFB] pb-20 md:pb-0">
            {/* Top Bar - Dark Theme for Guards */}
            <header className="bg-[#2B2F2D] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-10 shadow-md">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-[#1BAA59] rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-green-900/20">
                        G
                    </div>
                    <div>
                        <h1 className="text-sm font-bold">Guard Access</h1>
                        <p className="text-xs text-gray-400">{user.name}</p>
                    </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => { logout(); router.push('/'); }} className="text-gray-400 hover:text-white hover:bg-white/10">
                    <LogOut className="w-5 h-5" />
                </Button>
            </header>

            {/* Main Content */}
            <main className="max-w-md mx-auto p-6 md:max-w-2xl">
                {children}
            </main>

            {/* Bottom Navigation (Mobile) */}
            <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-2 flex justify-between items-center z-50 md:hidden shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all duration-200 ${isActive ? 'text-[#1BAA59]' : 'text-gray-400 hover:text-gray-600'
                                }`}
                        >
                            <Icon className={`w-6 h-6 ${isActive ? 'fill-current' : ''}`} />
                            <span className="text-[10px] font-medium">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            {/* Desktop Sidebar (Hidden on mobile) */}
            <div className="hidden md:block fixed left-0 top-0 bottom-0 w-72 bg-[#2B2F2D] text-white p-6 z-20 shadow-xl">
                <div className="mb-10 flex items-center gap-3 px-2">
                    <div className="w-10 h-10 bg-[#1BAA59] rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-green-900/20">
                        G
                    </div>
                    <span className="font-bold text-xl tracking-tight">Guard Portal</span>
                </div>
                <nav className="space-y-2">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 ${isActive
                                        ? 'bg-[#1BAA59] text-white shadow-lg shadow-green-900/20'
                                        : 'text-gray-400 hover:bg-white/5 hover:text-white'
                                    }`}
                            >
                                <Icon className="w-5 h-5" />
                                <span className="font-medium">{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="absolute bottom-8 left-6 right-6">
                    <Button
                        variant="outline"
                        className="w-full border-gray-700 bg-transparent text-gray-400 hover:bg-white/5 hover:text-white hover:border-gray-600"
                        onClick={() => { logout(); router.push('/'); }}
                    >
                        <LogOut className="w-4 h-4 mr-2" />
                        Sign Out
                    </Button>
                </div>
            </div>
        </div>
    );
}
