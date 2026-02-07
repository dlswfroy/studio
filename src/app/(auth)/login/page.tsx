'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { useAuth, useFirestore } from '@/firebase';
import { getDoc, doc, collection, query, where, getDocs, setDoc } from 'firebase/firestore';
import { signInAnonymously } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import { useSchoolConfig } from '@/context/school-config-context';
import Image from 'next/image';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { schoolConfig as initialSchoolConfig } from '@/lib/data';


const loginSchema = z.object({
  username: z.string().min(1, 'ইউজারনেম আবশ্যক'),
  password: z.string().min(1, 'পাসওয়ার্ড আবশ্যক'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { toast } = useToast();
  const router = useRouter();
  const { config, loading: configLoading } = useSchoolConfig();
  const [isSubmittingAdmin, setIsSubmittingAdmin] = useState(false);
  const [isSubmittingTeacher, setIsSubmittingTeacher] = useState(false);
  const auth = useAuth();
  const firestore = useFirestore();

  const adminForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  const teacherForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  const handleAdminLogin = async (data: LoginFormValues) => {
    setIsSubmittingAdmin(true);

    try {
        // The user might be locked out due to a password mismatch between the DB and the initial config.
        // To resolve this, we will first attempt to log in using the credentials from the database.
        // If that fails, we will fall back to the initialSchoolConfig. This ensures the user can always
        // get in with the default password if the database one is incorrect or has been changed unexpectedly.
        const configDocRef = doc(firestore, 'configs', 'main');
        const configDoc = await getDoc(configDocRef);
        
        let loggedIn = false;

        // Try logging in with DB config first
        if (configDoc.exists()) {
            const dbConfig = configDoc.data();
            if (dbConfig && data.username === dbConfig.adminUsername && data.password === dbConfig.adminPassword) {
                loggedIn = true;
            }
        }

        // If DB login fails, try with initial config
        if (!loggedIn) {
            if (data.username === initialSchoolConfig.adminUsername && data.password === initialSchoolConfig.adminPassword) {
                loggedIn = true;
            }
        }


        if (loggedIn) {
            const userCredential = await signInAnonymously(auth);
            const user = userCredential.user;
            await setDoc(doc(firestore, 'user_mappings', user.uid), {
                id: user.uid,
                staffId: 'admin',
                role: 'admin',
            });

            // If the config document doesn't exist, create it. This ensures future logins use the DB.
            if (!configDoc.exists()) {
                try {
                    await setDoc(configDocRef, initialSchoolConfig);
                } catch (e) {
                    console.error("Failed to create initial config doc on first login:", e);
                }
            }
            
            toast({ title: 'অ্যাডমিন লগইন সফল হয়েছে' });
            router.push('/dashboard');
            return;
        }
        
        toast({ variant: 'destructive', title: 'লগইন ব্যর্থ', description: 'অ্যাডমিন ইউজারনেম অথবা পাসওয়ার্ড সঠিক নয়।' });

    } catch (error: any) {
        console.error('Admin login error:', error);
        toast({ variant: 'destructive', title: 'একটি সমস্যা হয়েছে', description: error.message });
    } finally {
        setIsSubmittingAdmin(false);
    }
  };

  const handleTeacherLogin = async (data: LoginFormValues) => {
    setIsSubmittingTeacher(true);

     try {
        const staffQuery = query(
            collection(firestore, 'staff'),
            where('username', '==', data.username),
            where('password', '==', data.password)
        );
        const staffSnapshot = await getDocs(staffQuery);

        if (!staffSnapshot.empty) {
            const staffDoc = staffSnapshot.docs[0];
            const staffData = staffDoc.data();

            if (!staffData.isVerified) {
                toast({ variant: 'destructive', title: 'অ্যাকাউন্ট ভেরিফাই করা হয়নি', description: 'আপনার অ্যাকাউন্টটি এখনও ভেরিফাই করা হয়নি। অনুগ্রহ করে অ্যাডমিনের সাথে যোগাযোগ করুন।' });
                setIsSubmittingTeacher(false);
                return;
            }

            const userCredential = await signInAnonymously(auth);
            const user = userCredential.user;
            await setDoc(doc(firestore, 'user_mappings', user.uid), {
                id: user.uid,
                staffId: staffDoc.id,
                role: 'teacher',
            });
            toast({ title: 'লগইন সফল হয়েছে', description: `স্বাগতম, ${staffData.name}` });
            router.push('/dashboard');
            return;
        }
        
        toast({ variant: 'destructive', title: 'লগইন ব্যর্থ', description: 'ইউজারনেম অথবা পাসওয়ার্ড সঠিক নয়।' });

    } catch (error: any) {
        console.error('Teacher login error:', error);
        toast({ variant: 'destructive', title: 'একটি সমস্যা হয়েছে', description: error.message });
    } finally {
        setIsSubmittingTeacher(false);
    }
  };


  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
            <CardHeader className="text-center">
                 {configLoading ? <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" /> :
                    <Image
                        src={config.logo}
                        alt="School Logo"
                        width={80}
                        height={80}
                        className="mx-auto rounded-full"
                        data-ai-hint="school logo"
                    />
                 }
                <CardTitle className="mt-4 font-headline text-2xl">{config.name}</CardTitle>
                <div className="pt-2">
                    <p className="text-base font-medium text-foreground">
                        বীরগঞ্জ পৌর উচ্চ বিদ্যালয়ের অনলাইন ম্যানেজম্যান্ট সিষ্টেমে আপনাকে স্বাগতম।
                    </p>
                    <p className="text-sm text-muted-foreground">
                        আপনার পরিচয় অনুযায়ী লগইন করুন।
                    </p>
                </div>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue="teacher" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="teacher">শিক্ষক লগইন</TabsTrigger>
                        <TabsTrigger value="admin">অ্যাডমিন লগইন</TabsTrigger>
                    </TabsList>
                    <TabsContent value="teacher">
                        <Form {...teacherForm}>
                        <form onSubmit={teacherForm.handleSubmit(handleTeacherLogin)} className="space-y-4 pt-4">
                            <FormField
                            control={teacherForm.control}
                            name="username"
                            render={({ field }) => (
                                <FormItem>
                                <Label htmlFor="teacher-username">ইউজারনেম</Label>
                                <FormControl>
                                    <Input id="teacher-username" placeholder="আপনার ইউজারনেম" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <FormField
                            control={teacherForm.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem>
                                <Label htmlFor="teacher-password">পাসওয়ার্ড</Label>
                                <FormControl>
                                    <Input id="teacher-password" type="password" placeholder="আপনার পাসওয়ার্ড" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <Button type="submit" className="w-full" disabled={isSubmittingTeacher || configLoading}>
                            {isSubmittingTeacher && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            লগইন করুন
                            </Button>
                        </form>
                        </Form>
                    </TabsContent>
                    <TabsContent value="admin">
                         <Form {...adminForm}>
                        <form onSubmit={adminForm.handleSubmit(handleAdminLogin)} className="space-y-4 pt-4">
                            <FormField
                            control={adminForm.control}
                            name="username"
                            render={({ field }) => (
                                <FormItem>
                                <Label htmlFor="admin-username">অ্যাডমিন ইউজারনেম</Label>
                                <FormControl>
                                    <Input id="admin-username" placeholder="অ্যাডমিন ইউজারনেম" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <FormField
                            control={adminForm.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem>
                                <Label htmlFor="admin-password">অ্যাডমিন পাসওয়ার্ড</Label>
                                <FormControl>
                                    <Input id="admin-password" type="password" placeholder="অ্যাডমিন পাসওয়ার্ড" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <Button type="submit" className="w-full" disabled={isSubmittingAdmin || configLoading}>
                            {isSubmittingAdmin && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            অ্যাডমিন হিসাবে লগইন করুন
                            </Button>
                        </form>
                        </Form>
                    </TabsContent>
                </Tabs>
                <p className="mt-6 text-center text-sm text-muted-foreground">
                    লগইন করতে সমস্যা হলে কর্তৃপক্ষের সাথে যোগাযোগ করুন।
                </p>
            </CardContent>
        </Card>
    </div>
  );
}
