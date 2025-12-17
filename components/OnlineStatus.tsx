'use client';

import { useOfflineSync } from '@/lib/hooks/useOfflineSync';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';

export default function OnlineStatus() {
    const { isOnline, isSyncing, queuedItems } = useOfflineSync();

    if (isOnline && !isSyncing && queuedItems === 0) {
        return null; // Don't show anything when online and no pending items
    }

    return (
        <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-top duration-300">
            {!isOnline && (
                <div className="bg-amber-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2">
                    <WifiOff className="w-4 h-4" />
                    <span className="text-sm font-medium">Offline Mode</span>
                    {queuedItems > 0 && (
                        <span className="bg-white/20 px-2 py-0.5 rounded text-xs">
                            {queuedItems} queued
                        </span>
                    )}
                </div>
            )}

            {isOnline && isSyncing && (
                <div className="bg-blue-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span className="text-sm font-medium">Syncing...</span>
                </div>
            )}

            {isOnline && !isSyncing && queuedItems > 0 && (
                <div className="bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2">
                    <Wifi className="w-4 h-4" />
                    <span className="text-sm font-medium">Back Online</span>
                </div>
            )}
        </div>
    );
}
