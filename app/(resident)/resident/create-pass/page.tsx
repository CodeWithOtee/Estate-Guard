'use client';
// Force reload

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Calendar, User, Phone, FileText, ChevronDown, Clock, Hash } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/lib/store';
import { format } from 'date-fns';

const createPassSchema = z.object({
    name: z.string().min(1, 'Visitor name is required'),
    phone: z.string().min(10, 'Valid phone number is required'),
    purpose: z.string().min(1, 'Purpose is required'),
    validDate: z.string().min(1, 'Date is required'),
    passType: z.enum(['single', 'multi']),
    entryCount: z.string().optional(), // Handled as string from input, parsed later
    startTime: z.string().optional(),
    endTime: z.string().optional(),
});

const PURPOSE_OPTIONS = [
    'Guest',
    'Delivery',
    'Service/Repair',
    'Taxi/Ride Share',
    'Family',
    'Other'
];

export default function CreatePassPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const { accessToken } = useAuth();

    const form = useForm<z.infer<typeof createPassSchema>>({
        resolver: zodResolver(createPassSchema),
        defaultValues: {
            validDate: format(new Date(), 'yyyy-MM-dd'),
            passType: 'single',
            purpose: 'Guest',
            entryCount: '2',
            startTime: '08:00',
            endTime: '18:00',
        },
    });

    const passType = form.watch('passType');

    const onSubmit = async (data: z.infer<typeof createPassSchema>) => {
        setLoading(true);
        try {
            const date = new Date(data.validDate);
            const validFrom = new Date(date);
            const validTo = new Date(date);
            let maxUses = 1;

            if (data.passType === 'single') {
                // Single entry: Valid all day
                validFrom.setHours(0, 0, 0, 0);
                validTo.setHours(23, 59, 59, 999);
                maxUses = 1;
            } else {
                // Multi entry
                maxUses = parseInt(data.entryCount || '2', 10);

                // Set Start Time
                if (data.startTime) {
                    const [hours, minutes] = data.startTime.split(':').map(Number);
                    validFrom.setHours(hours, minutes, 0, 0);
                } else {
                    validFrom.setHours(0, 0, 0, 0);
                }

                // Set End Time
                if (data.endTime) {
                    const [endHours, endMinutes] = data.endTime.split(':').map(Number);
                    validTo.setHours(endHours, endMinutes, 0, 0);

                    // If End Time is before Start Time, assume it's the next day
                    if (validTo < validFrom) {
                        validTo.setDate(validTo.getDate() + 1);
                    }
                } else {
                    // Default to end of day if no end time provided
                    validTo.setHours(23, 59, 59, 999);
                }
            }

            const res = await fetch('/api/passes', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify({
                    name: data.name,
                    phone: data.phone,
                    purpose: data.purpose,
                    validFrom: validFrom.toISOString(),
                    validTo: validTo.toISOString(),
                    maxUses: maxUses,
                }),
            });

            if (!res.ok) {
                throw new Error('Failed to create pass');
            }

            router.push('/resident');
        } catch (error) {
            console.error(error);
            alert('Failed to create pass. Please try again.');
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
                <h1 className="text-2xl font-bold text-gray-900">New Visitor Pass</h1>
            </div>

            <Card className="border-0 shadow-xl bg-white overflow-hidden">
                <CardHeader className="bg-gray-50/50 border-b border-gray-100 pb-6">
                    <CardTitle className="text-lg font-semibold text-center text-gray-700">Visitor Details</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <div className="space-y-5">
                            <Input
                                label="Visitor Name"
                                placeholder="e.g. Sarah Johnson"
                                icon={<User className="w-5 h-5 text-gray-400" />}
                                className="h-12 text-base"
                                {...form.register('name')}
                                error={form.formState.errors.name?.message}
                            />

                            <Input
                                label="Phone Number"
                                placeholder="e.g. 08012345678"
                                type="tel"
                                icon={<Phone className="w-5 h-5 text-gray-400" />}
                                className="h-12 text-base"
                                {...form.register('phone')}
                                error={form.formState.errors.phone?.message}
                            />

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                                    <FileText className="w-4 h-4 text-[#1BAA59]" />
                                    Purpose of Visit
                                </label>
                                <div className="relative">
                                    <select
                                        className="flex h-12 w-full rounded-xl border border-gray-200 bg-white px-3 py-2 pl-10 text-base ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1BAA59] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none"
                                        {...form.register('purpose')}
                                    >
                                        {PURPOSE_OPTIONS.map(opt => (
                                            <option key={opt} value={opt}>{opt}</option>
                                        ))}
                                    </select>
                                    <div className="absolute left-3 top-3.5 text-gray-400 pointer-events-none">
                                        <FileText className="w-5 h-5" />
                                    </div>
                                    <div className="absolute right-3 top-3.5 text-gray-400 pointer-events-none">
                                        <ChevronDown className="w-5 h-5" />
                                    </div>
                                </div>
                            </div>

                            <Input
                                label="Date of Visit"
                                type="date"
                                min={format(new Date(), 'yyyy-MM-dd')}
                                icon={<Calendar className="w-5 h-5 text-gray-400" />}
                                className="h-12 text-base"
                                {...form.register('validDate')}
                                error={form.formState.errors.validDate?.message}
                            />

                            {/* Pass Type Selection */}
                            <div className="space-y-3 pt-2">
                                <label className="text-sm font-medium text-gray-700">Access Type</label>
                                <div className="grid grid-cols-2 gap-3">
                                    <label className={`
                                        flex flex-col items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition-all
                                        ${passType === 'single'
                                            ? 'border-[#1BAA59] bg-green-50 text-[#1BAA59]'
                                            : 'border-gray-100 bg-gray-50 text-gray-500 hover:bg-gray-100'}
                                    `}>
                                        <input
                                            type="radio"
                                            value="single"
                                            className="sr-only"
                                            {...form.register('passType')}
                                        />
                                        <span className="font-bold">Single Entry</span>
                                        <span className="text-xs mt-1">One-time access</span>
                                    </label>

                                    <label className={`
                                        flex flex-col items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition-all
                                        ${passType === 'multi'
                                            ? 'border-[#1BAA59] bg-green-50 text-[#1BAA59]'
                                            : 'border-gray-100 bg-gray-50 text-gray-500 hover:bg-gray-100'}
                                    `}>
                                        <input
                                            type="radio"
                                            value="multi"
                                            className="sr-only"
                                            {...form.register('passType')}
                                        />
                                        <span className="font-bold">Multiple Entry</span>
                                        <span className="text-xs mt-1">Custom access</span>
                                    </label>
                                </div>
                            </div>

                            {/* Multiple Entry Options */}
                            {passType === 'multi' && (
                                <div className="space-y-4 p-4 bg-gray-50 rounded-xl border border-gray-100 animate-slide-in">
                                    <Input
                                        label="Number of Entries"
                                        type="number"
                                        min="2"
                                        max="10"
                                        icon={<Hash className="w-5 h-5 text-gray-400" />}
                                        className="h-12"
                                        {...form.register('entryCount')}
                                    />

                                    <div className="grid grid-cols-2 gap-4">
                                        <Input
                                            label="Start Time"
                                            type="time"
                                            icon={<Clock className="w-5 h-5 text-gray-400" />}
                                            className="h-12"
                                            {...form.register('startTime')}
                                        />
                                        <Input
                                            label="End Time"
                                            type="time"
                                            icon={<Clock className="w-5 h-5 text-gray-400" />}
                                            className="h-12"
                                            {...form.register('endTime')}
                                        />
                                    </div>
                                    <p className="text-xs text-gray-500 italic">
                                        Pass will be valid from Start Time to End Time. If End Time is earlier, it extends to the next day.
                                    </p>
                                </div>
                            )}
                        </div>

                        <Button
                            type="submit"
                            className="w-full h-14 text-lg font-semibold bg-[#1BAA59] hover:bg-[#16A34A] shadow-lg shadow-green-500/30 rounded-xl mt-4"
                            loading={loading}
                        >
                            Generate Pass
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
