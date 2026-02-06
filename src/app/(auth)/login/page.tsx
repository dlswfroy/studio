'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  signInAnonymously,
} from 'firebase/auth';
import { collection, query, where, getDocs, setDoc, doc } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, LogIn } from 'lucide-react';
import { useAuth, useFirestore } from '@/firebase';
import type { Staff } from '@/lib/types';
import Image from 'next/image';
import { useSchoolConfig } from '@/context/school-config-context';

const loginSchema = z.object({
  userId: z.string().min(1, 'ইউজার আইডি আবশ্যক'),
  password: z.string().min(1, 'পাসওয়ার্ড আবশ্যক'),
});

export default function LoginPage() {
  const { toast } = useToast();
  const { config, loading: configLoading } = useSchoolConfig();
  const auth = useAuth();
  const firestore = useFirestore();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { userId: '', password: '' },
  });

  const onSubmit = async (data: z.infer<typeof loginSchema>) => {
    setIsLoading(true);
    
    try {
      // 1. Ensure anonymous user is signed in to get a UID
      if (!auth.currentUser) {
        await signInAnonymously(auth);
      }
      const user = auth.currentUser;
      if (!user) {
        throw new Error("Firebase Authentication couldn't sign you in. Please try again.");
      }
      
      const uid = user.uid;
      let mappingData: { role: 'admin' } | { staffId: string } | null = null;
      
      // 2. Check credentials and determine mapping
      if (data.userId.toLowerCase() === 'admin') {
        // Hardcoded admin check
        if (data.password === 'admin') {
          mappingData = { role: 'admin' };
        } else {
          throw new Error('অ্যাডমিনের পাসওয়ার্ড সঠিক নয়।');
        }
      } else {
        // Staff login check (using mobile number as user ID and password for simplicity)
        const staffQuery = query(
          collection(firestore, 'staff'),
          where('mobile', '==', data.userId),
          where('isVerified', '==', true) // Ensure the staff member is verified
        );
        const staffSnapshot = await getDocs(staffQuery);

        if (staffSnapshot.empty) {
          throw new Error('এই মোবাইল নম্বর দিয়ে কোনো ভেরিফাইড স্টাফকে খুঁজে পাওয়া যায়নি।');
        }

        const staffDoc = staffSnapshot.docs[0];
        const staff = { id: staffDoc.id, ...staffDoc.data() } as Staff;

        // Using mobile number as password for this example
        if (data.password === staff.mobile) {
            mappingData = { staffId: staff.id };
        } else {
            throw new Error('স্টাফের পাসওয়ার্ড (মোবাইল নম্বর) সঠিক নয়।');
        }
      }

      // 3. Create the user mapping document in Firestore
      if (mappingData) {
        const userMappingRef = doc(firestore, 'user_mappings', uid);
        await setDoc(userMappingRef, mappingData);
        // The UserSessionProvider will detect this change and handle the redirect.
        toast({
          title: 'লগইন সফল হয়েছে',
          description: 'ড্যাশবোর্ডে রিডাইরেক্ট করা হচ্ছে...',
        });
      } else {
        // This case should ideally not be reached if logic is correct
         throw new Error('Invalid credentials.');
      }

    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'লগইন ব্যর্থ হয়েছে',
        description: error.message || 'একটি অপ্রত্যাশিত ত্রুটি ঘটেছে।',
      });
      setIsLoading(false);
    }
    // Don't set isLoading to false here, let the redirect happen.
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        {configLoading ? <Loader2 className="mx-auto h-12 w-12 animate-spin" /> :
          <Image
            src={config.logo}
            alt="School Logo"
            width={80}
            height={80}
            className="mx-auto rounded-full"
            data-ai-hint="school logo"
          />
        }
        <CardTitle className="font-headline text-2xl mt-4">{config.name}</CardTitle>
        <CardDescription>আপনার ইউজার আইডি ও পাসওয়ার্ড দিয়ে লগইন করুন।</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="userId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ইউজার আইডি</FormLabel>
                  <FormControl>
                    <Input placeholder="অ্যাডমিনের জন্য 'admin' বা স্টাফের মোবাইল নম্বর" {...field} />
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
                  <FormLabel>পাসওয়ার্ড</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="পাসওয়ার্ড" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LogIn className="mr-2" />}
              লগইন করুন
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
