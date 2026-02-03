
'use client';

import React, { useMemo, type ReactNode, useEffect, useState } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeFirebase } from '@/firebase';
import { getAuth, onAuthStateChanged, signInAnonymously, User } from 'firebase/auth';


interface FirebaseClientProviderProps {
  children: ReactNode;
}

export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  const [authInitialized, setAuthInitialized] = useState(false);
  
  const firebaseServices = useMemo(() => {
    // Initialize Firebase on the client side, once per component mount.
    return initializeFirebase();
  }, []); // Empty dependency array ensures this runs only once on mount
  
  useEffect(() => {
    const auth = getAuth(firebaseServices.firebaseApp);
    const unsubscribe = onAuthStateChanged(auth, (user) => {
        if (!user) {
            // If no user is signed in, sign in anonymously.
            // This ensures that `request.auth` is never null in security rules.
            signInAnonymously(auth).catch((error) => {
                console.error("Anonymous sign-in failed:", error);
            });
        }
        // Set initialization flag to true once we have a user (anonymous or otherwise)
        setAuthInitialized(true);
    });

    return () => unsubscribe();
}, [firebaseServices.firebaseApp]);


  return (
    <FirebaseProvider
      firebaseApp={firebaseServices.firebaseApp}
      auth={firebaseServices.auth}
      firestore={firebaseServices.firestore}
      isAuthInitialized={authInitialized}
    >
      {children}
    </FirebaseProvider>
  );
}
