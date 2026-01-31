'use client';

import { createContext, useContext, useState, ReactNode } from 'react';
import { schoolConfig as initialSchoolConfig } from '@/lib/data';
import type { SchoolConfig } from '@/lib/types';


interface SchoolConfigContextType {
    config: SchoolConfig;
    setConfig: (config: SchoolConfig) => void;
}

const SchoolConfigContext = createContext<SchoolConfigContextType | undefined>(undefined);

export function SchoolConfigProvider({ children }: { children: ReactNode }) {
    const [config, setConfig] = useState<SchoolConfig>(initialSchoolConfig);
    
    // In a real app, you might persist this to localStorage and rehydrate
    
    return (
        <SchoolConfigContext.Provider value={{ config, setConfig }}>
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
