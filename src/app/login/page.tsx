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
import { useFirestore, useAuth } from "@/firebase";
import { doc, getDoc } from "firebase/firestore";
import type { Staff, SystemConfig } from "@/lib/types";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";

export default function LoginPage() {
  const { config } = useSchoolConfig();
  const router = useRouter();
  const { toast } = useToast();
  const firestore = useFirestore();
  const auth = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      localStorage.removeItem('userSession');
    } catch (error) {
      console.error("Could not access localStorage to clear user session", error);
    } finally {
        setIsLoading(false);
    }
  }, []);

  const handleLogin = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setIsLoggingIn(true);

    if (!firestore || !auth) {
      toast({ variant: 'destructive', title: 'ত্রুটি', description: 'ডাটাবেজ বা প্রমাণীকরণ পরিষেবা লোড করা যায়নি।' });
      setIsLoggingIn(false);
      return;
    }

    if (!email || !password) {
      toast({ variant: 'destructive', title: 'ত্রুটি', description: 'অনুগ্রহ করে ইমেল এবং পাসওয়ার্ড দিন।' });
      setIsLoggingIn(false);
      return;
    }
    
    const userEmail = email.trim().toLowerCase();

    try {
      // Step 1: Fetch system config first to know the admin email and lock status
      const configDocRef = doc(firestore, 'systemConfig', 'main');
      const configDoc = await getDoc(configDocRef);
      
      if (!configDoc.exists()) {
        throw new Error("সিস্টেম কনফিগারেশন লোড করা যায়নি। অনুগ্রহ করে অ্যাডমিনকে জানান।");
      }
      
      const systemConfig = configDoc.data() as SystemConfig;
      const adminEmail = systemConfig.adminEmail?.trim().toLowerCase();

      // Step 2: Attempt to sign in with Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Step 3: Check if the logged-in user is the admin
      if (userEmail === adminEmail) {
        toast({ title: "প্রধান অ্যাডমিন হিসেবে লগইন সফল হয়েছে!" });
        localStorage.removeItem('userSession');
        router.push('/dashboard');
        return; // Important to return here
      }
      
      // Step 4: If not admin, check for system lock
      if (systemConfig.isLocked) {
        await auth.signOut(); // Log out the user as they are not the admin during a lock
        toast({
          variant: 'destructive',
          title: 'সিস্টেম লক করা আছে',
          description: 'সিস্টেমটি বর্তমানে শুধুমাত্র প্রধান অ্যাডমিনের জন্য খোলা আছে।',
        });
        setIsLoggingIn(false);
        return;
      }

      // Step 5: If not locked and not admin, it must be a staff member. Find their details.
      const staffDocRef = doc(firestore, 'staff', user.uid);
      const staffDoc = await getDoc(staffDocRef);

      if (!staffDoc.exists()) {
        await auth.signOut();
        throw new Error("আপনার অ্যাকাউন্টটি স্টাফ হিসেবে রেজিস্টার করা নেই।");
      }

      const staffMember = { id: staffDoc.id, ...staffDoc.data() } as Staff;
      
      toast({ title: `স্বাগতম, ${staffMember.name}` });
      const userSession = {
        uid: user.uid,
        name: staffMember.name,
        permissions: staffMember.permissions || []
      };
      localStorage.setItem('userSession', JSON.stringify(userSession));
      router.push('/dashboard');

    } catch (error: any) {
        // This is the special "first admin login" handler
        if (error.code === 'auth/user-not-found') {
            const configDocRef = doc(firestore, 'systemConfig', 'main');
            const configDoc = await getDoc(configDocRef);
            if (configDoc.exists()) {
                const systemConfig = configDoc.data() as SystemConfig;
                const adminEmail = systemConfig.adminEmail?.trim().toLowerCase();

                if (userEmail === adminEmail) {
                     try {
                        // This is the first login for the admin. Let's create the account.
                        await createUserWithEmailAndPassword(auth, email, password);
                        
                        toast({ title: "প্রধান অ্যাডমিন অ্যাকাউন্ট তৈরি ও লগইন সফল হয়েছে!" });
                        localStorage.removeItem('userSession');
                        router.push('/dashboard');
                        return; // Exit after successful creation
                    } catch (creationError: any) {
                        toast({ variant: 'destructive', title: 'অ্যাডমিন অ্যাকাউন্ট তৈরি করা যায়নি', description: `একটি সমস্যা হয়েছে: ${creationError.message}` });
                    }
                }
            }
        }

        // Generic error handler for all other cases
        let description = 'একটি অপ্রত্যাশিত সমস্যা হয়েছে।';
        if (error.code) {
            switch (error.code) {
            case 'auth/invalid-credential':
            case 'auth/wrong-password':
                description = 'আপনার দেওয়া ইমেল বা পাসওয়ার্ড সঠিক নয়।';
                break;
            case 'auth/invalid-email':
                description = 'অনুগ্রহ করে একটি সঠিক ইমেল ঠিকানা দিন।';
                break;
            case 'auth/network-request-failed':
                description = 'নেটওয়ার্ক সমস্যা। আপনার ইন্টারনেট সংযোগ পরীক্ষা করুন।';
                break;
            default:
                description = error.message;
                break;
            }
        } else {
            description = error.message;
        }
        toast({ variant: 'destructive', title: 'লগইন ব্যর্থ', description });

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
                  আপনার ইমেল ও পাসওয়ার্ড দিয়ে লগইন করুন।
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              
              <div className="space-y-2">
                  <Label htmlFor="email">ইমেল</Label>
                  <Input id="email" type="email" placeholder="আপনার ইমেল লিখুন" required value={email} onChange={(e) => setEmail(e.target.value)} />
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
