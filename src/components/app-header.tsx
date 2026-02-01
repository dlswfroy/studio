'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import {
  Menu,
  LayoutGrid,
  GraduationCap,
  UserPlus,
  Clock,
  Users,
  Calculator,
  BarChart3,
  Contact,
  Send,
  FileText,
  Settings,
  LogOut,
  ChevronDown
} from 'lucide-react';

import { useSchoolConfig } from '@/context/school-config-context';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose,
} from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';


const navItems = [
  { href: '/dashboard', icon: LayoutGrid, label: 'ড্যাসবোর্ড' },
  { href: '/students', icon: GraduationCap, label: 'শিক্ষার্থীর তথ্য' },
  { href: '/add-student', icon: UserPlus, label: 'নতুন শিক্ষার্থী যোগ' },
  { href: '/attendance', icon: Clock, label: 'ডিজিটাল হাজিরা' },
  { href: '/staff', icon: Users, label: 'শিক্ষক ও কর্মচারী' },
  { href: '/accounts', icon: Calculator, label: 'হিসাব' },
  { href: '/results', icon: BarChart3, label: 'ফলাফল' },
  { href: '/id-card', icon: Contact, label: 'আইডি কার্ড তৈরি' },
  { href: '/sms', icon: Send, label: 'মেসেজ' },
  { href: '/report', icon: FileText, label: 'রিপোর্ট' },
  { href: '/settings', icon: Settings, label: 'সেটিং' },
];

const primaryNavItems = navItems.slice(0, 5);
const secondaryNavItems = navItems.slice(5);

function AppHeaderSkeleton() {
  return (
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container flex h-16 items-center">
              {/* Mobile Menu Trigger */}
              <Skeleton className="mr-4 h-9 w-9 md:hidden" />
              
              {/* Logo and Name */}
              <div className="mr-6 flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-lg" />
                  <Skeleton className="hidden h-7 w-48 sm:block" />
              </div>
              
              {/* Desktop Navigation */}
              <div className="hidden flex-1 items-center gap-1 md:flex">
                  <Skeleton className="h-9 w-24" />
                  <Skeleton className="h-9 w-32" />
                  <Skeleton className="h-9 w-40" />
                  <Skeleton className="h-9 w-32" />
                  <Skeleton className="h-9 w-36" />
                  <Skeleton className="h-9 w-20" />
              </div>
              
              {/* Logout Button */}
              <div className="ml-auto hidden items-center md:flex">
                  <Skeleton className="h-9 w-28" />
              </div>
          </div>
    </header>
  );
}

export function AppHeader() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const pathname = usePathname();
  const { config } = useSchoolConfig();
  
  if (!isClient) {
    return <AppHeaderSkeleton />;
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        {/* Mobile Menu Trigger */}
        <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="mr-4">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="flex flex-col pt-10">
                <nav className="grid gap-2 text-base font-medium">
                  {navItems.map((item) => (
                    <SheetClose asChild key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                            "flex items-center gap-4 px-3 py-2 rounded-lg",
                            pathname === item.href ? "bg-muted text-primary font-semibold" : "text-muted-foreground hover:text-primary"
                        )}
                      >
                        <item.icon className="h-5 w-5" />
                        {item.label}
                      </Link>
                    </SheetClose>
                  ))}
                </nav>
                <div className="mt-auto">
                   <SheetClose asChild>
                        <Button asChild variant="ghost" className="w-full justify-start gap-3 text-destructive hover:text-destructive hover:bg-destructive/10">
                            <Link href="/login">
                                <LogOut className="h-5 w-5" />
                                <span>লগআউট</span>
                            </Link>
                        </Button>
                   </SheetClose>
                </div>
              </SheetContent>
            </Sheet>
        </div>

        {/* Logo and Name */}
        <Link href="/dashboard" className="flex items-center gap-3 mr-6">
          <Image
            src={config.logo}
            alt="School Logo"
            width={40}
            height={40}
            className="rounded-lg object-contain"
            data-ai-hint="school logo"
          />
          <span className="hidden font-headline text-lg font-bold text-primary sm:block">
            {config.name}
          </span>
        </Link>
        
        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 md:flex flex-1">
            {primaryNavItems.map((item) => (
                 <Button asChild variant={pathname === item.href ? "secondary" : "ghost"} size="sm" key={item.href}>
                    <Link href={item.href} className="text-sm font-medium">
                        {item.label}
                    </Link>
                </Button>
            ))}
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                        আরও <ChevronDown className="ml-1 h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                    {secondaryNavItems.map(item => (
                         <DropdownMenuItem key={item.href} asChild>
                            <Link href={item.href}>{item.label}</Link>
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
        </nav>

        {/* Logout Button */}
        <div className="hidden md:flex items-center ml-auto">
            <Button asChild variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                <Link href="/login">
                <LogOut className="mr-2 h-4 w-4" />
                লগআউট
                </Link>
            </Button>
        </div>
      </div>
    </header>
  );
}
