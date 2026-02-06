'use client';

import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth, useFirestore } from '@/firebase';
import { Auth, User, onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, deleteDoc, setDoc } from 'firebase/firestore';
import type { Staff, UserSession, SchoolConfig } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

interface UserSessionContextType {
    session: UserSession | null;
    isLoading: boolean;
    isLoggingOut: boolean;
    logout: () => Promise<void>;
}

const UserSessionContext = createContext<UserSessionContextType | undefined>(undefined);

const staffPhotoPlaceholder = PlaceHolderImages.find(p => p.id === 'staff_photo_placeholder')?.imageUrl || '';

// Dummy nav items for permission check
const allNavItems = [
  { href: '/dashboard', label: 'ড্যাসবোর্ড' },
  { href: '/students', label: 'শিক্ষার্থীর তথ্য' },
  { href: '/add-student', label: 'নতুন শিক্ষার্থী যোগ' },
  { href: '/attendance', label: 'ডিজিটাল হাজিরা' },
  { href: '/routine', label: 'ক্লাস রুটিন' },
  { href: '/staff', label: 'শিক্ষক ও কর্মচারী' },
  { href: '/accounts', label: 'হিসাব' },
  { href: '/results', label: 'ফলাফল' },
  { href: '/id-card', label: 'আইডি কার্ড তৈরি' },
  { href: '/sms', label: 'মেসেজ' },
  { href: '/report', label: 'রিপোর্ট' },
  { href: '/settings', label: 'সেটিং' },
];


export function UserSessionProvider({ children }: { children: React.ReactNode }) {
    const [session, setSession] = useState<UserSession | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const auth = useAuth();
    const firestore = useFirestore();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user: User | null) => {
            if (user) {
                // User is signed in via Firebase Auth (anonymously in our case)
                const mappingDocRef = doc(firestore, 'user_mappings', user.uid);
                try {
                    const mappingDoc = await getDoc(mappingDocRef);

                    if (mappingDoc.exists()) {
                        const mappingData = mappingDoc.data();
                        if (mappingData.role === 'admin') {
                            const adminConfigRef = doc(firestore, 'configs', 'main');
                            const configDoc = await getDoc(adminConfigRef);
                            const configData = configDoc.data() as SchoolConfig;
                            setSession({
                                id: 'admin',
                                name: configData?.adminUsername || 'প্রধান অ্যাডমিন',
                                permissions: allNavItems.map(item => item.label), // Grant all permissions to admin
                                photo: staffPhotoPlaceholder,
                                role: 'admin',
                                auth_uid: user.uid,
                            });
                        } else {
                            const staffDocRef = doc(firestore, 'staff', mappingData.staffId);
                            const staffDoc = await getDoc(staffDocRef);
                            if (staffDoc.exists()) {
                                const staffData = staffDoc.data() as Staff;
                                setSession({
                                    id: staffData.id,
                                    name: staffData.name,
                                    permissions: staffData.permissions || [],
                                    photo: staffData.photo || staffPhotoPlaceholder,
                                    role: 'teacher',
                                    auth_uid: user.uid,
                                });
                            } else {
                                await signOut(auth);
                            }
                        }
                    } else {
                        await signOut(auth);
                    }
                } catch (error) {
                    console.error("Error fetching user session:", error);
                    await signOut(auth);
                }
            } else {
                setSession(null);
            }
            setIsLoading(false);
            setIsLoggingOut(false);
        });

        return () => unsubscribe();
    }, [auth, firestore]);
    
    const logout = useCallback(async () => {
        setIsLoggingOut(true);
        if (session) {
            const mappingDocRef = doc(firestore, 'user_mappings', session.auth_uid);
            try {
                await deleteDoc(mappingDocRef);
            } catch (e) {
                console.error("Could not delete user mapping on logout", e);
            }
        }
        await signOut(auth);
        // The onAuthStateChanged listener will handle setting session to null
        router.push('/login');
    }, [auth, firestore, router, session]);
    

    const contextValue = { session, isLoading, isLoggingOut, logout };

    // Render children immediately if on a public path
    if (pathname === '/login') {
        return (
             <UserSessionContext.Provider value={contextValue}>
                {children}
            </UserSessionContext.Provider>
        )
    }

    return (
        <UserSessionContext.Provider value={contextValue}>
            {isLoading ? (
                 <div className="flex h-screen w-full items-center justify-center bg-background">
                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                 </div>
            ) : children}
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

  