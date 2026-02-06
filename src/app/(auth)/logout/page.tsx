
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useFirestore } from '@/firebase';
import { Loader2 } from 'lucide-react';
import { doc, writeBatch } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { setLogoutFlag, clearLogoutFlag } from '@/lib/logout-flag';

export default function LogoutPage() {
  const firestore = useFirestore();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [status, setStatus] = useState('লগ আউট শুরু হচ্ছে...');

  useEffect(() => {
    const performLogout = async () => {
      // 1. Signal that a logout is in progress.
      setLogoutFlag();

      const user = auth.currentUser;
      if (!user) {
        // No user to log out, just clean up and redirect.
        clearLogoutFlag();
        router.push('/');
        return;
      }

      try {
        // 2. Delete user session data from Firestore.
        setStatus('আপনার সেশন মুছে ফেলা হচ্ছে...');
        const batch = writeBatch(firestore);
        const mappingRef = doc(firestore, 'user_mappings', user.uid);
        const sessionRef = doc(firestore, 'sessions', user.uid);
        batch.delete(mappingRef);
        batch.delete(sessionRef);
        await batch.commit();

        // 3. Sign the user out from Firebase Auth.
        setStatus('সিস্টেম থেকে সাইন আউট করা হচ্ছে...');
        await signOut(auth);
        
        // 4. On successful sign-out.
        toast({ title: "লগ আউট সফল", description: "আপনি সফলভাবে লগ আউট করেছেন।" });

      } catch (error) {
        console.error("Logout error:", error);
        toast({
          variant: "destructive",
          title: "লগ আউট সমস্যা",
          description: "লগ আউট করার সময় একটি সমস্যা হয়েছে।",
        });
        // Still try to sign out if DB operations fail.
        if (auth.currentUser) {
            await signOut(auth);
        }
      } finally {
        // 5. Clean up and redirect.
        setStatus('আপনাকে লগইন পৃষ্ঠায় ফিরিয়ে নেওয়া হচ্ছে...');
        clearLogoutFlag();
        router.push('/');
      }
    };

    performLogout();
    // We only want this to run once on mount, so dependency array is empty.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center gap-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="text-muted-foreground">
        {status}
      </p>
    </div>
  );
}
