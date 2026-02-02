'use client';

import { createContext, useContext, useState, ReactNode, useEffect, useMemo } from 'react';
import { schoolConfig as initialSchoolConfig } from '@/lib/data';
import type { SchoolConfig } from '@/lib/types';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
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

    const configDocRef = useMemoFirebase(() => firestore ? doc(firestore, 'configs', 'main') : null, [firestore]);
    const { data: firestoreConfig, isLoading: loading } = useDoc<SchoolConfig>(configDocRef);

    const [config, setLocalConfig] = useState<SchoolConfig>(initialSchoolConfig);
    
    useEffect(() => {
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
            // Using a blocking setDoc here to wait for completion
            await setDoc(configDocRef, newConfigData, { merge: true });
            toast({
                title: "সফল হয়েছে",
                description: "প্রতিষ্ঠানের তথ্য সফলভাবে সেভ হয়েছে।",
            });
            // The local state will be updated automatically by the useDoc hook listener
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
