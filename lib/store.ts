'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface User {
    id: string;
    name: string;
    email: string;
    role: 'resident' | 'guard' | 'admin';
    estateId: string;
    estate?: {
        id: string;
        name: string;
    };
    home?: {
        id: string;
        houseNo: string;
    };
}

interface AuthState {
    user: User | null;
    accessToken: string | null;
    hydrated: boolean;
    setAuth: (user: User, token: string) => void;
    logout: () => void;
    isAuthenticated: () => boolean;
    setHydrated: (state: boolean) => void;
}

export const useAuth = create<AuthState>()(
    persist(
        (set, get) => ({
            user: null,
            accessToken: null,
            hydrated: false,
            setAuth: (user, token) => set({ user, accessToken: token }),
            logout: () => set({ user: null, accessToken: null }),
            isAuthenticated: () => !!get().accessToken,
            setHydrated: (state) => set({ hydrated: state }),
        }),
        {
            name: 'auth-storage',
            storage: createJSONStorage(() => {
                // Only use localStorage on client side
                if (typeof window !== 'undefined') {
                    return localStorage;
                }
                // Return a no-op storage for SSR
                return {
                    getItem: () => null,
                    setItem: () => { },
                    removeItem: () => { },
                };
            }),
            onRehydrateStorage: () => (state) => {
                state?.setHydrated(true);
            },
        }
    )
);
