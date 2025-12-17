'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { Home, PlusCircle, History, User, LogOut, Building2, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/lib/store';
import { Button } from '@/components/ui/button';
import BottomNav from '@/components/BottomNav';

export default function ResidentLayout({ children }: { children: React.ReactNode }) {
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
            } else if (user?.role !== 'resident') {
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
        { href: '/resident', label: 'Home', icon: Home },
        { href: '/resident/create-pass', label: 'New Pass', icon: PlusCircle },
        { href: '/resident/history', label: 'History', icon: History },
        { href: '/resident/emergency', label: 'Emergency', icon: AlertTriangle },
        { href: '/resident/profile', label: 'Profile', icon: User },
    ];

    return (
        <div className="min-h-screen bg-[#F8FAFB]">
            {/* Main Content */}
            <main className="max-w-md mx-auto p-6 md:max-w-2xl min-h-screen pb-24">
                {children}
            </main>

            {/* Bottom Navigation (Mobile) */}
            <div className="md:hidden">
                <BottomNav />
            </div>

            {/* Desktop Sidebar (Hidden on mobile) */}
            <div className="hidden md:block fixed left-0 top-0 bottom-0 w-72 bg-white border-r border-gray-100 p-6 z-20 shadow-sm">
                <div className="mb-10 flex items-center gap-3 px-2">
                    <div className="w-10 h-10 bg-gradient-to-br from-[#1BAA59] to-[#16A34A] rounded-xl flex items-center justify-center text-white shadow-lg">
                        <Building2 className="w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="font-bold text-xl text-gray-900">EstateGuard</h1>
                        <p className="text-xs text-gray-500">Resident Portal</p>
                    </div>
                </div>

                <nav className="space-y-2">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 group ${isActive
                                    ? 'bg-[#1BAA59] text-white shadow-md shadow-green-500/20'
                                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                    }`}
                            >
                                <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-gray-600'}`} />
                                <span className="font-medium">{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="absolute bottom-8 left-6 right-6">
                    <div className="bg-gray-50 rounded-xl p-4 mb-4 border border-gray-100">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 font-bold">
                                {user.name.charAt(0)}
                            </div>
                            <div className="overflow-hidden">
                                <p className="font-semibold text-sm text-gray-900 truncate">{user.name}</p>
                                <p className="text-xs text-gray-500 truncate">{user.email}</p>
                            </div>
                        </div>
                        <Button
                            variant="outline"
                            className="w-full border-gray-200 hover:bg-white hover:text-red-600 hover:border-red-200"
                            onClick={() => { logout(); router.push('/'); }}
                        >
                            <LogOut className="w-4 h-4 mr-2" />
                            Sign Out
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
