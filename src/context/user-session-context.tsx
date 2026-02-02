'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import type { UserSession } from '@/lib/types';


interface UserSessionContextType {
    session: UserSession | null;
    isLoading: boolean;
}

const UserSessionContext = createContext<UserSessionContextType | undefined>(undefined);

export function UserSessionProvider({ children }: { children: ReactNode }) {
    const [session, setSession] = useState<UserSession | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        setIsLoading(true);
        try {
            const storedSession = localStorage.getItem('userSession');
            if (storedSession) {
                const userData = JSON.parse(storedSession);
                setSession(userData);
            } else if (pathname !== '/login') {
                router.push('/login');
            }
        } catch (e) {
            console.error("Failed to parse user session", e);
            if (pathname !== '/login') {
                router.push('/login');
            }
        } finally {
            setIsLoading(false);
        }
    }, [pathname, router]);

    const value = { session, isLoading };

    return (
        <UserSessionContext.Provider value={value}>
            {children}
        </UserSessionContext.Provider>
    );
}

export function useUserSession() {
    const context = useContext(UserSessionContext);
    if (context === undefined) {
        throw new Error('useUserSession must be used within a UserSessionProvider');
    }
    return context;
}
