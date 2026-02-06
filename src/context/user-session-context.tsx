
'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useAuth, useFirestore } from '@/firebase';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import type { UserSession, UserMapping, Staff } from '@/lib/types';
import { useRouter } from 'next/navigation';

interface UserSessionContextType {
    session: UserSession | null;
    isLoading: boolean;
    isLoggingOut: boolean;
    initiateLogout: () => void;
}

export let isLoggingOutGlobal = false;
export function setLoggingOut(status: boolean) {
    isLoggingOutGlobal = status;
}

const UserSessionContext = createContext<UserSessionContextType | undefined>(undefined);

const allPermissions = [ 'ড্যাসবোর্ড', 'শিক্ষার্থীর তথ্য', 'নতুন শিক্ষার্থী যোগ', 'ডিজিটাল হাজিরা', 'ক্লাস রুটিন', 'শিক্ষক ও কর্মচারী', 'হিসাব', 'ফলাফল', 'আইডি কার্ড তৈরি', 'মেসেজ', 'রিপোর্ট', 'সেটিং' ];

export function UserSessionProvider({ children }: { children: ReactNode }) {
    const [session, setSession] = useState<UserSession | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const auth = useAuth();
    const firestore = useFirestore();

    const initiateLogout = useCallback(() => {
        setLoggingOut(true);
        setIsLoggingOut(true);
    }, []);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user: User | null) => {
            if (!user) {
                setSession(null);
                setIsLoading(false);
                return;
            }

            const mappingRef = doc(firestore, 'user_mappings', user.uid);
            
            const unsubMapping = onSnapshot(mappingRef, async (mappingSnap) => {
                if (mappingSnap.exists()) {
                    const mapping = mappingSnap.data() as UserMapping;

                    let newSession: UserSession | null = null;
                    if (mapping.role === 'admin') {
                        const systemConfigRef = doc(firestore, 'systemConfig', 'main');
                        const configSnap = await getDoc(systemConfigRef);
                        const adminName = configSnap.exists() ? `অ্যাডমিন` : 'প্রধান অ্যাডমিন';
                        
                        newSession = {
                            id: 'admin',
                            name: adminName,
                            permissions: allPermissions,
                            photo: '/avatar-placeholder.png',
                            role: 'admin',
                            auth_uid: user.uid,
                        };
                    } else if (mapping.staffId) {
                        const staffRef = doc(firestore, 'staff', mapping.staffId);
                        const staffSnap = await getDoc(staffRef);
                        if (staffSnap.exists()) {
                            const staffData = staffSnap.data() as Staff;
                            newSession = {
                                id: staffData.id,
                                name: staffData.name,
                                permissions: staffData.permissions || [],
                                photo: staffData.photo,
                                role: 'teacher',
                                auth_uid: user.uid,
                            };
                        }
                    }

                    setSession(newSession);
                    if (newSession) {
                        setIsLoggingOut(false);
                        setLoggingOut(false); // Also reset global flag on new session
                    }
                } else {
                    setSession(null);
                }
                setIsLoading(false);
            }, (error) => {
                console.error("Error listening to user mapping:", error);
                setSession(null);
                setIsLoading(false);
            });

            return () => unsubMapping();
        });

        return () => unsubscribe();
    }, [auth, firestore]);

    return (
        <UserSessionContext.Provider value={{ session, isLoading, isLoggingOut, initiateLogout }}>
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
