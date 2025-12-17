'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Plus, Clock, User } from 'lucide-react';

export default function BottomNav() {
    const pathname = usePathname();

    const isActive = (path: string) => pathname === path;

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 pb-safe pt-2 px-6 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-50">
            <div className="flex justify-between items-center max-w-md mx-auto h-16">
                <Link href="/resident" className={`flex flex-col items-center gap-1 transition-colors ${isActive('/resident') ? 'text-[#1BAA59]' : 'text-gray-400 hover:text-gray-600'}`}>
                    <Home className={`w-6 h-6 ${isActive('/resident') ? 'fill-current' : ''}`} />
                    <span className="text-[10px] font-medium">Home</span>
                </Link>

                <Link href="/resident/history" className={`flex flex-col items-center gap-1 transition-colors ${isActive('/resident/history') ? 'text-[#1BAA59]' : 'text-gray-400 hover:text-gray-600'}`}>
                    <Clock className={`w-6 h-6 ${isActive('/resident/history') ? 'fill-current' : ''}`} />
                    <span className="text-[10px] font-medium">History</span>
                </Link>

                <Link href="/resident/create-pass">
                    <div className="relative -top-5">
                        <div className="w-14 h-14 bg-gradient-to-br from-[#1BAA59] to-[#16A34A] rounded-full flex items-center justify-center shadow-lg shadow-green-500/30 border-4 border-white transform transition-transform active:scale-95">
                            <Plus className="w-7 h-7 text-white" />
                        </div>
                    </div>
                </Link>

                <Link href="/resident/emergency" className={`flex flex-col items-center gap-1 transition-colors ${isActive('/resident/emergency') ? 'text-[#1BAA59]' : 'text-gray-400 hover:text-gray-600'}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={`w-6 h-6 ${isActive('/resident/emergency') ? '' : 'fill-none stroke-current stroke-2'}`}>
                        <path fillRule="evenodd" d="M1.5 4.5a3 3 0 0 1 3-3h1.372c.86 0 1.61.586 1.819 1.42l1.105 4.423a1.875 1.875 0 0 1-.694 1.955l-1.293.97c-.135.101-.164.249-.126.352a11.285 11.285 0 0 0 6.697 6.697c.103.038.25.009.352-.126l.97-1.293a1.875 1.875 0 0 1 1.955-.694l4.423 1.105c.834.209 1.42.96 1.42 1.82V19.5a3 3 0 0 1-3 3h-2.25C8.552 22.5 1.5 15.448 1.5 6.75V4.5Z" clipRule="evenodd" />
                    </svg>
                    <span className="text-[10px] font-medium">Emergency</span>
                </Link>

                <Link href="/resident/profile" className={`flex flex-col items-center gap-1 transition-colors ${isActive('/resident/profile') ? 'text-[#1BAA59]' : 'text-gray-400 hover:text-gray-600'}`}>
                    <User className={`w-6 h-6 ${isActive('/resident/profile') ? 'fill-current' : ''}`} />
                    <span className="text-[10px] font-medium">Profile</span>
                </Link>
            </div>
        </div>
    );
}
