'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useSchoolConfig } from "@/context/school-config-context";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogIn, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useFirestore } from "@/firebase";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import type { Staff, SystemConfig } from "@/lib/types";

export default function LoginPage() {
  const { config } = useSchoolConfig();
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();

  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useEffect(() => {
    // Clear any previous session on component mount for a clean login.
    try {
      localStorage.removeItem('userSession');
    } catch (error) {
      console.error("Could not access localStorage to clear user session", error);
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

    try {
      // Step 1: Fetch all necessary data directly from Firestore for freshness.
      const configDoc = await getDoc(doc(firestore, 'systemConfig', 'main'));
      const liveSystemConfig = configDoc.exists() ? configDoc.data() as SystemConfig : null;

      if (!liveSystemConfig) {
        toast({ variant: 'destructive', title: 'ত্রুটি', description: 'সিস্টেম কনফিগারেশন লোড করা যায়নি।' });
        setIsLoggingIn(false);
        return;
      }
      
      // Step 2: Check if it's an Admin login attempt.
      if (trimmedUserId === liveSystemConfig.adminId) {
        if (password === liveSystemConfig.adminPass) {
          // Admin login success
          toast({ title: "প্রধান অ্যাডমিন হিসেবে লগইন সফল হয়েছে!" });
          localStorage.removeItem('userSession'); // Ensure no staff session exists
          router.push('/dashboard');
        } else {
          // Wrong admin password
          toast({ variant: 'destructive', title: 'লগইন ব্যর্থ', description: 'পাসওয়ার্ড সঠিক নয়।' });
        }
        setIsLoggingIn(false);
        return; // Stop further checks
      }

      // Step 3: If not Admin, proceed as a Staff login attempt.
      // First, check if the system is locked for staff.
      if (liveSystemConfig.isLocked) {
        toast({
          variant: 'destructive',
          title: 'সিস্টেম লক করা আছে',
          description: 'সিস্টেমটি বর্তমানে শুধুমাত্র প্রধান অ্যাডমিনের জন্য খোলা আছে।',
        });
        setIsLoggingIn(false);
        return;
      }

      // System is not locked, so fetch staff list and check credentials.
      const staffQuerySnapshot = await getDocs(collection(firestore, 'staff'));
      const staffList = staffQuerySnapshot.docs.map(d => ({ id: d.id, ...d.data() } as Staff));
      
      const staffMember = staffList.find(staff => staff.userId === trimmedUserId);

      if (!staffMember) {
        toast({ variant: 'destructive', title: 'লগইন ব্যর্থ', description: 'এই ইউজার আইডিটি রেজিস্টার করা নেই।' });
      } else if (!staffMember.userPass) {
        toast({ variant: 'destructive', title: 'লগইন ব্যর্থ', description: 'এই ব্যবহারকারীর জন্য কোনো পাসওয়ার্ড সেট করা হয়নি। অনুগ্রহ করে অ্যাডমিনের সাথে যোগাযোগ করুন।' });
      } else if (staffMember.userPass === password) {
        // Staff login success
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
      }

    } catch (error) {
      console.error("Login Error:", error);
      toast({ variant: 'destructive', title: 'ত্রুটি', description: 'লগইন করার সময় একটি অপ্রত্যাশিত সমস্যা হয়েছে।' });
    } finally {
      setIsLoggingIn(false);
    }
  };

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
                  আপনার ইউজার আইডি ও পাসওয়ার্ড দিয়ে লগইন করুন।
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
      </main>
    </div>
  );
}
