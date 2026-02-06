
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useFirestore } from '@/firebase';
import { Loader2 } from 'lucide-react';
import { doc, deleteDoc, writeBatch } from 'firebase/firestore';
import { signOut, onAuthStateChanged, type User } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { setLogoutFlag, clearLogoutFlag } from '@/lib/logout-flag';

export default function LogoutPage() {
  const firestore = useFirestore();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [status, setStatus] = useState('starting'); // 'starting', 'deleting', 'signing_out', 'redirecting'
  const [authUid, setAuthUid] = useState<string | null>(null);

  useEffect(() => {
    // 1. Set the flag immediately on component mount.
    // This is the earliest possible moment and is critical for the race-condition guard.
    setLogoutFlag();

    // 2. Get the current user's UID before doing anything else.
    const initialUser = auth.currentUser;
    if (initialUser) {
      setAuthUid(initialUser.uid);
      setStatus('deleting');
    } else {
      // If there's no user, we can't do anything. Just redirect.
      clearLogoutFlag();
      router.push('/');
    }
  }, [auth, router]);


  useEffect(() => {
    // This effect runs once the UID is set and we're ready to delete.
    if (status === 'deleting' && authUid) {
      const performDeletion = async () => {
        try {
          const batch = writeBatch(firestore);
          const mappingRef = doc(firestore, 'user_mappings', authUid);
          const sessionRef = doc(firestore, 'sessions', authUid);
          
          batch.delete(mappingRef);
          batch.delete(sessionRef);
          
          await batch.commit();

          // Documents deleted, now we can sign out.
          setStatus('signing_out');
          await signOut(auth);
          
          // onAuthStateChanged will handle the final redirect.
        } catch (error) {
          console.error("Error deleting user documents:", error);
          toast({
            variant: "destructive",
            title: "লগ আউট সমস্যা",
            description: "আপনার সেশন ডেটা মুছতে একটি সমস্যা হয়েছে।",
          });
          // Still try to sign out even if deletion fails.
          await signOut(auth);
        }
      };

      performDeletion();
    }
  }, [status, authUid, firestore, auth, toast]);


  useEffect(() => {
    // This effect listens for the final sign-out to complete the process.
    const unsubscribe = onAuthStateChanged(auth, (user) => {
        if (!user && status === 'signing_out') {
            // User is officially signed out.
            setStatus('redirecting');
            toast({ title: "লগ আউট সফল", description: "আপনি সফলভাবে লগ আউট করেছেন।" });
            
            // IMPORTANT: Clear the flag just before redirecting away from the logout flow.
            clearLogoutFlag(); 
            
            router.push('/');
        }
    });

    return () => unsubscribe();
  }, [auth, status, router, toast]);

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center gap-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="text-muted-foreground">
        {status === 'starting' && 'লগ আউট শুরু হচ্ছে...'}
        {status === 'deleting' && 'আপনার সেশন মুছে ফেলা হচ্ছে...'}
        {status === 'signing_out' && 'সিস্টেম থেকে সাইন আউট করা হচ্ছে...'}
        {status === 'redirecting' && 'আপনাকে লগইন পৃষ্ঠায় ফিরিয়ে নেওয়া হচ্ছে...'}
      </p>
    </div>
  );
}
