'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
  Loader2,
  LogOut,
  User as UserIcon,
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
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { useUserSession } from '@/context/user-session-context';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';


const allNavItems = [
  { href: '/dashboard', label: 'ড্যাসবোর্ড', icon: LayoutGrid },
  { href: '/add-student', label: 'নতুন শিক্ষার্থী যোগ', icon: UserPlus },
  { href: '/student-profile', label: 'শিক্ষার্থী প্রোফাইল', icon: GraduationCap },
  { href: '/attendance', label: 'ডিজিটাল হাজিরা', icon: Clock },
  { href: '/routine', label: 'ক্লাস রুটিন', icon: BookOpenCheck },
  { href: '/staff', label: 'শিক্ষক ও কর্মচারী', icon: Users },
  { href: '/accounts', label: 'হিসাব', icon: Calculator },
  { href: '/results', label: 'ফলাফল', icon: BarChart3 },
  { href: '/id-card', label: 'আইডি কার্ড তৈরি', icon: Contact },
  { href: '/sms', label: 'মেসেজ', icon: Send },
  { href: '/report', label: 'রিপোর্ট', icon: FileText },
  { href: '/settings', label: 'সেটিং', icon: Settings },
];

export function AppHeader() {
  const pathname = usePathname();
  const { config, loading: isConfigLoading } = useSchoolConfig();
  const { session } = useUserSession();

  const navItems = React.useMemo(() => {
    if (!session) return [];
    if (session.role === 'admin') return allNavItems;
    // Filter nav items based on teacher permissions
    return allNavItems.filter(item => session.permissions.includes(item.label));
  }, [session]);

  const primaryNavItems = navItems.slice(0, 7);
  const secondaryNavItems = navItems.slice(7);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="mr-4">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">মেনু খুলুন</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="flex flex-col pt-10">
                 <SheetClose asChild>
                    <Link href="/dashboard" className="mb-6 flex items-center gap-3">
                      <Image
                        src={config.logo}
                        alt="School Logo"
                        width={32}
                        height={32}
                        className="rounded-lg object-contain"
                        data-ai-hint="school logo"
                      />
                      <span className="font-headline text-base font-bold text-primary">
                        {config.name}
                      </span>
                    </Link>
                  </SheetClose>

                <nav className="grid gap-2 text-base font-medium mt-4">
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
              </SheetContent>
            </Sheet>
          </div>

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
        
        <div className="ml-auto">
          {session && (
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                            <AvatarImage src={session.photo} alt={session.name} />
                            <AvatarFallback>
                                <UserIcon />
                            </AvatarFallback>
                        </Avatar>
                        <span className="hidden md:inline">{session.name}</span>
                        <ChevronDown className="ml-1 h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                     <DropdownMenuLabel>
                        <p className="font-semibold">{session.name}</p>
                        <p className="text-xs text-muted-foreground font-normal">{session.role === 'admin' ? 'অ্যাডমিন' : 'শিক্ষক'}</p>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                        <Link href="/settings"><Settings className="mr-2"/> সেটিং</Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                         <Link href="/logout"><LogOut className="mr-2"/> লগ আউট</Link>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  );
}
