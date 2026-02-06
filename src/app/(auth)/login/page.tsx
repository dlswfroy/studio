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

const loginSchema = z.object({
  username: z.string().min(1, 'ইউজারনেম আবশ্যক'),
  password: z.string().min(1, 'পাসওয়ার্ড আবশ্যক'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { toast } = useToast();
  const router = useRouter();
  const { config, loading: configLoading } = useSchoolConfig();
  const [isLoading, setIsLoading] = useState(false);
  const auth = useAuth();
  const firestore = useFirestore();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);

    try {
        // Directly fetch the latest config for admin credential verification
        const configDocRef = doc(firestore, 'configs', 'main');
        const configDoc = await getDoc(configDocRef);
        const liveConfig = configDoc.exists() ? configDoc.data() : null;

        // Step 1: Check for Admin
        if (liveConfig && data.username === liveConfig.adminUsername && data.password === liveConfig.adminPassword) {
            const userCredential = await signInAnonymously(auth);
            const user = userCredential.user;
            await setDoc(doc(firestore, 'user_mappings', user.uid), {
                id: user.uid,
                staffId: 'admin',
                role: 'admin',
            });
            toast({ title: 'অ্যাডমিন লগইন সফল হয়েছে' });
            router.push('/dashboard');
            return;
        }

        // Step 2: Check for Staff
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
                setIsLoading(false);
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
        
        // Step 3: No match found
        toast({ variant: 'destructive', title: 'লগইন ব্যর্থ', description: 'ইউজারনেম অথবা পাসওয়ার্ড সঠিক নয়।' });

    } catch (error: any) {
        console.error('Login error:', error);
        toast({ variant: 'destructive', title: 'একটি সমস্যা হয়েছে', description: error.message });
    } finally {
        setIsLoading(false);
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
                <CardDescription>আপনার ইউজারনেম ও পাসওয়ার্ড দিয়ে লগইন করুন</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                    control={form.control}
                    name="username"
                    render={({ field }) => (
                        <FormItem>
                        <Label htmlFor="username">ইউজারনেম</Label>
                        <FormControl>
                            <Input id="username" placeholder="আপনার ইউজারনেম" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                        <FormItem>
                        <Label htmlFor="password">পাসওয়ার্ড</Label>
                        <FormControl>
                            <Input id="password" type="password" placeholder="আপনার পাসওয়ার্ড" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <Button type="submit" className="w-full" disabled={isLoading || configLoading}>
                     {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                     লগইন করুন
                    </Button>
                </form>
                </Form>
            </CardContent>
        </Card>
    </div>
  );
}
