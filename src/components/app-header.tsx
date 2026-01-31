'use client';

import { schoolConfig } from '@/lib/data';
import Image from 'next/image';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Clock } from 'lucide-react';
import { useEffect, useState } from 'react';

function AppClock() {
  const [time, setTime] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleString('bn-BD', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="hidden items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1 text-sm font-medium text-primary-foreground md:flex">
      <Clock className="h-4 w-4" />
      <span className="font-mono tracking-wider">{time}</span>
    </div>
  );
}

export function AppHeader() {
  return (
    <header className="sticky top-0 z-30 shrink-0 border-b-4 border-accent bg-primary text-primary-foreground shadow-lg">
      <div className="mx-auto flex max-w-7xl items-center justify-between p-3">
        <div className="flex items-center gap-4">
          <div className="md:hidden">
            <SidebarTrigger />
          </div>
          <Image
            src={schoolConfig.logo}
            alt="School Logo"
            width={56}
            height={56}
            className="h-10 w-10 rounded-lg border-2 border-white bg-white object-cover md:h-14 md:w-14"
            data-ai-hint="school logo"
          />
          <div>
            <h1 className="font-headline text-lg font-bold uppercase tracking-wide md:text-2xl">
              {schoolConfig.name}
            </h1>
            <div className="flex flex-wrap gap-x-4 text-[10px] font-medium opacity-90 md:text-xs">
              <span>স্থাপিত: ২০১৯</span>
              <span>EIIN: {schoolConfig.eiin}</span>
              <span>কোড নং: {schoolConfig.code}</span>
            </div>
          </div>
        </div>
        <AppClock />
      </div>
    </header>
  );
}
