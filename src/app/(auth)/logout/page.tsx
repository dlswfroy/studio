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
  const { session, isLoading: isSessionLoading } = useUserSession();
  const firestore = useFirestore();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    // Prevent re-entry and wait for session to be loaded.
    if (isLoggingOut || isSessionLoading) return;

    const performLogout = async () => {
      setIsLoggingOut(true);
      
      const uidToClear = session?.auth_uid;

      // 1. Sign out from Firebase Auth first. This will trigger onAuthStateChanged,
      // which will then trigger onSnapshot in useUserSession to set session to null.
      // The protected pages will unmount, cleaning up their listeners.
      await signOut(auth);

      // 2. After auth state has changed and components have unmounted,
      // clean up our app's session documents in the background.
      if (uidToClear) {
        try {
          const batch = writeBatch(firestore);
          const mappingRef = doc(firestore, 'user_mappings', uidToClear);
          const sessionRef = doc(firestore, 'sessions', uidToClear);
          
          batch.delete(mappingRef);
          batch.delete(sessionRef);
          
          await batch.commit();
        } catch (error) {
          // This error is not critical for the user as they are already logged out.
          // Log it for debugging purposes.
          console.error("Error cleaning up session documents during logout:", error);
        }
      }

      // 3. Finally, redirect to the login page.
      router.push('/');
    };

    // If there's no session, and we are not in the process of logging out,
    // it means the user landed here directly. Redirect them to login.
    if (!session) {
      router.push('/');
      return;
    }
    
    // If there is a session, start the logout process.
    performLogout();

  }, [session, isSessionLoading, auth, firestore, router, toast, isLoggingOut]);

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center gap-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="text-muted-foreground">লগ আউট করা হচ্ছে...</p>
    </div>
  );
}
