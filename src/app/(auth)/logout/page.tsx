'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useFirestore } from '@/firebase';
import { doc, deleteDoc } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function LogoutPage() {
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoggingOut, setIsLoggingOut] = useState(true);

  useEffect(() => {
    const performLogout = async () => {
      const user = auth.currentUser;
      if (user) {
        try {
          // Delete the mapping document first
          const userMappingRef = doc(firestore, 'user_mappings', user.uid);
          await deleteDoc(userMappingRef);
        } catch (error) {
          console.error("Could not delete user mapping, proceeding with logout.", error);
          // We still proceed to sign out the user from auth
        } finally {
          // Sign out from Firebase Auth
          await auth.signOut();
        }
      }
      
      // After all operations, redirect to login
      toast({ title: 'সফলভাবে লগ-আউট হয়েছেন' });
      router.replace('/login');
    };

    performLogout();
  }, [auth, firestore, router, toast]);

  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="ml-4">লগ-আউট করা হচ্ছে...</p>
    </div>
  );
}
