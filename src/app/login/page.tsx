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
import { useFirestore, useDoc } from "@/firebase";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import type { Staff, SystemConfig } from "@/lib/types";

export default function LoginPage() {
  const { config } = useSchoolConfig();
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();

  // Use useDoc to get initial config for UI display, but fetch fresh on login
  const configRef = useMemo(() => firestore ? doc(firestore, 'systemConfig', 'main') : null, [firestore]);
  const { data: systemConfig, loading: loadingConfig } = useDoc<SystemConfig>(configRef);

  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useEffect(() => {
    // Clear any previous session on component mount
    try {
      localStorage.removeItem('userSession');
    } catch (error) {
      console.error("Could not remove user session from localStorage", error);
    }
  }, []);

  const handleLogin = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setIsLoggingIn(true);

    if (!firestore) {
      toast({ variant: 'destructive', title: 'ত্রুটি', description: 'ডাটাবেজ সংযোগ স্থাপন করা যায়নি।' });
      setIsLoggingIn(false);
      return;
    }

    const trimmedUserId = userId.trim();
    if (!trimmedUserId || !password) {
      toast({ variant: 'destructive', title: 'ত্রুটি', description: 'অনুগ্রহ করে ইউজার আইডি এবং পাসওয়ার্ড দিন।' });
      setIsLoggingIn(false);
      return;
    }
    
    // Fetch latest config on login click to ensure fresh data
    try {
        const configDoc = await getDoc(doc(firestore, 'systemConfig', 'main'));
        const liveSystemConfig = configDoc.exists() ? configDoc.data() as SystemConfig : null;

        if (!liveSystemConfig) {
            toast({ variant: 'destructive', title: 'ত্রুটি', description: 'সিস্টেম কনফিগারেশন লোড করা যায়নি।' });
            setIsLoggingIn(false);
            return;
        }

        // --- Case 1: System is LOCKED ---
        if (liveSystemConfig.isLocked) {
            if (trimmedUserId === liveSystemConfig.adminId) {
                if (password === liveSystemConfig.adminPass) {
                    // Admin login success
                    toast({ title: "অ্যাডমিন লগইন সফল হয়েছে!" });
                    localStorage.removeItem('userSession');
                    router.push('/dashboard');
                } else {
                    // Wrong admin password
                    toast({ variant: 'destructive', title: 'লগইন ব্যর্থ', description: 'পাসওয়ার্ড সঠিক নয়।' });
                    setIsLoggingIn(false);
                }
            } else {
                // Non-admin trying to log in while locked
                toast({
                    variant: 'destructive',
                    title: 'সিস্টেম লক করা আছে',
                    description: 'সিস্টেমটি বর্তমানে শুধুমাত্র প্রধান অ্যাডমিনের জন্য খোলা আছে।',
                });
                setIsLoggingIn(false);
            }
        } 
        // --- Case 2: System is UNLOCKED ---
        else {
            if (trimmedUserId === liveSystemConfig.adminId) {
                // Admin trying to log in while unlocked
                toast({
                    variant: 'destructive',
                    title: 'লগইন ত্রুটি',
                    description: 'আপনি অ্যাডমিন আইডি দিয়ে লগইন করার চেষ্টা করছেন, কিন্তু সিস্টেমটি বর্তমানে আনলক করা আছে। অ্যাডমিন হিসেবে লগইন করতে, প্রথমে সেটিংসে গিয়ে সিস্টেমটি লক করুন।',
                    duration: 7000,
                });
                setIsLoggingIn(false);
                return;
            }

            // Proceed with staff login
            const staffQuerySnapshot = await getDocs(collection(firestore, 'staff'));
            const staffList = staffQuerySnapshot.docs.map(d => ({ id: d.id, ...d.data() } as Staff));
            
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
    } catch (error) {
        console.error("Login Error:", error);
        toast({ variant: 'destructive', title: 'ত্রুটি', description: 'লগইন করার সময় একটি অপ্রত্যাশিত সমস্যা হয়েছে।' });
        setIsLoggingIn(false);
    }
  };

  const pageIsLoading = loadingConfig;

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
