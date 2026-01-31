'use client';

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { schoolConfig as initialSchoolConfig } from '@/lib/data';
import type { SchoolConfig } from '@/lib/types';


interface SchoolConfigContextType {
    config: SchoolConfig;
    setConfig: (config: SchoolConfig) => void;
}

const SchoolConfigContext = createContext<SchoolConfigContextType | undefined>(undefined);

export function SchoolConfigProvider({ children }: { children: ReactNode }) {
    const [config, setConfig] = useState<SchoolConfig>(initialSchoolConfig);
    
    useEffect(() => {
        // On initial client-side load, try to read from localStorage.
        try {
            const savedConfig = localStorage.getItem('schoolConfig');
            if (savedConfig) {
                setConfig(JSON.parse(savedConfig));
            }
        } catch (error) {
            console.error('Could not load school config from localStorage', error);
        }
    }, []);

    const updateAndPersistConfig = (newConfig: SchoolConfig) => {
        // Update state
        setConfig(newConfig);
        // Persist to localStorage
        try {
            localStorage.setItem('schoolConfig', JSON.stringify(newConfig));
        } catch (error) {
            console.error('Could not save school config to localStorage', error);
        }
    };
    
    return (
        <SchoolConfigContext.Provider value={{ config, setConfig: updateAndPersistConfig }}>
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
