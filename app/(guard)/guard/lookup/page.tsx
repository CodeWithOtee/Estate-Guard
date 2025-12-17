'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Search, Car, User, ArrowLeft, CheckCircle, XCircle, Clock } from 'lucide-react';

export default function LookupPage() {
    const router = useRouter();
    const [searchType, setSearchType] = useState<'pin' | 'plate'>('pin');
    const [searchValue, setSearchValue] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState('');

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setResult(null);

        try {
            const endpoint = searchType === 'pin' ? '/api/scan/pin' : '/api/plate/check';
            const body = searchType === 'pin'
                ? { pin: searchValue }
                : { plate: searchValue };

            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || 'Lookup failed');
            }

            setResult(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleEntry = async () => {
        if (!result) return;

        setLoading(true);
        try {
            const res = await fetch('/api/events/enter', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    passId: result.pass?.id,
                    plateText: searchType === 'plate' ? searchValue : null,
                    source: searchType === 'pin' ? 'manual' : 'plate',
                }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || 'Failed to log entry');
            }

            alert('Entry logged successfully!');
            setSearchValue('');
            setResult(null);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 p-4">
            <div className="max-w-2xl mx-auto py-8">
                {/* Header */}
                <div className="mb-6">
                    <Button
                        variant="ghost"
                        onClick={() => router.push('/guard')}
                        className="mb-4"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Dashboard
                    </Button>
                    <h1 className="text-3xl font-bold gradient-text">Manual Lookup</h1>
                    <p className="text-gray-600 mt-2">Search by PIN code or license plate</p>
                </div>

                {/* Search Type Toggle */}
                <div className="flex gap-2 mb-6">
                    <Button
                        variant={searchType === 'pin' ? 'primary' : 'outline'}
                        onClick={() => {
                            setSearchType('pin');
                            setSearchValue('');
                            setResult(null);
                            setError('');
                        }}
                        className="flex-1"
                    >
                        <User className="w-4 h-4 mr-2" />
                        PIN Code
                    </Button>
                    <Button
                        variant={searchType === 'plate' ? 'primary' : 'outline'}
                        onClick={() => {
                            setSearchType('plate');
                            setSearchValue('');
                            setResult(null);
                            setError('');
                        }}
                        className="flex-1"
                    >
                        <Car className="w-4 h-4 mr-2" />
                        License Plate
                    </Button>
                </div>

                {/* Search Form */}
                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle>
                            {searchType === 'pin' ? 'Enter 6-Digit PIN' : 'Enter License Plate'}
                        </CardTitle>
                        <CardDescription>
                            {searchType === 'pin'
                                ? 'Enter the visitor pass PIN code'
                                : 'Enter the vehicle license plate number'
                            }
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSearch} className="space-y-4">
                            <Input
                                type="text"
                                placeholder={searchType === 'pin' ? '123456' : 'ABC-1234'}
                                value={searchValue}
                                onChange={(e) => setSearchValue(e.target.value.toUpperCase())}
                                maxLength={searchType === 'pin' ? 6 : 20}
                                className="text-center text-2xl font-mono h-16"
                                autoFocus
                            />
                            <Button
                                type="submit"
                                className="w-full h-12"
                                loading={loading}
                            >
                                <Search className="w-5 h-5 mr-2" />
                                Search
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Error */}
                {error && (
                    <Card className="mb-6 border-red-200 bg-red-50">
                        <CardContent className="pt-6">
                            <div className="flex items-center gap-3 text-red-700">
                                <XCircle className="w-6 h-6" />
                                <p className="font-medium">{error}</p>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Results */}
                {result && (
                    <Card className="border-green-200 bg-green-50">
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <CheckCircle className="w-8 h-8 text-green-600" />
                                <div>
                                    <CardTitle className="text-green-900">
                                        {result.valid ? 'Valid Access' : 'Access Denied'}
                                    </CardTitle>
                                    <CardDescription className="text-green-700">
                                        {result.message}
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {result.pass && (
                                <div className="bg-white rounded-lg p-4 space-y-2">
                                    <h3 className="font-semibold text-gray-900">Pass Details</h3>
                                    <div className="grid grid-cols-2 gap-2 text-sm">
                                        <div>
                                            <p className="text-gray-500">Type</p>
                                            <p className="font-medium capitalize">{result.pass.type}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500">House</p>
                                            <p className="font-medium">{result.pass.home?.houseNo}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500">Valid Until</p>
                                            <p className="font-medium">
                                                {new Date(result.pass.validTo).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500">Uses</p>
                                            <p className="font-medium">
                                                {result.pass.usedCount} / {result.pass.maxUses}
                                            </p>
                                        </div>
                                    </div>
                                    {result.pass.payloadJson && (
                                        <div className="mt-3 pt-3 border-t">
                                            <p className="text-gray-500 text-sm mb-1">Visitor Info</p>
                                            <p className="font-medium">
                                                {JSON.parse(result.pass.payloadJson).visitorName || 'N/A'}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {result.vehicle && (
                                <div className="bg-white rounded-lg p-4 space-y-2">
                                    <h3 className="font-semibold text-gray-900">Vehicle Details</h3>
                                    <div className="grid grid-cols-2 gap-2 text-sm">
                                        <div>
                                            <p className="text-gray-500">Plate</p>
                                            <p className="font-medium">{result.vehicle.plate}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500">House</p>
                                            <p className="font-medium">{result.vehicle.home?.houseNo}</p>
                                        </div>
                                        {result.vehicle.label && (
                                            <div className="col-span-2">
                                                <p className="text-gray-500">Label</p>
                                                <p className="font-medium">{result.vehicle.label}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {result.valid && (
                                <Button
                                    onClick={handleEntry}
                                    className="w-full h-12 bg-green-600 hover:bg-green-700"
                                    loading={loading}
                                >
                                    <CheckCircle className="w-5 h-5 mr-2" />
                                    Log Entry
                                </Button>
                            )}
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
