'use client';

import { createContext, useContext, ReactNode, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import type { UserSession } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

interface UserSessionContextType {
    session: UserSession | null;
    isLoading: boolean;
}

const UserSessionContext = createContext<UserSessionContextType | undefined>(undefined);

const allPermissions = [ 'ড্যাসবোর্ড', 'শিক্ষার্থীর তথ্য', 'নতুন শিক্ষার্থী যোগ', 'ডিজিটাল হাজিরা', 'ক্লাস রুটিন', 'শিক্ষক ও কর্মচারী', 'হিসাব', 'ফলাফল', 'আইডি কার্ড তৈরি', 'মেসেজ', 'রিপোর্ট', 'সেটিং' ];

const staffPhotoPlaceholder = PlaceHolderImages.find(p => p.id === 'staff_photo_placeholder')?.imageUrl || '';

// Create a mock admin session
const mockAdminSession: UserSession = {
    id: 'admin',
    name: 'প্রধান অ্যাডমিন',
    permissions: allPermissions,
    photo: staffPhotoPlaceholder,
    role: 'admin',
    auth_uid: 'mock_admin_uid',
};

export function UserSessionProvider({ children }: { children: ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();

    // Redirect logic, now simplified as we are always "logged in"
    useEffect(() => {
        if (pathname === '/' || pathname.startsWith('/login')) {
            router.replace('/dashboard');
        }
    }, [pathname, router]);

    return (
        <UserSessionContext.Provider value={{ session: mockAdminSession, isLoading: false }}>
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
