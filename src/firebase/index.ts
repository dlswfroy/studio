import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { firebaseConfig } from './config';

export function initializeFirebase(): {
  app: FirebaseApp | null;
  auth: Auth | null;
  firestore: Firestore | null;
} {
  if (!firebaseConfig.apiKey) {
    if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
      console.error("Firebase API Key is missing. Firebase features will be disabled. Please check your .env.local file.");
    }
    return { app: null, auth: null, firestore: null };
  }
  
  try {
    const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    const auth = getAuth(app);
    const firestore = getFirestore(app);
    return { app, auth, firestore };
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
        console.error("Error initializing Firebase. Check your Firebase config.", error);
    }
    return { app: null, auth: null, firestore: null };
  }
}

export { FirebaseProvider, useFirebase, useFirebaseApp, useFirestore, useAuth } from './provider';
export { FirebaseClientProvider } from './client-provider';
export { useCollection } from './firestore/use-collection';
export { useDoc } from './firestore/use-doc';
export { useUser } from './auth/use-user';
