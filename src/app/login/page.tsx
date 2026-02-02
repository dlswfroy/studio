'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useSchoolConfig } from "@/context/school-config-context";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogIn, Loader2, UserCog, Users } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useAuth, useFirestore, useUser } from "@/firebase";
import { doc, getDoc, setDoc, collection, query, where, getDocs, serverTimestamp } from "firebase/firestore";
import type { Staff, SystemConfig, UserSession } from "@/lib/types";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { signOut } from "firebase/auth";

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
  const auth = useAuth();
  const { user: authUser, isUserLoading: isAuthLoading } = useUser();

  const [adminUserId, setAdminUserId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [staffUserId, setStaffUserId] = useState('');
  const [staffPassword, setStaffPassword] = useState('');

  const [isLoggingIn, setIsLoggingIn] = useState(false);
  
  const SUPER_ADMIN_ID = 'admin';

  useEffect(() => {
    // Clear any previous custom session on load
    try {
      localStorage.removeItem('userSession');
      if (auth.currentUser) {
        signOut(auth);
      }
    } catch (error) {
      console.error("Could not clear previous session", error);
    }
  }, [auth]);

  const createAndStoreSession = async (sessionData: Omit<UserSession, 'auth_uid'>, auth_uid: string) => {
      const fullSession: UserSession = { ...sessionData, auth_uid };
      
      // Store custom session object for app-level permissions
      localStorage.setItem('userSession', JSON.stringify(fullSession));

      // Create a presence document in Firestore
      const presenceData = {
          userId: sessionData.id,
          userName: sessionData.name,
          userPhoto: sessionData.photo,
          loginTime: serverTimestamp(),
          lastSeen: serverTimestamp(),
      };
      await setDoc(doc(firestore, 'sessions', sessionData.id), presenceData);

      router.push('/dashboard');
  };

  const handleAdminLogin = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setIsLoggingIn(true);

    if (!firestore || !authUser) {
      toast({ variant: 'destructive', title: 'ত্রুটি', description: ' প্রমাণীকরণ পরিষেবা প্রস্তুত নয়। অনুগ্রহ করে কিছুক্ষণ পর চেষ্টা করুন।' });
      setIsLoggingIn(false);
      return;
    }

    if (!adminUserId || !adminPassword) {
      toast({ variant: 'destructive', title: 'ত্রুটি', description: 'অনুগ্রহ করে অ্যাডমিন ইউজার আইডি এবং পাসওয়ার্ড দিন।' });
      setIsLoggingIn(false);
      return;
    }

    const inputId = adminUserId.trim().toLowerCase();

    try {
      const configDocRef = doc(firestore, 'systemConfig', 'main');
      const configDoc = await getDoc(configDocRef);

      // SCENARIO 1: System is NOT configured. Bootstrap mode for super admin.
      if (!configDoc.exists()) {
          if (inputId !== SUPER_ADMIN_ID) {
              throw new Error(`সফটওয়্যারটি এখনো সেটআপ করা হয়নি। অনুগ্রহ করে '${SUPER_ADMIN_ID}' ইউজার আইডি দিয়ে প্রথমবার লগইন করুন।`);
          }
          
          const newConfig = { adminId: SUPER_ADMIN_ID, adminPass: adminPassword, isLocked: false };
          await setDoc(configDocRef, newConfig);

          toast({ title: "প্রধান অ্যাডমিন অ্যাকাউন্ট সেটআপ ও লগইন সফল হয়েছে!" });
          
          // Map the anonymous user to the admin role
          await setDoc(doc(firestore, 'user_mappings', authUser.uid), { role: 'admin' });

          await createAndStoreSession({
              id: SUPER_ADMIN_ID,
              name: 'প্রধান অ্যাডমিন',
              permissions: allPermissions,
              photo: '',
              role: 'admin' as const,
          }, authUser.uid);
          return;
      }
      
      // SCENARIO 2: System is configured. Normal admin login.
      const systemConfig = configDoc.data() as SystemConfig;
      
      if (inputId === systemConfig.adminId.toLowerCase()) {
          if (adminPassword === systemConfig.adminPass) {
               toast({ title: "প্রধান অ্যাডমিন হিসেবে লগইন সফল হয়েছে!" });
               
               // Map the anonymous user to the admin role
               await setDoc(doc(firestore, 'user_mappings', authUser.uid), { role: 'admin' });

               await createAndStoreSession({
                  id: systemConfig.adminId,
                  name: 'প্রধান অ্যাডমিন',
                  permissions: allPermissions,
                  photo: '',
                  role: 'admin' as const,
               }, authUser.uid);
          } else {
               throw new Error("আপনার দেওয়া পাসওয়ার্ড সঠিক নয়।");
          }
      } else {
        throw new Error("আপনার দেওয়া অ্যাডমিন ইউজার আইডি সঠিক নয়।");
      }

    } catch (error: any) {
        toast({ variant: 'destructive', title: 'অ্যাডমিন লগইন ব্যর্থ', description: error.message });
    } finally {
        setIsLoggingIn(false);
    }
  };

  const handleStaffLogin = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setIsLoggingIn(true);

    if (!firestore || !authUser) {
      toast({ variant: 'destructive', title: 'ত্রুটি', description: 'প্রমাণীকরণ পরিষেবা প্রস্তুত নয়। অনুগ্রহ করে কিছুক্ষণ পর চেষ্টা করুন।' });
      setIsLoggingIn(false);
      return;
    }

    if (!staffUserId || !staffPassword) {
      toast({ variant: 'destructive', title: 'ত্রুটি', description: 'অনুগ্রহ করে আপনার ইউজার আইডি এবং পাসওয়ার্ড দিন।' });
      setIsLoggingIn(false);
      return;
    }

    try {
      // Check if system is locked
      const configDocRef = doc(firestore, 'systemConfig', 'main');
      const configDoc = await getDoc(configDocRef);

      if (configDoc.exists()) {
          const systemConfig = configDoc.data() as SystemConfig;
          if (systemConfig.isLocked) {
              throw new Error('সিস্টেমটি বর্তমানে শুধুমাত্র প্রধান অ্যাডমিনের জন্য খোলা আছে।');
          }
      } else {
         throw new Error('সিস্টেমটি এখনো কনফিগার করা হয়নি। অনুগ্রহ করে প্রথমে অ্যাডমিন হিসেবে লগইন করুন।');
      }


      // Find staff member by performing a case-insensitive and trim-safe search on the client
      const staffCollectionRef = collection(firestore, 'staff');
      const staffSnapshot = await getDocs(staffCollectionRef);

      if (staffSnapshot.empty) {
          throw new Error("কোনো স্টাফ রেজিস্টার করা নেই।");
      }
      
      const inputId = staffUserId.trim().toLowerCase();
      
      const staffDoc = staffSnapshot.docs.find(doc => {
          const data = doc.data();
          return data && typeof data.userId === 'string' && data.userId.trim().toLowerCase() === inputId;
      });

      if (!staffDoc) {
          throw new Error("আপনার ইউজার আইডি সঠিক নয় অথবা রেজিস্টার করা নেই।");
      }
      
      const staffMember = { id: staffDoc.id, ...staffDoc.data() } as Staff;

      if (staffMember.password !== staffPassword) {
          throw new Error("আপনার দেওয়া পাসওয়ার্ড সঠিক নয়।");
      }
      
      toast({ title: `স্বাগতম, ${staffMember.name}` });

      // Map the anonymous user to the staff ID
      await setDoc(doc(firestore, 'user_mappings', authUser.uid), { staffId: staffMember.id });
      
      await createAndStoreSession({
          id: staffMember.id,
          name: staffMember.name,
          permissions: staffMember.permissions || [],
          photo: staffMember.photo || '',
          role: 'teacher' as const,
      }, authUser.uid);


    } catch (error: any) {
        toast({ variant: 'destructive', title: 'লগইন ব্যর্থ', description: error.message });
    } finally {
        setIsLoggingIn(false);
    }
  };
  
  if (isAuthLoading) {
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
                key={config.logo}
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
                  আপনার ভূমিকা অনুযায়ী লগইন করুন।
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue="admin" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="admin"><UserCog className="mr-2"/>অ্যাডমিন</TabsTrigger>
                        <TabsTrigger value="teacher"><Users className="mr-2"/>শিক্ষক/স্টাফ</TabsTrigger>
                    </TabsList>
                    <TabsContent value="admin" className="space-y-4 pt-4">
                        <div className="space-y-2">
                            <Label htmlFor="adminUserId">অ্যাডমিন আইডি</Label>
                            <Input id="adminUserId" type="text" placeholder="অ্যাডমিন ইউজার আইডি" required value={adminUserId} onChange={(e) => setAdminUserId(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="adminPassword">পাসওয়ার্ড</Label>
                            <Input id="adminPassword" type="password" placeholder="অ্যাডমিন পাসওয়ার্ড" required value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} />
                        </div>
                        <Button className="w-full" onClick={handleAdminLogin} disabled={isLoggingIn}>
                            {isLoggingIn ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LogIn className="mr-2 h-4 w-4" />}
                            অ্যাডমিন লগইন
                        </Button>
                    </TabsContent>
                    <TabsContent value="teacher" className="space-y-4 pt-4">
                        <div className="space-y-2">
                            <Label htmlFor="staffUserId">ইউজার আইডি</Label>
                            <Input id="staffUserId" type="text" placeholder="আপনার ইউজার আইডি" required value={staffUserId} onChange={(e) => setStaffUserId(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="staffPassword">পাসওয়ার্ড</Label>
                            <Input id="staffPassword" type="password" placeholder="আপনার পাসওয়ার্ড" required value={staffPassword} onChange={(e) => setStaffPassword(e.target.value)} />
                        </div>
                        <Button className="w-full" onClick={handleStaffLogin} disabled={isLoggingIn}>
                            {isLoggingIn ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LogIn className="mr-2 h-4 w-4" />}
                            লগইন করুন
                        </Button>
                    </TabsContent>
                </Tabs>
              <div className="text-center mt-4">
                  <Button variant="link" className="text-xs px-0" onClick={() => toast({ title: 'অ্যাডমিনের সাথে যোগাযোগ করুন', description: 'পাসওয়ার্ড রিসেট করার জন্য অনুগ্রহ করে সিস্টেম অ্যাডমিনের সাথে যোগাযোগ করুন।' })}>পাসওয়ার্ড ভুলে গেছেন?</Button>
              </div>
            </CardContent>
        </Card>
      </main>
    </div>
  );
}
