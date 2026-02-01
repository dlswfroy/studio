
'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useSchoolConfig } from "@/context/school-config-context";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogIn, Loader2 } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { useFirestore, useCollection, useDoc } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import type { Staff, SystemConfig } from "@/lib/types";


export default function LoginPage() {
  const { config } = useSchoolConfig();
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();

  const staffQuery = useMemo(() => (firestore ? collection(firestore, 'staff') : null), [firestore]);
  const { data: staffList, loading: loadingStaff } = useCollection<Staff>(staffQuery);
  
  const configRef = useMemo(() => firestore ? doc(firestore, 'systemConfig', 'main') : null, [firestore]);
  const { data: systemConfig, loading: loadingConfig } = useDoc<SystemConfig>(configRef);


  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useEffect(() => {
    try {
      localStorage.removeItem('userSession');
    } catch (error) {
      console.error("Could not remove user session from localStorage", error);
    }
  }, []);

  const handleLogin = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setIsLoggingIn(true);

    if (!systemConfig) {
        toast({ variant: 'destructive', title: 'ত্রুটি', description: 'সিস্টেম কনফিগারেশন লোড করা যায়নি। অনুগ্রহ করে পৃষ্ঠাটি রিফ্রেশ করুন।' });
        setIsLoggingIn(false);
        return;
    }
    
    const trimmedUserId = userId.trim();
    const isLockActive = systemConfig.isLocked;
    
    if (isLockActive) {
      const { adminId, adminPass } = systemConfig;

      if (!adminId || !adminPass) {
        toast({ variant: 'destructive', title: 'লগইন ত্রুটি', description: 'প্রধান অ্যাডমিনের আইডি ও পাসওয়ার্ড সেট করা হয়নি।' });
        setIsLoggingIn(false);
        return;
      }

      if (trimmedUserId === adminId && password === adminPass) {
           toast({ title: "লগইন সফল হয়েছে!" });
           localStorage.removeItem('userSession');
           router.push('/dashboard');
      } else {
           toast({ variant: 'destructive', title: 'লগইন ব্যর্থ', description: 'ইউজার আইডি বা পাসওয়ার্ড সঠিক নয়।' });
           setIsLoggingIn(false);
      }
    } else {
      // System is unlocked, check for staff login
      if (!trimmedUserId || !password) {
        toast({ variant: 'destructive', title: 'ত্রুটি', description: 'অনুগ্রহ করে ইউজার আইডি এবং পাসওয়ার্ড দিন।' });
        setIsLoggingIn(false);
        return;
      }
      
      if (loadingStaff) {
         toast({ title: 'লোড হচ্ছে', description: 'স্টাফের তথ্য লোড হচ্ছে। অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন।' });
         setIsLoggingIn(false);
         return;
      }

       if (!staffList) {
          toast({ variant: 'destructive', title: 'লগইন ত্রুটি', description: 'স্টাফের তালিকা লোড করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।' });
          setIsLoggingIn(false);
          return;
      }
      
      const staffMember = staffList.find(staff => staff.userId === trimmedUserId);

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

  const pageIsLoading = loadingConfig || (!systemConfig?.isLocked && loadingStaff);

  if (pageIsLoading && !systemConfig) { // Initial full-page load
    return (
        <div className="flex min-h-screen items-center justify-center bg-background">
            <Loader2 className="h-16 w-16 animate-spin text-primary" />
        </div>
    );
  }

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
                <div className="flex items-center gap-4">
                  <h1 className="font-headline text-xl font-bold uppercase tracking-wide md:text-3xl">
                    {config.name}
                  </h1>
                </div>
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
        <Card className="w-full max-w-sm">
            <CardHeader>
                <CardTitle className="text-2xl font-headline text-center">সিস্টেম লগইন</CardTitle>
                <CardDescription className="text-center">
                  {loadingConfig ? 'লোড হচ্ছে...' : systemConfig?.isLocked ? "প্রধান অ্যাডমিনের আইডি ও পাসওয়ার্ড দিয়ে লগইন করুন।" : "আপনার ইউজার আইডি ও পাসওয়ার্ড দিয়ে লগইন করুন।"}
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
              
              <Button className="w-full" onClick={handleLogin} disabled={isLoggingIn || pageIsLoading}>
                  {(isLoggingIn || pageIsLoading) ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LogIn className="mr-2 h-4 w-4" />}
                  প্রবেশ করুন
              </Button>

              <div className="text-center">
                  <Button variant="link" className="text-xs px-0">পাসওয়ার্ড ভুলে গেছেন?</Button>
              </div>

            </CardContent>
        </Card>
      </main>
    </div>
  );
}
