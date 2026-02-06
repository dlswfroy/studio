'use client';

import { createContext, useContext, ReactNode, useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import type { User, UserInfo } from 'firebase/auth';
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';

import type { UserSession, Staff } from '@/lib/types';
import { useAuth, useFirestore, useMemoFirebase } from '@/firebase';
import { PlaceHolderImages } from '@/lib/placeholder-images';

interface UserSessionContextType {
    session: UserSession | null;
    isLoading: boolean;
}

const UserSessionContext = createContext<UserSessionContextType | undefined>(undefined);

const allPermissions = [ 'ড্যাসবোর্ড', 'শিক্ষার্থীর তথ্য', 'নতুন শিক্ষার্থী যোগ', 'ডিজিটাল হাজিরা', 'ক্লাস রুটিন', 'শিক্ষক ও কর্মচারী', 'হিসাব', 'ফলাফল', 'আইডি কার্ড তৈরি', 'মেসেজ', 'রিপোর্ট', 'সেটিং' ];
const staffPhotoPlaceholder = PlaceHolderImages.find(p => p.id === 'staff_photo_placeholder')?.imageUrl || '';

export function UserSessionProvider({ children }: { children: ReactNode }) {
    const auth = useAuth();
    const firestore = useFirestore();
    const router = useRouter();
    const pathname = usePathname();

    const [authUser, setAuthUser] = useState<User | null>(null);
    const [session, setSession] = useState<UserSession | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Step 1: Handle Firebase Auth state change
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                setAuthUser(user);
            } else {
                // If no user, try to sign in anonymously. This is the entry point.
                try {
                    await signInAnonymously(auth);
                } catch (error) {
                    console.error("Anonymous sign-in failed", error);
                    setAuthUser(null);
                    setSession(null);
                    setIsLoading(false);
                }
            }
        });
        return () => unsubscribe();
    }, [auth]);

    // Step 2: When we have an authUser, listen for their mapping document
    useEffect(() => {
        if (!authUser) {
             // If there's no authUser after trying to sign in, we are not logged in.
            if (!isLoading) { // only set session to null if initial auth check is done
                 setSession(null);
            }
            return;
        }

        const mappingDocRef = doc(firestore, 'user_mappings', authUser.uid);
        const unsubscribe = onSnapshot(mappingDocRef, (mappingDoc) => {
            if (!mappingDoc.exists()) {
                // No mapping means the user is not fully logged in yet.
                setSession(null);
                setIsLoading(false); // We know the auth state, just no session
                return;
            }

            const mappingData = mappingDoc.data();

            if (mappingData.role === 'admin') {
                setSession({
                    id: 'admin',
                    name: 'প্রধান অ্যাডমিন',
                    permissions: allPermissions,
                    photo: staffPhotoPlaceholder,
                    role: 'admin',
                    auth_uid: authUser.uid,
                });
                setIsLoading(false);
            } else if (mappingData.staffId) {
                // If it's a staff member, we need to fetch their details
                const staffDocRef = doc(firestore, 'staff', mappingData.staffId);
                const unsubStaff = onSnapshot(staffDocRef, (staffDoc) => {
                    if (staffDoc.exists()) {
                        const staffData = staffDoc.data() as Staff;
                        setSession({
                            id: staffDoc.id,
                            name: staffData.name,
                            permissions: staffData.permissions || [],
                            photo: staffData.photo || staffPhotoPlaceholder,
                            role: 'teacher',
                            auth_uid: authUser.uid,
                        });
                    } else {
                        // Mapping exists but staff doc was deleted. Treat as logged out.
                        setSession(null);
                    }
                    setIsLoading(false);
                });
                return () => unsubStaff(); // Cleanup staff listener
            }
        }, (error) => {
            console.error("Error listening to user mapping:", error);
            setSession(null);
            setIsLoading(false);
        });

        return () => unsubscribe(); // Cleanup mapping listener
    }, [authUser, firestore, isLoading]);
    
    // Step 3: Handle redirection based on session state
    useEffect(() => {
        const isAuthPage = pathname.startsWith('/login');
        
        if (!isLoading) {
            if (session && isAuthPage) {
                router.replace('/dashboard');
            }
            if (!session && !isAuthPage) {
                router.replace('/login');
            }
        }
    }, [session, isLoading, pathname, router]);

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
