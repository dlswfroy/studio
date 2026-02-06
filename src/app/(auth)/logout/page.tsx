'use client';

import { useEffect } from 'react';
import { useUserSession } from '@/context/user-session-context';
import { Loader2 } from 'lucide-react';

export default function LogoutPage() {
  const { logout } = useUserSession();

  useEffect(() => {
    logout();
  }, [logout]);

  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <p className="ml-4">লগ আউট করা হচ্ছে...</p>
    </div>
  );
}

  