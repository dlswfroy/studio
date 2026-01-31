'use client';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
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
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import Image from 'next/image';
import { schoolConfig } from '@/lib/data';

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

function NavLinks() {
  const pathname = usePathname();
  return (
    <>
      {navItems.map((item) => (
        <Link href={item.href} key={item.href} passHref legacyBehavior>
          <Button
            asChild
            variant={pathname === item.href ? 'secondary' : 'ghost'}
            className="w-full justify-start gap-3"
          >
            <a>
              <item.icon className="h-5 w-5" />
              <span>{item.label}</span>
            </a>
          </Button>
        </Link>
      ))}
    </>
  );
}


export function AppSidebar() {
  const isMobile = useIsMobile();
  const pathname = usePathname();

  if (isMobile === undefined) {
    return (
      <aside className="hidden md:flex flex-col w-64 border-r bg-card text-card-foreground">
         <div className="p-4 border-b h-[69px] flex items-center"></div>
         <div className="flex-1 p-2 space-y-1 overflow-y-auto"></div>
         <div className="p-2 border-t"></div>
      </aside>
    );
  }

  if (isMobile) {
    return (
      <div className="fixed bottom-4 left-4 z-50">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="icon"
              className="h-14 w-14 rounded-full shadow-lg bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              <Menu className="h-6 w-6" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-64 mb-2">
            <DropdownMenuLabel>প্রধান মেনু</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {navItems.map((item) => (
              <Link href={item.href} key={item.href} passHref>
                <DropdownMenuItem
                  className={cn(
                    'flex items-center gap-3 cursor-pointer',
                    pathname === item.href && 'bg-accent text-accent-foreground'
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </DropdownMenuItem>
              </Link>
            ))}
            <DropdownMenuSeparator />
            <Link href="/login" passHref>
              <DropdownMenuItem className="flex items-center gap-3 cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive">
                <LogOut className="h-4 w-4" />
                <span>লগআউট</span>
              </DropdownMenuItem>
            </Link>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  }

  return (
    <aside className="hidden md:flex flex-col w-64 border-r bg-card text-card-foreground">
      <div className="p-4 border-b flex items-center h-[69px]">
        <Link href="/dashboard" className="flex items-center gap-3">
           <Image
              src={schoolConfig.logo}
              alt="School Logo"
              width={40}
              height={40}
              className="rounded-lg object-contain"
            />
            <span className="font-headline font-bold text-base text-primary whitespace-nowrap">{schoolConfig.name}</span>
        </Link>
      </div>
      <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
        <NavLinks />
      </nav>
      <div className="p-2 border-t">
        <Link href="/login" passHref legacyBehavior>
            <Button asChild variant="ghost" className="w-full justify-start gap-3 text-destructive hover:text-destructive hover:bg-destructive/10">
              <a>
                <LogOut className="h-5 w-5" />
                <span>লগআউট</span>
              </a>
            </Button>
        </Link>
      </div>
    </aside>
  );
}
