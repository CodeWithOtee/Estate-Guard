'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft, User, Mail, Home, Shield, Settings, HelpCircle, LogOut, ChevronRight, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { useAuth } from '@/lib/store';
import NotificationSettings from '@/components/NotificationSettings';

export default function ProfilePage() {
    const router = useRouter();
    const { user, logout } = useAuth();

    if (!user) return null;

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
                <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
            </div>

            {/* Profile Header */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4">
                <div className="w-20 h-20 bg-gradient-to-br from-[#1BAA59] to-[#16A34A] rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-green-500/20">
                    {user.name.charAt(0)}
                </div>
                <div>
                    <h2 className="text-xl font-bold text-gray-900">{user.name}</h2>
                    <p className="text-sm text-gray-500 capitalize">{user.role}</p>
                    <div className="mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Verified Resident
                    </div>
                </div>
            </div>

            {/* Personal Information */}
            <div className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider ml-1">Personal Information</h3>
                <Card className="border-0 shadow-sm bg-white overflow-hidden">
                    <CardContent className="p-0 divide-y divide-gray-50">
                        <div className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors">
                            <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-500">
                                <Mail className="w-5 h-5" />
                            </div>
                            <div className="flex-1">
                                <p className="text-xs text-gray-500">Email Address</p>
                                <p className="text-sm font-medium text-gray-900">{user.email}</p>
                            </div>
                        </div>

                        {user.home && (
                            <div className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors">
                                <div className="w-10 h-10 bg-purple-50 rounded-full flex items-center justify-center text-purple-500">
                                    <Home className="w-5 h-5" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-xs text-gray-500">Home Address</p>
                                    <p className="text-sm font-medium text-gray-900">House {user.home.houseNo}</p>
                                </div>
                            </div>
                        )}

                        {user.estate && (
                            <div className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors">
                                <div className="w-10 h-10 bg-orange-50 rounded-full flex items-center justify-center text-orange-500">
                                    <Shield className="w-5 h-5" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-xs text-gray-500">Estate</p>
                                    <p className="text-sm font-medium text-gray-900">{user.estate.name}</p>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Notification Settings */}
            {user.role === 'resident' && (
                <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider ml-1">Preferences</h3>
                    <NotificationSettings />
                </div>
            )}

            {/* Account Actions */}
            <div className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider ml-1">Account</h3>
                <Card className="border-0 shadow-sm bg-white overflow-hidden">
                    <CardContent className="p-0 divide-y divide-gray-50">
                        <button className="w-full flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors text-left group">
                            <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-600 group-hover:bg-white group-hover:shadow-sm transition-all">
                                <Settings className="w-5 h-5" />
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-gray-900">App Settings</p>
                            </div>
                            <ChevronRight className="w-5 h-5 text-gray-400" />
                        </button>

                        <button className="w-full flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors text-left group">
                            <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-600 group-hover:bg-white group-hover:shadow-sm transition-all">
                                <HelpCircle className="w-5 h-5" />
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-gray-900">Help & Support</p>
                            </div>
                            <ChevronRight className="w-5 h-5 text-gray-400" />
                        </button>

                        <button
                            onClick={() => {
                                logout();
                                router.push('/');
                            }}
                            className="w-full flex items-center gap-4 p-4 hover:bg-red-50 transition-colors text-left group"
                        >
                            <div className="w-10 h-10 bg-red-50 rounded-full flex items-center justify-center text-red-500 group-hover:bg-white group-hover:shadow-sm transition-all">
                                <LogOut className="w-5 h-5" />
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-red-600">Log Out</p>
                            </div>
                        </button>
                    </CardContent>
                </Card>
            </div>

            <div className="text-center text-xs text-gray-400 pt-4 pb-8">
                Version 1.0.0 • EstateGuard Inc.
            </div>
        </div>
    );
}
