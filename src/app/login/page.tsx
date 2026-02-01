
'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useSchoolConfig } from "@/context/school-config-context";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogIn, Loader2, LayoutGrid, GraduationCap, UserPlus, Clock, Users, Calculator, BarChart3, Contact, Send, FileText, Settings } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import type { Staff } from "@/lib/types";

// This list is used to grant full permissions to the admin user upon successful login.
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

export default function LoginPage() {
  const { config } = useSchoolConfig();
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();

  // --- Centralized State Management from Firestore ---
  const configRef = useMemo(() => firestore ? doc(firestore, 'systemConfig', 'main') : null, [firestore]);
  const { data: systemConfig, loading: loadingConfig } = useDoc<{isLocked?: boolean, adminId?: string, adminPass?: string}>(configRef);
  
  const staffQuery = useMemo(() => (firestore ? collection(firestore, 'staff') : null), [firestore]);
  const { data: staffList, loading: loadingStaff } = useCollection<Staff>(staffQuery);
  // ----------------------------------------------------

  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Clear any previous session on component mount
  useEffect(() => {
    localStorage.removeItem('userSession');
  }, []);

  const handleLogin = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setIsLoggingIn(true);
    const trimmedUserId = userId.trim();
    
    const isLockActive = systemConfig?.isLocked || false;
    
    if (isLockActive) {
      // --- ADMIN LOGIN LOGIC ---
      const savedAdminId = systemConfig?.adminId;
      const savedAdminPass = systemConfig?.adminPass;

      if (!savedAdminId || !savedAdminPass) {
        toast({ variant: 'destructive', title: 'লগইন ত্রুটি', description: 'প্রধান অ্যাডমিনের আইডি ও পাসওয়ার্ড সেট করা হয়নি। সেটিংসে গিয়ে সেট করুন।' });
        setIsLoggingIn(false);
        return;
      }

      if (trimmedUserId === savedAdminId && password === savedAdminPass) {
           toast({ title: "অ্যাডমিন হিসেবে লগইন সফল হয়েছে!" });
           // Create a full-permission session for the admin
           const adminSession = {
              id: 'admin',
              name: 'প্রধান অ্যাডমিন',
              permissions: navItems.map(item => item.label)
           };
           localStorage.setItem('userSession', JSON.stringify(adminSession));
           router.push('/dashboard');
      } else {
           toast({ variant: 'destructive', title: 'লগইন ব্যর্থ', description: 'অ্যাডমিনের ইউজার আইডি বা পাসওয়ার্ড সঠিক নয়।' });
           setIsLoggingIn(false);
      }
    } else {
      // --- STAFF LOGIN LOGIC ---
      if (!trimmedUserId || !password) {
        toast({ variant: 'destructive', title: 'ত্রুটি', description: 'অনুগ্রহ করে ইউজার আইডি এবং পাসওয়ার্ড দিন।' });
        setIsLoggingIn(false);
        return;
      }
      
      const staffMember = staffList?.find(staff => staff.userId === trimmedUserId);

      if (!staffMember) {
          toast({ variant: 'destructive', title: 'লগইন ব্যর্থ', description: 'এই ইউজার আইডিটি রেজিস্টার করা নেই।' });
          setIsLoggingIn(false);
          return;
      }

      if (!staffMember.userPass) {
        toast({ variant: 'destructive', title: 'লগইন ব্যর্থ', description: 'এই ব্যবহারকারীর জন্য কোনো পাসওয়ার্ড সেট করা হয়নি। অনুগ্রহ করে সেটিংসে যান।' });
        setIsLoggingIn(false);
        return;
      }
      
      if (staffMember.userPass === password) {
          toast({ title: `স্বাগতম, ${staffMember.name}` });
          const userSession = {
              id: staffMember.id,
              name: staffMember.name,
              permissions: staffMember.permissions || []
          };
          localStorage.setItem('userSession', JSON.stringify(userSession));
          router.push('/dashboard');
      } else {
          toast({ variant: 'destructive', title: 'লগইন ব্যর্থ', description: 'পাসওয়ার্ড সঠিক নয়।' });
          setIsLoggingIn(false);
      }
    }
  };

  const isSystemReady = firestore && !loadingConfig;
  const isStaffModeAndStaffLoading = !(systemConfig?.isLocked) && loadingStaff;
  const pageIsLoading = !isSystemReady || isStaffModeAndStaffLoading;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-primary text-primary-foreground p-4 shadow-md">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Image
                src={config.logo}
                alt="School Logo"
                width={56}
                height={56}
                className="h-14 w-14 rounded-lg border-2 border-white bg-white object-contain"
                data-ai-hint="school logo"
              />
            <div>
                <h1 className="font-headline text-xl font-bold uppercase tracking-wide md:text-3xl">
                    {config.name}
                </h1>
                <div className="flex flex-wrap gap-x-3 text-[10px] font-medium opacity-90 md:text-xs">
                  <span>স্থাপিত: {config.established}</span>
                  <span>EIIN: {config.eiin}</span>
                  <span>কোড: {config.code}</span>
                  <span>ঠিকানা: {config.addr}</span>
                  <span>মোবাইল: {config.mobile}</span>
                </div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
        {pageIsLoading ? (
            <Card className="w-full max-w-sm flex items-center justify-center p-10">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </Card>
        ) : (
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle className="text-2xl font-headline text-center">সিস্টেম লগইন</CardTitle>
                    <CardDescription className="text-center">
                    {systemConfig?.isLocked ? "প্রধান অ্যাডমিনের আইডি ও পাসওয়ার্ড দিয়ে লগইন করুন।" : "আপনার ইউজার আইডি ও পাসওয়ার্ড দিয়ে লগইন করুন।"}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                      <Label htmlFor="userId">ইউজার আইডি</Label>
                      <Input id="userId" placeholder="আপনার ইউজার আইডি লিখুন" required value={userId} onChange={(e) => setUserId(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                      <Label htmlFor="password">পাসওয়ার্ড</Label>
                      <Input id="password" type="password" placeholder="আপনার পাসওয়ার্ড লিখুন" required value={password} onChange={(e) => setPassword(e.target.value)} />
                  </div>
                  <Button className="w-full" onClick={handleLogin} disabled={isLoggingIn}>
                      {isLoggingIn ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LogIn className="mr-2 h-4 w-4" />}
                      প্রবেশ করুন
                  </Button>
                  <div className="text-center">
                      <Button variant="link" className="text-xs px-0">পাসওয়ার্ড ভুলে গেছেন?</Button>
                  </div>
                </CardContent>
            </Card>
        )}
      </main>
    </div>
  );
}
