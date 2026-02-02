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
import { doc, getDoc, setDoc, collection, query, where, getDocs } from "firebase/firestore";
import type { Staff, SystemConfig } from "@/lib/types";

const allPermissions = [
  'ড্যাসবোর্ড',
  'শিক্ষার্থীর তথ্য',
  'নতুন শিক্ষার্থী যোগ',
  'ডিজিটাল হাজিরা',
  'শিক্ষক ও কর্মচারী',
  'হিসাব',
  'ফলাফল',
  'আইডি কার্ড তৈরি',
  'মেসেজ',
  'রিপোর্ট',
  'সেটিং',
];

export default function LoginPage() {
  const { config } = useSchoolConfig();
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();

  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  const SUPER_ADMIN_ID = 'admin';

  useEffect(() => {
    try {
      localStorage.removeItem('userSession');
    } catch (error) {
      console.error("Could not access localStorage to clear user session", error);
    }
    
    setIsLoading(false);
  }, []);

  const handleLogin = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setIsLoggingIn(true);

    if (!firestore) {
      toast({ variant: 'destructive', title: 'ত্রুটি', description: 'ডাটাবেজ পরিষেবা প্রস্তুত নয়।' });
      setIsLoggingIn(false);
      return;
    }

    if (!userId || !password) {
      toast({ variant: 'destructive', title: 'ত্রুটি', description: 'অনুগ্রহ করে ইউজার আইডি এবং পাসওয়ার্ড দিন।' });
      setIsLoggingIn(false);
      return;
    }
    
    const inputId = userId.trim().toLowerCase();

    try {
        const configDocRef = doc(firestore, 'systemConfig', 'main');
        const configDoc = await getDoc(configDocRef);

        // SCENARIO 1: System is NOT configured. Bootstrap mode for super admin.
        if (!configDoc.exists()) {
            if (inputId !== SUPER_ADMIN_ID) {
                throw new Error(`সফটওয়্যারটি এখনো সেটআপ করা হয়নি। অনুগ্রহ করে '${SUPER_ADMIN_ID}' ইউজার আইডি দিয়ে প্রথমবার লগইন করুন।`);
            }
            
            const newConfig = { adminId: SUPER_ADMIN_ID, adminPass: password, isLocked: false };
            await setDoc(configDocRef, newConfig);

            toast({ title: "প্রধান অ্যাডমিন অ্যাকাউন্ট সেটআপ ও লগইন সফল হয়েছে!" });
            
            const adminSession = {
                id: SUPER_ADMIN_ID,
                name: 'প্রধান অ্যাডমিন',
                permissions: allPermissions
            };
            localStorage.setItem('userSession', JSON.stringify(adminSession));

            router.push('/dashboard');
            return;
        }
        
        // SCENARIO 2: System is configured. Normal login flow.
        const systemConfig = configDoc.data() as SystemConfig;
        
        if (inputId === systemConfig.adminId.toLowerCase()) {
            if (password === systemConfig.adminPass) {
                 toast({ title: "প্রধান অ্যাডমিন হিসেবে লগইন সফল হয়েছে!" });
                 const adminSession = {
                    id: systemConfig.adminId,
                    name: 'প্রধান অ্যাডমিন',
                    permissions: allPermissions
                 };
                 localStorage.setItem('userSession', JSON.stringify(adminSession));
                 router.push('/dashboard');
            } else {
                 throw new Error("আপনার দেওয়া পাসওয়ার্ড সঠিক নয়।");
            }
            return;
        }

        if (systemConfig.isLocked) {
            throw new Error('সিস্টেমটি বর্তমানে শুধুমাত্র প্রধান অ্যাডমিনের জন্য খোলা আছে।');
        }

        const staffQuery = query(collection(firestore, 'staff'), where('userId', '==', inputId));
        const staffSnapshot = await getDocs(staffQuery);

        if (staffSnapshot.empty) {
            throw new Error("আপনার ইউজার আইডি সঠিক নয় অথবা রেজিস্টার করা নেই।");
        }
        
        const staffDoc = staffSnapshot.docs[0];
        const staffMember = { id: staffDoc.id, ...staffDoc.data() } as Staff;

        if (staffMember.password !== password) {
            throw new Error("আপনার দেওয়া পাসওয়ার্ড সঠিক নয়।");
        }
        
        toast({ title: `স্বাগতম, ${staffMember.name}` });
        const userSession = {
            id: staffMember.id,
            name: staffMember.name,
            permissions: staffMember.permissions || []
        };
        localStorage.setItem('userSession', JSON.stringify(userSession));
        router.push('/dashboard');

    } catch (error: any) {
        toast({ variant: 'destructive', title: 'লগইন ব্যর্থ', description: error.message });
    } finally {
        setIsLoggingIn(false);
    }
  };
  
    if (isLoading) {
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
                  আপনার ইউজার আইডি ও পাসওয়ার্ড দিয়ে লগইন করুন।
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              
              <div className="space-y-2">
                  <Label htmlFor="userId">ইউজার আইডি</Label>
                  <Input id="userId" type="text" placeholder="আপনার ইউজার আইডি লিখুন" required value={userId} onChange={(e) => setUserId(e.target.value)} />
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
                  <Button variant="link" className="text-xs px-0" onClick={() => toast({ title: 'অ্যাডমিনের সাথে যোগাযোগ করুন', description: 'পাসওয়ার্ড রিসেট করার জন্য অনুগ্রহ করে সিস্টেম অ্যাডমিনের সাথে যোগাযোগ করুন।' })}>পাসওয়ার্ড ভুলে গেছেন?</Button>
              </div>

            </CardContent>
        </Card>
      </main>
    </div>
  );
}
