'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth, useFirestore } from '@/firebase';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import type { UserSession, UserMapping, Staff } from '@/lib/types';
import { usePathname, useRouter } from 'next/navigation';

interface UserSessionContextType {
    session: UserSession | null;
    isLoading: boolean;
}

const UserSessionContext = createContext<UserSessionContextType | undefined>(undefined);

const allPermissions = [ 'ড্যাসবোর্ড', 'শিক্ষার্থীর তথ্য', 'নতুন শিক্ষার্থী যোগ', 'ডিজিটাল হাজিরা', 'শিক্ষক ও কর্মচারী', 'হিসাব', 'ফলাফল', 'আইডি কার্ড তৈরি', 'মেসেজ', 'রিপোর্ট', 'সেটিং' ];

export function UserSessionProvider({ children }: { children: ReactNode }) {
    const [session, setSession] = useState<UserSession | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const auth = useAuth();
    const firestore = useFirestore();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user: User | null) => {
            if (!user) {
                // No firebase user, not even anonymous.
                setIsLoading(false);
                setSession(null);
                 // If not on login page, redirect.
                if (pathname !== '/login') {
                    router.push('/login');
                }
                return;
            }

            // User is authenticated with Firebase (likely anonymously)
            // Now, listen for changes in their custom session mapping.
            const mappingRef = doc(firestore, 'user_mappings', user.uid);
            
            const unsubMapping = onSnapshot(mappingRef, async (mappingSnap) => {
                if (mappingSnap.exists()) {
                    // Mapping found, user is fully logged in.
                    const mapping = mappingSnap.data() as UserMapping;

                    if (mapping.role === 'admin') {
                        const systemConfigRef = doc(firestore, 'systemConfig', 'main');
                        const configSnap = await getDoc(systemConfigRef);
                        const adminName = configSnap.exists() ? `অ্যাডমিন` : 'প্রধান অ্যাডমিন';
                        
                        setSession({
                            id: 'admin',
                            name: adminName,
                            permissions: allPermissions,
                            photo: '/avatar-placeholder.png',
                            role: 'admin',
                            auth_uid: user.uid,
                        });
                    } else if (mapping.staffId) {
                        const staffRef = doc(firestore, 'staff', mapping.staffId);
                        const staffSnap = await getDoc(staffRef);
                        if (staffSnap.exists()) {
                            const staffData = staffSnap.data() as Staff;
                            setSession({
                                id: staffData.id,
                                name: staffData.name,
                                permissions: staffData.permissions || [],
                                photo: staffData.photo,
                                role: 'teacher',
                                auth_uid: user.uid,
                            });
                        } else {
                            // Dangling mapping, treat as not logged in.
                            setSession(null);
                        }
                    }
                    setIsLoading(false);
                } else {
                    // No mapping found. User is not fully logged in.
                    setSession(null);
                    setIsLoading(false);
                     // If on a protected page, redirect to login.
                    if (pathname !== '/login') {
                        router.push('/login');
                    }
                }
            }, (error) => {
                console.error("Error listening to user mapping:", error);
                setSession(null);
                setIsLoading(false);
                if (pathname !== '/login') {
                    router.push('/login');
                }
            });

            return () => unsubMapping();

        });

        return () => unsubscribe();
    }, [auth, firestore, pathname, router]);

    return (
        <UserSessionContext.Provider value={{ session, isLoading }}>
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
