'use client';

import { AppHeader } from '@/components/app-header';
import { useUserSession } from '@/context/user-session-context';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { session, isLoading } = useUserSession();
  const router = useRouter();

  useEffect(() => {
    // This effect handles redirection based on the session state.
    if (!isLoading && !session) {
      router.push('/login');
    }
  }, [isLoading, session, router]);


  // While the session is loading or if there is no session (which will trigger a redirect),
  // show a loader. This prevents any child components from rendering and attempting to fetch data
  // before the session state is definitively resolved.
  if (isLoading || !session) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  // Only render the layout and its children if the session is confirmed.
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader />
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}
