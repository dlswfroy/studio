'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useFirestore } from '@/firebase';
import { useUserSession } from '@/context/user-session-context';
import { Loader2 } from 'lucide-react';
import { writeBatch, doc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';

export default function LogoutPage() {
  const { session } = useUserSession();
  const firestore = useFirestore();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    // This effect runs to perform the logout operation.
    // The isLoggingOut flag prevents it from running multiple times during re-renders.
    if (isLoggingOut) return;

    const performLogout = async () => {
      setIsLoggingOut(true);

      // If there's a valid session, clean up its associated Firestore documents.
      if (session?.auth_uid) {
        try {
          const batch = writeBatch(firestore);
          const mappingRef = doc(firestore, 'user_mappings', session.auth_uid);
          const sessionRef = doc(firestore, 'sessions', session.auth_uid);
          
          batch.delete(mappingRef);
          batch.delete(sessionRef);
          
          await batch.commit();
        } catch (error) {
          console.error("Error cleaning up session documents:", error);
          toast({
            variant: 'destructive',
            title: 'লগ-আউট ত্রুটি',
            description: 'সেশন পরিষ্কার করার সময় একটি সমস্যা হয়েছে।',
          });
        }
      }

      // Always sign out from Firebase Auth.
      // The onAuthStateChanged listener in UserSessionProvider will detect this,
      // set the session to null, and the main layout guard will redirect to /login.
      await signOut(auth);
      
      // As a final fallback, manually redirect to login page.
      router.push('/login');
    };

    performLogout();

  }, [session, auth, firestore, router, toast, isLoggingOut]);

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center gap-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="text-muted-foreground">লগ আউট করা হচ্ছে...</p>
    </div>
  );
}
