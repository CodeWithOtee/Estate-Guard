'use client';

import { useEffect, useState } from 'react';

export function useOfflineSync() {
    const [isOnline, setIsOnline] = useState(true);
    const [isSyncing, setIsSyncing] = useState(false);
    const [queuedItems, setQueuedItems] = useState(0);

    const handleSWMessage = (event: MessageEvent) => {
        if (event.data.type === 'SYNC_COMPLETE') {
            console.log('✅ Sync complete:', event.data.count, 'items');
            setIsSyncing(false);
            setQueuedItems(0);
        }
    };

    const triggerSync = async () => {
        if (!('serviceWorker' in navigator)) return;

        try {
            const registration = await navigator.serviceWorker.ready;

            if ('sync' in registration) {
                setIsSyncing(true);
                interface SyncManager {
                    register(tag: string): Promise<void>;
                }
                interface ServiceWorkerRegistrationWithSync extends ServiceWorkerRegistration {
                    sync: SyncManager;
                }
                await (registration as unknown as ServiceWorkerRegistrationWithSync).sync.register('sync-offline-queue');
                console.log('🔄 Background sync registered');
            }
        } catch (error) {
            console.error('Failed to register sync:', error);
            setIsSyncing(false);
        }
    };

    useEffect(() => {
        // Check initial online status
        setIsOnline(navigator.onLine);

        // Listen for online/offline events
        const handleOnline = () => {
            console.log('🌐 Back online');
            setIsOnline(true);
            triggerSync();
        };

        const handleOffline = () => {
            console.log('📴 Gone offline');
            setIsOnline(false);
        };

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        // Listen for service worker messages
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.addEventListener('message', handleSWMessage);
        }

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
            if ('serviceWorker' in navigator) {
                navigator.serviceWorker.removeEventListener('message', handleSWMessage);
            }
        };
    }, []);

    const queueRequest = async (url: string, options: RequestInit) => {
        if (!('serviceWorker' in navigator)) {
            throw new Error('Service Worker not supported');
        }

        const controller = navigator.serviceWorker.controller;
        if (!controller) {
            throw new Error('No active Service Worker');
        }

        controller.postMessage({
            type: 'QUEUE_REQUEST',
            request: {
                url,
                method: options.method || 'GET',
                headers: options.headers || {},
                body: options.body || null,
            },
        });

        setQueuedItems((prev: number) => prev + 1);
        console.log('📥 Request queued for sync');
    };

    return {
        isOnline,
        isSyncing,
        queuedItems,
        triggerSync,
        queueRequest,
    };
}
