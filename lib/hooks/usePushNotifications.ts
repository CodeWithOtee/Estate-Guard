'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/store';

export function usePushNotifications() {
    const { accessToken } = useAuth();
    const [isSupported, setIsSupported] = useState(false);
    const [isSubscribed, setIsSubscribed] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Check if push notifications are supported
        if ('serviceWorker' in navigator && 'PushManager' in window) {
            setIsSupported(true);
            checkSubscription();
        }
    }, []);

    const checkSubscription = async () => {
        try {
            const registration = await navigator.serviceWorker.ready;
            const subscription = await registration.pushManager.getSubscription();
            setIsSubscribed(!!subscription);
        } catch (error) {
            console.error('Error checking subscription:', error);
        }
    };

    const subscribe = async () => {
        if (!isSupported || !accessToken) return;

        setLoading(true);
        try {
            // Register service worker
            const registration = await navigator.serviceWorker.register('/sw.js');
            await navigator.serviceWorker.ready;

            // Request notification permission
            const permission = await Notification.requestPermission();
            if (permission !== 'granted') {
                alert('Please allow notifications to receive visitor alerts');
                setLoading(false);
                return;
            }

            // Subscribe to push notifications
            // Hardcoded for immediate fix
            const publicKey = "BNEzPGlKZf3ZwwF1GGb1_szcMtU6N-Nppg7mlBiZv2pD3lPcYKUNCBlW45ygxGtvw6lbS5ocOtpA3LQgTgBG82g";
            console.log('DEBUG: Using VAPID Key:', publicKey);
            if (!publicKey) {
                console.error('VAPID public key not configured');
                setLoading(false);
                return;
            }

            const subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToUint8Array(publicKey as string) as unknown as BufferSource,
            });

            // Send subscription to server
            const response = await fetch('/api/push/subscribe', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify(subscription.toJSON()),
            });

            if (response.ok) {
                setIsSubscribed(true);
                console.log('✅ Push notifications enabled');
            }
        } catch (error) {
            console.error('Error subscribing to push:', error);
        } finally {
            setLoading(false);
        }
    };

    const unsubscribe = async () => {
        try {
            const registration = await navigator.serviceWorker.ready;
            const subscription = await registration.pushManager.getSubscription();
            if (subscription) {
                await subscription.unsubscribe();
                setIsSubscribed(false);
            }
        } catch (error) {
            console.error('Error unsubscribing:', error);
        }
    };

    return {
        isSupported,
        isSubscribed,
        loading,
        subscribe,
        unsubscribe,
    };
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
}
