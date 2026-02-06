
'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth, useFirestore, errorEmitter, FirestorePermissionError } from '@/firebase';
import { signInAnonymously, onAuthStateChanged, type User } from 'firebase/auth';
import { collection, query, where, getDocs, doc, setDoc, writeBatch, getDoc } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { useSchoolConfig } from '@/context/school-config-context';
import { Loader2 } from 'lucide-react';
import type { Staff, SystemConfig } from '@/lib/types';
import { clearLogoutFlag } from '@/lib/logout-flag';

const staffLoginSchema = z.object({
  userId: z.string().min(1, 'ইউজার আইডি আবশ্যক'),
  password: z.string().min(1, 'পাসওয়ার্ড আবশ্যক'),
});

const adminLoginSchema = z.object({
  adminId: z.string().min(1, 'অ্যাডমিন আইডি আবশ্যক'),
  adminPass: z.string().min(1, 'অ্যাডমিন পাসওয়ার্ড আবশ্যক'),
});

export default function LoginPage() {
  const { config } = useSchoolConfig();
  const { toast } = useToast();
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();

  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    clearLogoutFlag(); // Clear flag on initial load of login page
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser(user);
        setIsAuthReady(true);
      } else {
        // No user, attempt to sign in anonymously
        signInAnonymously(auth).catch((error) => {
          console.error("Anonymous sign-in failed on load:", error);
          toast({ variant: 'destructive', title: 'সংযোগ ত্রুটি', description: 'ফায়ারবেসের সাথে সংযোগ স্থাপন করা সম্ভব হয়নি।' });
        });
      }
    });
    return () => unsubscribe();
  }, [auth, toast]);

  const staffForm = useForm<z.infer<typeof staffLoginSchema>>({
    resolver: zodResolver(staffLoginSchema),
    defaultValues: { userId: '', password: '' },
  });

  const adminForm = useForm<z.infer<typeof adminLoginSchema>>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { adminId: '', adminPass: '' },
  });

  const handleStaffLogin = async (data: z.infer<typeof staffLoginSchema>) => {
    setIsLoading(true);
    if (!currentUser) {
        toast({ variant: 'destructive', title: 'প্রস্তুত নয়', description: 'সংযোগ স্থাপন করা হচ্ছে, অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।' });
        setIsLoading(false);
        return;
    }

    try {
        const q = query(collection(firestore, 'staff'), where('userId', '==', data.userId));
        const staffSnapshot = await getDocs(q);

        if (staffSnapshot.empty) {
            toast({ variant: 'destructive', title: 'লগইন ব্যর্থ', description: 'ইউজার আইডি বা পাসওয়ার্ড সঠিক নয়।' });
            setIsLoading(false);
            return;
        }

        const staffDoc = staffSnapshot.docs[0];
        const staffData = staffDoc.data() as Staff;

        if (staffData.password !== data.password) {
            toast({ variant: 'destructive', title: 'লগইন ব্যর্থ', description: 'ইউজার আইডি বা পাসওয়ার্ড সঠিক নয়।' });
            setIsLoading(false);
            return;
        }
        
        if (staffData.isVerified === false) {
             toast({ variant: 'destructive', title: 'অ্যাকাউন্ট ভেরিফাইড নয়', description: 'আপনার অ্যাকাউন্টটি এখনও ভেরিফাই করা হয়নি। অনুগ্রহ করে অ্যাডমিনের সাথে যোগাযোগ করুন।' });
             setIsLoading(false);
             return;
        }
        
        // Create mapping and session
        const batch = writeBatch(firestore);
        const mappingRef = doc(firestore, 'user_mappings', currentUser.uid);
        const mappingData = { staffId: staffDoc.id };
        batch.set(mappingRef, mappingData);

        const sessionRef = doc(firestore, 'sessions', currentUser.uid);
        const sessionData = {
            userId: staffDoc.id,
            userName: staffData.name,
            userPhoto: staffData.photo,
            loginTime: new Date(),
            lastSeen: new Date(),
        };
        batch.set(sessionRef, sessionData);
        
        batch.commit()
            .then(() => {
                clearLogoutFlag(); // Clear flag on successful login
                toast({ title: 'লগইন সফল', description: `স্বাগতম, ${staffData.name}!` });
                // The UserSessionProvider will handle the redirect automatically.
            })
            .catch((serverError) => {
                const permissionError = new FirestorePermissionError({
                    path: `user_mappings/${currentUser.uid}`,
                    operation: 'write',
                    requestResourceData: { mapping: mappingData, session: sessionData, note: "Batch write for staff login" },
                });
                errorEmitter.emit('permission-error', permissionError);
            })
            .finally(() => {
                setIsLoading(false);
            });

    } catch (error: any) {
        console.error("Staff login error:", error);
        toast({ variant: 'destructive', title: 'ত্রুটি', description: error.message || 'একটি অপ্রত্যাশিত ত্রুটি ঘটেছে।' });
        setIsLoading(false);
    }
  };

  const handleAdminLogin = async (data: z.infer<typeof adminLoginSchema>) => {
    setIsLoading(true);
     if (!currentUser) {
        toast({ variant: 'destructive', title: 'প্রস্তুত নয়', description: 'সংযোগ স্থাপন করা হচ্ছে, অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।' });
        setIsLoading(false);
        return;
    }
    
    try {
        const configDocRef = doc(firestore, 'systemConfig', 'main');
        const configDoc = await getDoc(configDocRef);

        if (!configDoc.exists()) {
             toast({ variant: 'destructive', title: 'ত্রুটি', description: 'সিস্টেম কনফিগারেশন খুঁজে পাওয়া যায়নি।' });
             setIsLoading(false);
             return;
        }
        const systemConfig = configDoc.data() as SystemConfig;
        
        if (systemConfig.adminId === data.adminId && systemConfig.adminPass === data.adminPass) {
             const batch = writeBatch(firestore);
             const mappingRef = doc(firestore, 'user_mappings', currentUser.uid);
             const mappingData = { role: 'admin' };
             batch.set(mappingRef, mappingData);

             const sessionRef = doc(firestore, 'sessions', currentUser.uid);
             const sessionData = {
                userId: 'admin',
                userName: 'প্রধান অ্যাডমিন',
                userPhoto: '',
                loginTime: new Date(),
                lastSeen: new Date(),
            };
            batch.set(sessionRef, sessionData);
            
            batch.commit()
                .then(() => {
                    clearLogoutFlag(); // Clear flag on successful login
                    toast({ title: 'অ্যাডমিন লগইন সফল', description: 'অ্যাডমিন ড্যাশবোর্ডে স্বাগতম!' });
                    // The UserSessionProvider will handle the redirect automatically.
                })
                .catch((serverError) => {
                    const permissionError = new FirestorePermissionError({
                        path: `user_mappings/${currentUser.uid}`,
                        operation: 'write',
                        requestResourceData: { mapping: mappingData, session: sessionData, note: "Batch write for admin login" },
                    });
                    errorEmitter.emit('permission-error', permissionError);
                })
                .finally(() => {
                    setIsLoading(false);
                });

        } else {
            toast({ variant: 'destructive', title: 'লগইন ব্যর্থ', description: 'অ্যাডমিন আইডি বা পাসওয়ার্ড সঠিক নয়।' });
            setIsLoading(false);
        }
    } catch(error: any) {
        console.error("Admin login error:", error);
        toast({ variant: 'destructive', title: 'ত্রুটি', description: error.message || 'একটি অপ্রত্যাশিত ত্রুটি ঘটেছে।' });
        setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <Image
            src={config.logo}
            alt="School Logo"
            width={80}
            height={80}
            className="mx-auto rounded-full"
            data-ai-hint="school logo"
          />
          <CardTitle className="font-headline text-2xl">{config.name}</CardTitle>
          <CardDescription>সফটওয়্যার লগইন প্যানেল</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="teacher" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="teacher">শিক্ষক/স্টাফ লগইন</TabsTrigger>
              <TabsTrigger value="admin">অ্যাডমিন লগইন</TabsTrigger>
            </TabsList>
            <TabsContent value="teacher">
              <Form {...staffForm}>
                <form onSubmit={staffForm.handleSubmit(handleStaffLogin)} className="space-y-4 pt-4">
                  <FormField
                    control={staffForm.control}
                    name="userId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ইউজার আইডি</FormLabel>
                        <FormControl>
                          <Input placeholder="আপনার ইউজার আইডি দিন" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={staffForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>পাসওয়ার্ড</FormLabel>
                        <FormControl>
                          <Input type="password" placeholder="আপনার পাসওয়ার্ড দিন" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full" disabled={!isAuthReady || isLoading}>
                    {isLoading ? <Loader2 className="animate-spin" /> : 'লগইন করুন'}
                  </Button>
                </form>
              </Form>
            </TabsContent>
            <TabsContent value="admin">
              <Form {...adminForm}>
                <form onSubmit={adminForm.handleSubmit(handleAdminLogin)} className="space-y-4 pt-4">
                  <FormField
                    control={adminForm.control}
                    name="adminId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>অ্যাডমিন আইডি</FormLabel>
                        <FormControl>
                          <Input placeholder="অ্যাডমিন আইডি দিন" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={adminForm.control}
                    name="adminPass"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>অ্যাডমিন পাসওয়ার্ড</FormLabel>
                        <FormControl>
                          <Input type="password" placeholder="অ্যাডমিন পাসওয়ার্ড দিন" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full" disabled={!isAuthReady || isLoading}>
                    {isLoading ? <Loader2 className="animate-spin" /> : 'অ্যাডমিন লগইন'}
                  </Button>
                </form>
              </Form>
            </TabsContent>
          </Tabs>
          {!isAuthReady && (
              <div className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>সংযোগ স্থাপন করা হচ্ছে...</span>
              </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
