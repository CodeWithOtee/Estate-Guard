'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, QrCode, Grid3X3, CheckCircle2, XCircle, User, Home, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/lib/store';
import dynamic from 'next/dynamic';

// Dynamically import QrScanner to avoid SSR issues
const QrScanner = dynamic(() => import('@/components/QrScanner'), {
    ssr: false,
    loading: () => <div className="h-64 flex items-center justify-center bg-gray-100 rounded-2xl animate-pulse">Loading Camera...</div>
});

export default function ScanPage() {
    const router = useRouter();
    const { accessToken } = useAuth();
    const [activeTab, setActiveTab] = useState<'pin' | 'qr'>('pin');
    const [pin, setPin] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState('');

    const handlePinSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (pin.length !== 6) return;
        await verifyPass({ pin });
    };

    const handleQrScan = async (code: string) => {
        await verifyPass({ code });
    };

    const verifyPass = async (payload: { pin?: string; code?: string }) => {
        setLoading(true);
        setError('');
        setResult(null);

        const endpoint = payload.pin ? '/api/scan/pin' : '/api/scan/qr';

        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify(payload),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.message || 'Scan failed');
                if (data.valid === false) {
                    setResult(data); // Show invalid result details if available
                }
            } else {
                setResult(data);
            }
        } catch (err) {
            setError('Network error');
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (action: 'enter' | 'exit') => {
        if (!result?.passId) return;

        setLoading(true);
        try {
            const res = await fetch(`/api/events/${action}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify({
                    source: 'scan',
                    subjectType: 'pass',
                    subjectId: result.passId,
                    homeId: result.home.id,
                    gateName: 'Main Gate'
                })
            });

            if (res.ok) {
                alert(`${action === 'enter' ? 'Entry' : 'Exit'} logged successfully`);
                setResult(null);
                setPin('');
            }
        } catch (err) {
            alert('Failed to log action');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 pb-20 animate-fade-in">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => router.back()}
                    className="hover:bg-gray-100 rounded-full"
                >
                    <ArrowLeft className="w-6 h-6 text-gray-700" />
                </Button>
                <h1 className="text-2xl font-bold text-gray-900">Scan Pass</h1>
            </div>

            {!result ? (
                <Card className="border-0 shadow-xl bg-white overflow-hidden">
                    <CardContent className="p-6">
                        {/* Tabs */}
                        <div className="flex p-1 bg-gray-100 rounded-xl mb-8">
                            <button
                                className={`flex-1 py-3 px-4 rounded-lg text-sm font-semibold transition-all ${activeTab === 'pin'
                                        ? 'bg-white text-[#1BAA59] shadow-sm'
                                        : 'text-gray-500 hover:text-gray-700'
                                    }`}
                                onClick={() => setActiveTab('pin')}
                            >
                                <div className="flex items-center justify-center gap-2">
                                    <Grid3X3 className="w-4 h-4" />
                                    PIN Code
                                </div>
                            </button>
                            <button
                                className={`flex-1 py-3 px-4 rounded-lg text-sm font-semibold transition-all ${activeTab === 'qr'
                                        ? 'bg-white text-[#1BAA59] shadow-sm'
                                        : 'text-gray-500 hover:text-gray-700'
                                    }`}
                                onClick={() => setActiveTab('qr')}
                            >
                                <div className="flex items-center justify-center gap-2">
                                    <QrCode className="w-4 h-4" />
                                    QR Camera
                                </div>
                            </button>
                        </div>

                        {activeTab === 'pin' ? (
                            <form onSubmit={handlePinSubmit} className="space-y-8">
                                <div className="text-center space-y-4">
                                    <Input
                                        type="text"
                                        value={pin}
                                        onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                        className="text-center text-5xl tracking-[0.4em] h-24 font-mono font-bold border-2 focus:border-[#1BAA59] rounded-2xl bg-gray-50"
                                        placeholder="000000"
                                        maxLength={6}
                                        autoFocus
                                    />
                                    <p className="text-sm text-gray-500 font-medium">Enter 6-digit PIN from visitor</p>
                                </div>

                                {error && (
                                    <div className="p-4 bg-red-50 text-red-600 text-center rounded-xl text-sm font-medium border border-red-100 flex items-center justify-center gap-2">
                                        <XCircle className="w-4 h-4" />
                                        {error}
                                    </div>
                                )}

                                <Button
                                    type="submit"
                                    className="w-full h-14 text-lg font-bold bg-[#1BAA59] hover:bg-[#16A34A] shadow-lg shadow-green-500/30 rounded-xl"
                                    disabled={pin.length !== 6 || loading}
                                    loading={loading}
                                >
                                    Verify PIN
                                </Button>
                            </form>
                        ) : (
                            <div className="space-y-6">
                                <div className="overflow-hidden rounded-2xl border-2 border-gray-100 bg-black">
                                    <QrScanner
                                        onScanSuccess={handleQrScan}
                                        onScanFailure={(err) => console.log(err)}
                                    />
                                </div>
                                {error && (
                                    <div className="p-4 bg-red-50 text-red-600 text-center rounded-xl text-sm font-medium border border-red-100 flex items-center justify-center gap-2">
                                        <XCircle className="w-4 h-4" />
                                        {error}
                                    </div>
                                )}
                                <p className="text-center text-sm text-gray-500">Point camera at visitor's QR code</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            ) : (
                <Card className={`border-0 shadow-2xl overflow-hidden ${result.valid ? 'bg-white' : 'bg-white'}`}>
                    <div className={`h-2 w-full ${result.valid ? 'bg-[#1BAA59]' : 'bg-red-500'}`} />
                    <CardContent className="p-8 text-center space-y-6">
                        <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto shadow-lg ${result.valid ? 'bg-green-50 text-[#1BAA59]' : 'bg-red-50 text-red-500'
                            }`}>
                            {result.valid ? (
                                <CheckCircle2 className="w-12 h-12" />
                            ) : (
                                <XCircle className="w-12 h-12" />
                            )}
                        </div>

                        <div>
                            <h2 className={`text-3xl font-bold mb-2 ${result.valid ? 'text-[#1BAA59]' : 'text-red-500'}`}>
                                {result.valid ? 'Access Granted' : 'Access Denied'}
                            </h2>
                            <p className="font-medium text-gray-500 text-lg">
                                {result.message || (result.valid ? 'Valid Pass' : 'Invalid Pass')}
                            </p>
                        </div>

                        {result.visitor && (
                            <div className="bg-gray-50 p-6 rounded-2xl text-left space-y-4 border border-gray-100">
                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-gray-400 shadow-sm">
                                        <User className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Visitor</p>
                                        <p className="font-bold text-gray-900 text-lg">{result.visitor.name}</p>
                                    </div>
                                </div>

                                <div className="w-full h-px bg-gray-200" />

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="flex items-start gap-3">
                                        <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-gray-400 shadow-sm">
                                            <Home className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Destination</p>
                                            <p className="font-semibold text-gray-900">{result.home?.houseNo}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-gray-400 shadow-sm">
                                            <FileText className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Purpose</p>
                                            <p className="font-semibold text-gray-900">{result.visitor.purpose}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {result.valid && (
                            <div className="grid grid-cols-2 gap-4 pt-4">
                                <Button
                                    className="bg-[#1BAA59] hover:bg-[#16A34A] h-14 text-lg font-bold shadow-lg shadow-green-500/30 rounded-xl"
                                    onClick={() => handleAction('enter')}
                                    loading={loading}
                                >
                                    Mark Enter
                                </Button>
                                <Button
                                    variant="outline"
                                    className="h-14 text-lg font-bold border-2 border-gray-200 hover:bg-gray-50 text-gray-700 rounded-xl"
                                    onClick={() => handleAction('exit')}
                                    loading={loading}
                                >
                                    Mark Exit
                                </Button>
                            </div>
                        )}

                        <Button
                            variant="ghost"
                            className="w-full mt-4 text-gray-500 hover:text-gray-900 font-medium"
                            onClick={() => { setResult(null); setPin(''); }}
                        >
                            Scan Next Visitor
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
