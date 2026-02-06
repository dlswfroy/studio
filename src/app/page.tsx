'use client';
import { useUserSession } from '@/context/user-session-context';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function HomePage() {
  const router = useRouter();
  const { session, isLoading } = useUserSession();

  useEffect(() => {
    if (!isLoading) {
      if (session) {
        router.replace('/dashboard');
      } else {
        router.replace('/login');
      }
    }
  }, [router, session, isLoading]);

  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="ml-4">লোড হচ্ছে...</p>
    </div>
  );
}

  