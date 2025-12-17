'use client';

import { Bell, BellOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { usePushNotifications } from '@/lib/hooks/usePushNotifications';

export default function NotificationSettings() {
    const { isSupported, isSubscribed, loading, subscribe, unsubscribe } = usePushNotifications();

    if (!isSupported) {
        return (
            <Card className="border-0 shadow-sm bg-white overflow-hidden">
                <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400">
                            <BellOff className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">Push Notifications</p>
                            <p className="text-xs text-gray-500">Not supported on this device</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="border-0 shadow-sm bg-white overflow-hidden">
            <CardContent className="p-0">
                <div className="flex items-center gap-4 p-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${isSubscribed ? 'bg-green-50 text-[#1BAA59]' : 'bg-gray-50 text-gray-400'
                        }`}>
                        <Bell className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">Push Notifications</p>
                        <p className="text-xs text-gray-500">
                            {isSubscribed ? 'On' : 'Off'} • {isSubscribed ? 'Get notified on arrival' : 'Enable for arrival alerts'}
                        </p>
                    </div>
                    <Button
                        variant={isSubscribed ? 'outline' : 'primary'}
                        size="sm"
                        onClick={isSubscribed ? unsubscribe : subscribe}
                        loading={loading}
                        className={`h-9 px-4 rounded-lg font-medium transition-all ${isSubscribed
                            ? 'border-gray-200 text-gray-600 hover:bg-gray-50'
                            : 'bg-[#1BAA59] hover:bg-[#16A34A] text-white shadow-md shadow-green-500/20'
                            }`}
                    >
                        {isSubscribed ? 'Disable' : 'Enable'}
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
