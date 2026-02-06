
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
    if (isLoggingOut || isSessionLoading) {
      return;
    }

    if (!session) {
      // Already logged out or never logged in, just redirect.
      router.push('/');
      return;
    }

    const performLogout = async () => {
      setIsLoggingOut(true);
      
      const uidToClear = session.auth_uid;

      try {
        // 1. Clean up our app's session documents in Firestore first.
        // This requires the user to still be authenticated.
        const batch = writeBatch(firestore);
        const mappingRef = doc(firestore, 'user_mappings', uidToClear);
        const sessionRef = doc(firestore, 'sessions', uidToClear);
        
        batch.delete(mappingRef);
        batch.delete(sessionRef);
        
        await batch.commit();

        // 2. After Firestore cleanup, sign out from Firebase Auth.
        // This will trigger onAuthStateChanged listeners, which will clear the
        // session in the UserSessionProvider context.
        await signOut(auth);

        // 3. Finally, redirect to the login page.
        toast({ title: "লগ আউট সফল", description: "আপনি সফলভাবে লগ আউট করেছেন।" });
        router.push('/');

      } catch (error) {
        console.error("Error during logout process:", error);
        toast({
          variant: "destructive",
          title: "লগ আউট ব্যর্থ হয়েছে",
          description: "একটি সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
        });
        // Even if cleanup fails, try to sign the user out and redirect.
        if (auth.currentUser) {
          await signOut(auth);
        }
        router.push('/');
      }
    };

    performLogout();

  }, [session, isSessionLoading, auth, firestore, router, toast, isLoggingOut]);

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center gap-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="text-muted-foreground">লগ আউট করা হচ্ছে...</p>
    </div>
  );
}
