
'use client';

import { createContext, useContext, useState, ReactNode, useEffect, useMemo } from 'react';
import { schoolConfig as initialSchoolConfig } from '@/lib/data';
import type { SchoolConfig } from '@/lib/types';
import { useFirestore, useDoc, useMemoFirebase, errorEmitter, FirestorePermissionError } from '@/firebase';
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


    const updateAndPersistConfig = (newConfigData: Partial<SchoolConfig>): Promise<boolean> => {
        if (!configDocRef) {
            toast({ variant: 'destructive', title: 'ত্রুটি', description: 'ডাটাবেজ সংযোগ স্থাপন করা যায়নি।' });
            return Promise.resolve(false);
        };
        
        return setDoc(configDocRef, newConfigData, { merge: true })
            .then(() => {
                toast({
                    title: "সফল হয়েছে",
                    description: "প্রতিষ্ঠানের তথ্য সফলভাবে সেভ হয়েছে।",
                });
                return true;
            })
            .catch((serverError) => {
                const permissionError = new FirestorePermissionError({
                    path: configDocRef.path,
                    operation: 'update',
                    requestResourceData: newConfigData,
                });
                errorEmitter.emit('permission-error', permissionError);
                return false;
            });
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
