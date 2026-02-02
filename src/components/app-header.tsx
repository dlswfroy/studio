'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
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
  ChevronDown,
  User,
} from 'lucide-react';
import { signOut, getAuth } from 'firebase/auth';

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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useFirestore } from '@/firebase';
import { doc, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';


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

function AppHeaderSkeleton() {
    const skeletonNavItems = [
        { width: 'w-24' },
        { width: 'w-32' },
        { width: 'w-40' },
        { width: 'w-32' },
        { width: 'w-36' },
        { width: 'w-20' },
    ];
  return (
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container flex h-16 items-center">
              <Skeleton className="mr-4 h-9 w-9 md:hidden" />
              <div className="mr-6 flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-lg" />
                  <Skeleton className="hidden h-7 w-48 sm:block" />
              </div>
              <div className="hidden flex-1 items-center gap-1 md:flex">
                  {skeletonNavItems.map((item, index) => (
                      <Skeleton key={index} className={cn("h-9", item.width)} />
                  ))}
              </div>
              <div className="ml-auto hidden items-center md:flex gap-4">
                <div className="flex items-center gap-2">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-5 w-24" />
                </div>
                <Skeleton className="h-9 w-28" />
              </div>
          </div>
    </header>
  );
}

export function AppHeader() {
  const [isClient, setIsClient] = useState(false);
  const [userPermissions, setUserPermissions] = useState<string[] | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);

  const pathname = usePathname();
  const router = useRouter();
  const { config } = useSchoolConfig();
  const firestore = useFirestore();

  useEffect(() => {
    setIsClient(true);
    try {
        const session = localStorage.getItem('userSession');
        if (session) {
            const userData = JSON.parse(session);
            setUserPermissions(userData.permissions || []);
            setUserName(userData.name || null);
            setUserPhoto(userData.photo || null);
            setSessionId(userData.id || null);
        } else if (pathname !== '/login') {
            router.push('/login');
        }
    } catch (e) {
        console.error("Failed to parse user session", e);
        if (pathname !== '/login') {
            router.push('/login');
        }
    }
  }, [pathname, router]);

  useEffect(() => {
    if (!firestore || !sessionId) return;

    // Heartbeat interval to keep the session alive
    const intervalId = setInterval(() => {
      const sessionRef = doc(firestore, 'sessions', sessionId);
      updateDoc(sessionRef, { lastSeen: serverTimestamp() }).catch(err => {
        if (process.env.NODE_ENV === 'development') {
            console.warn("Heartbeat failed (session might have ended):", err.message);
        }
      });
    }, 1 * 60 * 1000); // every 1 minute

    // Best-effort cleanup on tab close
    const handleBeforeUnload = () => {
      if (firestore && sessionId) {
        const sessionRef = doc(firestore, 'sessions', sessionId);
        deleteDoc(sessionRef);
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [firestore, sessionId]);


  const handleLogout = async () => {
    if (firestore && sessionId) {
        const sessionRef = doc(firestore, 'sessions', sessionId);
        try {
            await deleteDoc(sessionRef);
        } catch (error) {
            console.error("Could not delete session on logout:", error);
        }
    }

    localStorage.removeItem('userSession');
    
    // Also sign out from Firebase Auth if a user happened to be logged in
    const auth = getAuth();
    if (auth.currentUser) {
        signOut(auth);
    }
    
    router.push('/login');
  };

  const visibleNavItems = useMemo(() => {
    if (!userPermissions) return [];
    return navItems.filter(item => userPermissions.includes(item.label));
  }, [userPermissions]);

  const primaryNavItems = visibleNavItems.slice(0, 5);
  const secondaryNavItems = visibleNavItems.slice(5);

  if (!isClient || !userPermissions) {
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
                  {visibleNavItems.map((item) => (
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
                <div className="mt-auto border-t pt-2">
                    {userName && (
                        <div className="flex items-center gap-3 p-2 mb-2">
                            <Avatar className="h-9 w-9">
                                <AvatarImage src={userPhoto || ''} alt={userName} />
                                <AvatarFallback>
                                    <User className="h-5 w-5" />
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="text-sm font-semibold">{userName}</p>
                                <p className="text-xs text-muted-foreground">লগইন করা আছে</p>
                            </div>
                        </div>
                    )}
                   <SheetClose asChild>
                        <Button onClick={handleLogout} variant="ghost" className="w-full justify-start gap-3 text-destructive hover:text-destructive hover:bg-destructive/10">
                            <LogOut className="h-5 w-5" />
                            <span>লগআউট</span>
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
            {secondaryNavItems.length > 0 && (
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
            )}
        </nav>

        {/* User profile and Logout Button */}
        <div className="hidden md:flex items-center ml-auto gap-4">
            {userName && (
                <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                        <AvatarImage src={userPhoto || ''} alt={userName} />
                        <AvatarFallback>
                            <User className="h-4 w-4" />
                        </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium text-foreground">{userName}</span>
                </div>
            )}
            <Button onClick={handleLogout} variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                <LogOut className="mr-2 h-4 w-4" />
                লগআউট
            </Button>
        </div>
      </div>
    </header>
  );
}
