'use client';

import { WifiOff, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function OfflinePage() {
    const handleRetry = () => {
        window.location.reload();
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
            <Card className="max-w-md w-full border-0 shadow-xl">
                <CardContent className="p-8 text-center">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <WifiOff className="w-10 h-10 text-gray-400" />
                    </div>

                    <h1 className="text-2xl font-bold text-gray-900 mb-3">
                        You're Offline
                    </h1>

                    <p className="text-gray-600 mb-6">
                        No internet connection detected. Some features may be limited until you're back online.
                    </p>

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                        <p className="text-sm text-blue-800">
                            <strong>Don't worry!</strong> Any actions you take will be saved and synced automatically when your connection is restored.
                        </p>
                    </div>

                    <Button
                        onClick={handleRetry}
                        className="w-full bg-[#1BAA59] hover:bg-[#16A34A] text-white h-12 rounded-lg font-medium shadow-md shadow-green-500/20"
                    >
                        <RefreshCw className="w-5 h-5 mr-2" />
                        Try Again
                    </Button>

                    <div className="mt-6 pt-6 border-t border-gray-200">
                        <h3 className="text-sm font-semibold text-gray-900 mb-3">
                            Available Offline:
                        </h3>
                        <ul className="text-sm text-gray-600 space-y-2">
                            <li>✓ View cached visitor passes</li>
                            <li>✓ Access recent history</li>
                            <li>✓ Create new passes (synced later)</li>
                            <li>✓ Scan QR codes</li>
                        </ul>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
