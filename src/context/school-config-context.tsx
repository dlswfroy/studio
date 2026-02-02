'use client';

import { createContext, useContext, useState, ReactNode, useEffect, useMemo } from 'react';
import { schoolConfig as initialSchoolConfig } from '@/lib/data';
import type { SchoolConfig } from '@/lib/types';
import { useFirestore, useDoc } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

interface SchoolConfigContextType {
    config: SchoolConfig;
    setConfig: (config: Partial<SchoolConfig>) => Promise<boolean>;
    loading: boolean;
}

const SchoolConfigContext = createContext<SchoolConfigContextType | undefined>(undefined);

export function SchoolConfigProvider({ children }: { children: ReactNode }) {
    const firestore = useFirestore();
    const { toast } = useToast();

    const configDocRef = useMemo(() => firestore ? doc(firestore, 'schoolConfig', 'main') : null, [firestore]);
    const { data: firestoreConfig, loading } = useDoc<SchoolConfig>(configDocRef);

    const [config, setLocalConfig] = useState<SchoolConfig>(initialSchoolConfig);
    
    useEffect(() => {
        // If firestoreConfig is loaded and exists, use it.
        // Otherwise, the initialSchoolConfig is used as a fallback until loading is complete.
        if (firestoreConfig) {
            setLocalConfig(firestoreConfig);
        }
    }, [firestoreConfig]);


    const updateAndPersistConfig = async (newConfigData: Partial<SchoolConfig>): Promise<boolean> => {
        if (!configDocRef) {
            toast({ variant: 'destructive', title: 'ত্রুটি', description: 'ডাটাবেজ সংযোগ স্থাপন করা যায়নি।' });
            return false;
        };
        
        try {
            await setDoc(configDocRef, newConfigData, { merge: true });
            return true;
        } catch (error) {
            console.error('Could not save school config to Firestore', error);
            toast({ variant: 'destructive', title: 'সেভ করা যায়নি', description: 'ফায়ারস্টোরে তথ্য সেভ করতে সমস্যা হয়েছে।' });
            return false;
        }
    };
    
    const contextValue = {
        config,
        setConfig: updateAndPersistConfig,
        loading
    };

    return (
        <SchoolConfigContext.Provider value={contextValue}>
            {children}
        </SchoolConfigContext.Provider>
    );
}

export function useSchoolConfig() {
    const context = useContext(SchoolConfigContext);
    if (context === undefined) {
        throw new Error('useSchoolConfig must be used within a SchoolConfigProvider');
    }
    return context;
}
