'use client';

import { createContext, useContext, ReactNode } from 'react';
import type { UserSession } from '@/lib/types';

interface UserSessionContextType {
    session: UserSession | null;
    isLoading: boolean;
}

const UserSessionContext = createContext<UserSessionContextType | undefined>(undefined);

// Hardcoded admin session to bypass login for development
const adminSession: UserSession = {
    id: 'admin',
    name: 'প্রধান অ্যাডমিন',
    permissions: [
      'ড্যাসবোর্ড',
      'শিক্ষার্থীর তথ্য',
      'নতুন শিক্ষার্থী যোগ',
      'ডিজিটাল হাজিরা',
      'শিক্ষক ও কর্মচারী',
      'হিসাব',
      'ফলাফল',
      'আইডি কার্ড তৈরি',
      'মেসেজ',
      'রিপোর্ট',
      'সেটিং',
    ],
    photo: '',
    role: 'admin',
    auth_uid: 'admin_user_uid', // A fake but consistent UID
};

export function UserSessionProvider({ children }: { children: ReactNode }) {
    // The session is always the admin session, and it's never loading.
    const value = { session: adminSession, isLoading: false };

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
