'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Image from 'next/image';
import {
  Menu,
  LayoutGrid,
  GraduationCap,
  UserPlus,
  Clock,
  BookOpenCheck,
  Users,
  Calculator,
  BarChart3,
  Contact,
  Send,
  FileText,
  Settings,
  ChevronDown,
  LogOut,
  User,
  Loader2,
} from 'lucide-react';

import { useSchoolConfig } from '@/context/school-config-context';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { useUserSession } from '@/context/user-session-context';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';


const navItems = [
  { href: '/dashboard', label: 'ড্যাসবোর্ড', icon: LayoutGrid, adminOnly: false },
  { href: '/students', label: 'শিক্ষার্থীর তথ্য', icon: GraduationCap, adminOnly: false },
  { href: '/add-student', label: 'নতুন শিক্ষার্থী যোগ', icon: UserPlus, adminOnly: false },
  { href: '/attendance', label: 'ডিজিটাল হাজিরা', icon: Clock, adminOnly: false },
  { href: '/routine', label: 'ক্লাস রুটিন', icon: BookOpenCheck, adminOnly: false },
  { href: '/staff', label: 'শিক্ষক ও কর্মচারী', icon: Users, adminOnly: true },
  { href: '/accounts', label: 'হিসাব', icon: Calculator, adminOnly: false },
  { href: '/results', label: 'ফলাফল', icon: BarChart3, adminOnly: false },
  { href: '/id-card', label: 'আইডি কার্ড তৈরি', icon: Contact, adminOnly: false },
  { href: '/sms', label: 'মেসেজ', icon: Send, adminOnly: false },
  { href: '/report', label: 'রিপোর্ট', icon: FileText, adminOnly: false },
  { href: '/settings', label: 'সেটিং', icon: Settings, adminOnly: false },
];

export function AppHeader() {
  const { session, isLoading: isSessionLoading } = useUserSession();
  const pathname = usePathname();
  const { config, loading: isConfigLoading } = useSchoolConfig();

  const visibleNavItems = useMemo(() => {
    if (!session) return [];
    if (session.role === 'admin') {
      return navItems; // Admin sees all
    }
    // Filter based on staff permissions
    return navItems.filter(item => !item.adminOnly && (session.permissions || []).includes(item.label));
  }, [session]);

  const primaryNavItems = visibleNavItems.slice(0, 7);
  const secondaryNavItems = visibleNavItems.slice(7);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        {session && (
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="mr-4">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="flex flex-col pt-10">
                <SheetHeader className="text-left border-b pb-4">
                    <SheetTitle className="flex items-center gap-2">
                        <User className="h-5 w-5" />
                        <span>{session.name}</span>
                    </SheetTitle>
                    <SheetDescription>
                        {session.role === 'admin' ? 'অ্যাডমিন' : 'শিক্ষক'}
                    </SheetDescription>
                </SheetHeader>
                <nav className="grid gap-2 text-base font-medium mt-4">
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
                   <SheetClose asChild>
                      <Link
                        href="/logout"
                        className="flex items-center gap-4 px-3 py-2 rounded-lg text-destructive"
                      >
                        <LogOut className="h-5 w-5" />
                        লগ-আউট
                      </Link>
                    </SheetClose>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        )}

        <Link href="/dashboard" className="flex items-center gap-3 mr-6">
          {isConfigLoading ? <Loader2 className="h-8 w-8 animate-spin" /> :
            <Image
              key={config.logo}
              src={config.logo}
              alt="School Logo"
              width={40}
              height={40}
              className="rounded-lg object-contain"
              data-ai-hint="school logo"
            />
          }
          <span className="hidden font-headline text-lg font-bold text-primary sm:block">
            {config.name}
          </span>
        </Link>
        
        {session && (
          <nav className="hidden items-center gap-1 md:flex">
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
        )}
        
        <div className="ml-auto">
          {isSessionLoading ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : session ? (
             <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                    <Avatar>
                        <AvatarImage src={session.photo} alt={session.name} />
                        <AvatarFallback>
                            <User />
                        </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel className='text-center'>{session.name}</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                        <Link href="/logout">
                            <LogOut className="mr-2" />
                            লগ-আউট
                        </Link>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
          ) : null }
        </div>
      </div>
    </header>
  );
}
