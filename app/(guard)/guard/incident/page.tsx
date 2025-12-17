'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowLeft, AlertTriangle, CheckCircle, AlertOctagon, Info } from 'lucide-react';

export default function GuardIncidentPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [severity, setSeverity] = useState<'low' | 'med' | 'high'>('low');
    const [note, setNote] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/guard/incident', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    severity,
                    note,
                }),
            });

            if (!res.ok) {
                throw new Error('Failed to report incident');
            }

            setSuccess(true);
            setTimeout(() => {
                router.push('/guard');
            }, 2000);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <Card className="w-full max-w-md text-center">
                    <CardContent className="pt-6 pb-6 space-y-4">
                        <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                            <CheckCircle className="w-8 h-8 text-green-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900">Incident Reported</h2>
                        <p className="text-gray-600">The security incident has been logged successfully.</p>
                        <Button
                            className="w-full mt-4"
                            onClick={() => router.push('/guard')}
                        >
                            Return to Dashboard
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4">
            <div className="max-w-md mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => router.back()}
                        className="rounded-full"
                    >
                        <ArrowLeft className="w-6 h-6" />
                    </Button>
                    <h1 className="text-xl font-bold text-gray-900">Report Incident</h1>
                </div>

                <Card className="border-0 shadow-lg">
                    <CardHeader className="bg-red-50 border-b border-red-100 rounded-t-xl">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-red-100 rounded-lg">
                                <AlertTriangle className="w-6 h-6 text-red-600" />
                            </div>
                            <div>
                                <CardTitle className="text-red-900">Security Incident</CardTitle>
                                <CardDescription className="text-red-700">
                                    Log a security concern or violation
                                </CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-6">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {error && (
                                <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg">
                                    {error}
                                </div>
                            )}

                            <div className="space-y-3">
                                <label className="text-sm font-medium text-gray-700">Severity Level</label>
                                <div className="grid grid-cols-3 gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setSeverity('low')}
                                        className={`p-3 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${severity === 'low'
                                                ? 'border-blue-500 bg-blue-50 text-blue-700'
                                                : 'border-gray-200 hover:border-blue-200 text-gray-600'
                                            }`}
                                    >
                                        <Info className="w-6 h-6" />
                                        <span className="text-xs font-bold">LOW</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setSeverity('med')}
                                        className={`p-3 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${severity === 'med'
                                                ? 'border-yellow-500 bg-yellow-50 text-yellow-700'
                                                : 'border-gray-200 hover:border-yellow-200 text-gray-600'
                                            }`}
                                    >
                                        <AlertTriangle className="w-6 h-6" />
                                        <span className="text-xs font-bold">MEDIUM</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setSeverity('high')}
                                        className={`p-3 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${severity === 'high'
                                                ? 'border-red-500 bg-red-50 text-red-700'
                                                : 'border-gray-200 hover:border-red-200 text-gray-600'
                                            }`}
                                    >
                                        <AlertOctagon className="w-6 h-6" />
                                        <span className="text-xs font-bold">HIGH</span>
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">Description</label>
                                <textarea
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                    placeholder="Describe what happened..."
                                    className="w-full min-h-[120px] p-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                                    required
                                />
                            </div>

                            <Button
                                type="submit"
                                className="w-full h-12 bg-red-600 hover:bg-red-700 text-white font-bold text-lg shadow-lg shadow-red-500/30"
                                loading={loading}
                            >
                                Submit Report
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
