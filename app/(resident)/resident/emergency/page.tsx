'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Phone, Shield, Flame, Ambulance, AlertTriangle } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

export default function EmergencyPage() {
    const [isPressing, setIsPressing] = useState(false);
    const [loading, setLoading] = useState(false);
    const { toast } = useToast();

    const handlePanic = async () => {
        if (loading) return;

        // Confirm before sending? Maybe a long press or double tap is better UX, 
        // but for now let's do a simple click with a confirmation dialog or just direct trigger 
        // as "Panic" implies immediate action.
        // The UI shows "Press to alert estate security immediately", implying single tap.

        if (!confirm('Are you sure you want to trigger the Panic Alarm? This will alert security immediately.')) {
            return;
        }

        setLoading(true);
        try {
            const res = await fetch('/api/resident/panic', {
                method: 'POST',
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Failed to trigger alarm');
            }

            toast({
                title: "🚨 ALARM TRIGGERED",
                description: "Security has been alerted and is on the way.",
                variant: "destructive",
                duration: 5000,
            });

        } catch (error: any) {
            toast({
                title: "Error",
                description: error.message,
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    };

    const emergencyContacts = [
        {
            name: 'Estate Security',
            sub: 'Main Gate',
            number: '08000000000', // Placeholder
            icon: Shield,
            color: 'text-green-600',
            bg: 'bg-green-50',
            border: 'border-green-100'
        },
        {
            name: 'Police',
            sub: 'Emergency Response',
            number: '112',
            icon: Shield,
            color: 'text-blue-600',
            bg: 'bg-blue-50',
            border: 'border-blue-100'
        },
        {
            name: 'Fire Service',
            sub: 'Fire Emergency',
            number: '112',
            icon: Flame,
            color: 'text-orange-600',
            bg: 'bg-orange-50',
            border: 'border-orange-100'
        },
        {
            name: 'Ambulance',
            sub: 'Medical Emergency',
            number: '112',
            icon: Ambulance,
            color: 'text-red-600',
            bg: 'bg-red-50',
            border: 'border-red-100'
        }
    ];

    return (
        <div className="space-y-6 pb-20 animate-fade-in">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Emergency</h1>
            </div>

            {/* Panic Button Section */}
            <div className="bg-red-50 rounded-3xl p-8 text-center border border-red-100 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-2 bg-red-500/20"></div>

                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                    <AlertTriangle className="w-8 h-8 text-red-600" />
                </div>

                <h2 className="text-2xl font-bold text-red-900 mb-2">Panic Button</h2>
                <p className="text-red-700 mb-8 text-sm">
                    Press to alert estate security immediately
                </p>

                <button
                    onClick={handlePanic}
                    disabled={loading}
                    className={`
                        w-full py-4 rounded-xl font-bold text-white text-lg shadow-lg shadow-red-500/30
                        transition-all duration-200 active:scale-95
                        ${loading ? 'bg-red-400 cursor-not-allowed' : 'bg-red-600 hover:bg-red-700'}
                    `}
                >
                    {loading ? 'SENDING ALERT...' : 'TRIGGER ALARM'}
                </button>
            </div>

            {/* Emergency Contacts */}
            <div className="space-y-3">
                {emergencyContacts.map((contact, index) => (
                    <Card key={index} className={`border ${contact.border} shadow-sm overflow-hidden`}>
                        <CardContent className="p-0">
                            <a href={`tel:${contact.number}`} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className={`w-12 h-12 ${contact.bg} rounded-full flex items-center justify-center ${contact.color}`}>
                                        <contact.icon className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900">{contact.name}</h3>
                                        <p className="text-sm text-gray-500">{contact.sub}</p>
                                    </div>
                                </div>
                                <div className={`w-10 h-10 rounded-full border ${contact.border} flex items-center justify-center ${contact.color}`}>
                                    <Phone className="w-5 h-5" />
                                </div>
                            </a>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="text-center text-xs text-gray-400 pt-4">
                <p>Your location will be shared with security when you trigger the alarm.</p>
            </div>
        </div>
    );
}
