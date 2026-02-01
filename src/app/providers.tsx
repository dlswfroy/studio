'use client';

import { SchoolConfigProvider } from '@/context/school-config-context';
import { FirebaseClientProvider } from '@/firebase';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SchoolConfigProvider>
      <FirebaseClientProvider>{children}</FirebaseClientProvider>
    </SchoolConfigProvider>
  );
}
