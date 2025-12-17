'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Car } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/lib/store';

export default function PlateCheckPage() {
    const router = useRouter();
    const { accessToken } = useAuth();
    const [plate, setPlate] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState('');

    const handleCheck = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!plate) return;

        setLoading(true);
        setError('');
        setResult(null);

        try {
            const res = await fetch('/api/plate/check', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify({ plate }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.message || 'Check failed');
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
        if (!result?.approved) return;

        setLoading(true);
        try {
            const res = await fetch(`/api/events/${action}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify({
                    source: 'plate',
                    subjectType: result.matchType === 'pass' ? 'pass' : 'plate',
                    subjectId: result.passId, // Optional
                    plateText: result.vehicle?.plate || plate,
                    homeId: result.home.id,
                    gateName: 'Main Gate'
                })
            });

            if (res.ok) {
                alert(`${action === 'enter' ? 'Entry' : 'Exit'} logged successfully`);
                setResult(null);
                setPlate('');
            }
        } catch (err) {
            alert('Failed to log action');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="w-5 h-5" />
                </Button>
                <h1 className="text-xl font-bold text-[#2B2F2D]">Check Plate</h1>
            </div>

            <Card>
                <CardContent className="p-6">
                    <form onSubmit={handleCheck} className="space-y-6">
                        <div className="text-center">
                            <Input
                                type="text"
                                value={plate}
                                onChange={(e) => setPlate(e.target.value.toUpperCase())}
                                className="text-center text-3xl font-mono h-16 uppercase placeholder:opacity-50"
                                placeholder="ABC-123-XY"
                                autoFocus
                            />
                            <p className="text-sm text-gray-500 mt-2">Enter vehicle plate number</p>
                        </div>

                        <Button
                            type="submit"
                            className="w-full h-12 text-lg"
                            disabled={!plate || loading}
                            loading={loading}
                        >
                            Check Vehicle
                        </Button>
                    </form>

                    {result && (
                        <div className={`mt-6 p-4 rounded-lg border-2 ${result.approved ? 'border-[#1BAA59] bg-[#F0FDF4]' : 'border-red-500 bg-red-50'}`}>
                            <div className="text-center mb-4">
                                <h3 className={`text-xl font-bold ${result.approved ? 'text-[#1BAA59]' : 'text-red-600'}`}>
                                    {result.approved ? 'Authorized' : 'Not Authorized'}
                                </h3>
                                <p className="text-sm text-gray-600">
                                    {result.matchType === 'whitelist' ? 'Resident Vehicle' :
                                        result.matchType === 'pass' ? 'Visitor Vehicle' : 'Unknown Vehicle'}
                                </p>
                            </div>

                            {result.approved && (
                                <div className="space-y-4">
                                    <div className="text-sm space-y-1">
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Destination:</span>
                                            <span className="font-semibold">{result.home?.houseNo}</span>
                                        </div>
                                        {result.visitor && (
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Visitor:</span>
                                                <span className="font-semibold">{result.visitor.name}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <Button
                                            className="bg-[#1BAA59] hover:bg-[#16A34A]"
                                            onClick={() => handleAction('enter')}
                                            loading={loading}
                                        >
                                            Mark Enter
                                        </Button>
                                        <Button
                                            variant="outline"
                                            onClick={() => handleAction('exit')}
                                            loading={loading}
                                        >
                                            Mark Exit
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
