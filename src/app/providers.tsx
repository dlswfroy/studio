'use client';

import { SchoolConfigProvider } from '@/context/school-config-context';
import { FirebaseClientProvider } from '@/firebase';
import { UserSessionProvider } from '@/context/user-session-context';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <FirebaseClientProvider>
      <SchoolConfigProvider>
        <UserSessionProvider>{children}</UserSessionProvider>
      </SchoolConfigProvider>
    </FirebaseClientProvider>
  );
}
