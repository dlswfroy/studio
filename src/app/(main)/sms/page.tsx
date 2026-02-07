'use client';

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Send, Search, Loader2, Users, User } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useFirestore } from '@/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import type { Student } from '@/lib/types';
import { sendSmsToGuardians, type SendSmsInput } from '@/ai/flows/send-sms-flow';

const classOptions = [
    { value: '6', label: 'ষষ্ঠ' },
    { value: '7', label: 'সপ্তম' },
    { value: '8', label: 'অষ্টম' },
    { value: '9', label: 'নবম' },
    { value: '10', 'label': 'দশম' },
];

const bulkSmsSchema = z.object({
  classId: z.string().min(1, 'শ্রেণি নির্বাচন করুন'),
  message: z.string(),
});

const individualSmsSchema = z.object({
  message: z.string(),
});

type BulkSmsFormData = z.infer<typeof bulkSmsSchema>;
type IndividualSmsFormData = z.infer<typeof individualSmsSchema>;

export default function SmsPage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  
  // State for individual search
  const [searchClass, setSearchClass] = useState('');
  const [searchRoll, setSearchRoll] = useState('');
  const [searchedStudent, setSearchedStudent] = useState<Student | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  // State for sending status
  const [isSendingBulk, setIsSendingBulk] = useState(false);
  const [isSendingIndividual, setIsSendingIndividual] = useState(false);

  const bulkForm = useForm<BulkSmsFormData>({
    resolver: zodResolver(bulkSmsSchema),
    defaultValues: { classId: '', message: '' },
  });

  const individualForm = useForm<IndividualSmsFormData>({
    resolver: zodResolver(individualSmsSchema),
     defaultValues: { message: '' },
  });

  const handleStudentSearch = async () => {
    if (!searchClass || !searchRoll) {
        toast({ variant: 'destructive', title: 'অনুগ্রহ করে শ্রেণি ও রোল দিন' });
        return;
    }
    setIsSearching(true);
    setSearchedStudent(null);
    try {
        const studentQuery = query(collection(firestore, 'students'), where('class', '==', searchClass), where('roll', '==', searchRoll));
        const studentSnapshot = await getDocs(studentQuery);
        if (studentSnapshot.empty) {
            toast({ variant: 'destructive', title: 'শিক্ষার্থী পাওয়া যায়নি' });
        } else {
            const studentData = studentSnapshot.docs[0].data() as Student;
            setSearchedStudent({ ...studentData, id: studentSnapshot.docs[0].id });
        }
    } catch (error) {
        console.error(error);
        toast({ variant: 'destructive', title: 'শিক্ষার্থী খুঁজতে গিয়ে সমস্যা হয়েছে' });
    } finally {
        setIsSearching(false);
    }
  };

  const executeSmsSend = async (students: SendSmsInput, type: 'bulk' | 'individual') => {
    if (type === 'bulk') setIsSendingBulk(true);
    else setIsSendingIndividual(true);

    try {
        const result = await sendSmsToGuardians(students);
        if (result.success) {
            toast({
                title: 'SMS পাঠানো হয়েছে',
                description: result.message,
            });
            if (type === 'bulk') bulkForm.reset({ classId: '', message: ''});
            else individualForm.reset({ message: ''});
        } else {
            throw new Error(result.message);
        }
    } catch (e: any) {
        toast({
            variant: 'destructive',
            title: 'SMS পাঠানো ব্যর্থ হয়েছে',
            description: e.message || 'একটি অপ্রত্যাশিত ত্রুটি ঘটেছে।',
        });
    } finally {
        if (type === 'bulk') setIsSendingBulk(false);
        else setIsSendingIndividual(false);
    }
  };

  const onBulkSubmit = async (data: BulkSmsFormData) => {
    if (!firestore) return;
    const studentQuery = query(collection(firestore, 'students'), where('class', '==', data.classId));
    const studentSnapshot = await getDocs(studentQuery);
    if (studentSnapshot.empty) {
        toast({ variant: 'destructive', title: 'এই শ্রেণিতে কোনো শিক্ষার্থী নেই' });
        return;
    }

    const studentsToSend: SendSmsInput = studentSnapshot.docs.map(doc => {
        const student = doc.data() as Student;
        return {
            studentName: student.name_bn,
            roll: student.roll,
            mobile: student.mobile,
        };
    }).filter(s => s.mobile);

    if (studentsToSend.length === 0) {
        toast({ variant: 'destructive', title: 'কোনো শিক্ষার্থীর মোবাইল নম্বর পাওয়া যায়নি' });
        return;
    }
    
    await executeSmsSend(studentsToSend, 'bulk');
  };
  
  const onIndividualSubmit = async (data: IndividualSmsFormData) => {
      if (!searchedStudent || !searchedStudent.mobile) {
          toast({ variant: 'destructive', title: 'শিক্ষার্থীর মোবাইল নম্বর নেই' });
          return;
      }
      const studentToSend: SendSmsInput = [{
          studentName: searchedStudent.name_bn,
          roll: searchedStudent.roll,
          mobile: searchedStudent.mobile,
      }];
      await executeSmsSend(studentToSend, 'individual');
  };

  return (
    <div className="space-y-6">
      <h2 className="font-headline text-3xl font-bold text-primary">SMS ও নোটিফিকেশন প্যানেল</h2>
      <p className="text-muted-foreground -mt-4">
        এখান থেকে শিক্ষার্থী বা অভিভাবকদের কাছে গুরুত্বপূর্ণ বার্তা পাঠান। অনুগ্রহ করে মনে রাখবেন, বর্তমান সিস্টেমে একটি নির্দিষ্ট "অনুপস্থিতির বার্তা" পাঠানো হয়। মেসেজের বিষয়বস্তু পরিবর্তন করার সুবিধা শীঘ্রই যুক্ত করা হবে।
      </p>

      <Tabs defaultValue="bulk" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="bulk"><Users className="mr-2"/> শ্রেণিভিত্তিক মেসেজ</TabsTrigger>
          <TabsTrigger value="individual"><User className="mr-2"/> নির্দিষ্ট শিক্ষার্থীকে মেসেজ</TabsTrigger>
        </TabsList>

        {/* Bulk SMS Tab */}
        <TabsContent value="bulk">
          <Card>
            <CardHeader>
              <CardTitle>সকল শিক্ষার্থীকে একসাথে মেসেজ পাঠান</CardTitle>
              <CardDescription>একটি শ্রেণি নির্বাচন করে সেই শ্রেণির সকল শিক্ষার্থীর অভিভাবকের কাছে একসাথে মেসেজ পাঠান।</CardDescription>
            </CardHeader>
            <form onSubmit={bulkForm.handleSubmit(onBulkSubmit)}>
                <CardContent className="space-y-4">
                    <Controller
                        name="classId"
                        control={bulkForm.control}
                        render={({ field }) => (
                            <Select onValueChange={field.onChange} value={field.value || ''}>
                                <SelectTrigger><SelectValue placeholder="শ্রেণি নির্বাচন করুন" /></SelectTrigger>
                                <SelectContent>
                                    {classOptions.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        )}
                    />
                     <Controller
                        name="message"
                        control={bulkForm.control}
                        render={({ field }) => (
                           <Textarea 
                                placeholder="আপনার মেসেজ এখানে লিখুন (বর্তমানে নিষ্ক্রিয়)..." 
                                {...field}
                                disabled
                           />
                        )}
                    />
                    {bulkForm.formState.errors.classId && <p className="text-sm text-destructive">{bulkForm.formState.errors.classId.message}</p>}
                </CardContent>
                <CardFooter>
                    <Button type="submit" disabled={isSendingBulk}>
                        {isSendingBulk ? <Loader2 className="mr-2 animate-spin"/> : <Send className="mr-2" />}
                        মেসেজ পাঠান
                    </Button>
                </CardFooter>
            </form>
          </Card>
        </TabsContent>

        {/* Individual SMS Tab */}
        <TabsContent value="individual">
            <Card>
                <CardHeader>
                <CardTitle>নির্দিষ্ট শিক্ষার্থীকে মেসেজ পাঠান</CardTitle>
                <CardDescription>শ্রেণি ও রোল দিয়ে শিক্ষার্থী খুঁজে বের করে মেসেজ পাঠান।</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3 items-end">
                        <div className="space-y-1">
                            <Label>শ্রেণি</Label>
                            <Select onValueChange={setSearchClass} value={searchClass}>
                                <SelectTrigger><SelectValue placeholder="শ্রেণি নির্বাচন" /></SelectTrigger>
                                <SelectContent>
                                    {classOptions.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-1">
                            <Label>রোল</Label>
                            <Input placeholder="রোল নম্বর" value={searchRoll} onChange={(e) => setSearchRoll(e.target.value)} />
                        </div>
                        <Button onClick={handleStudentSearch} disabled={isSearching}>
                            {isSearching ? <Loader2 className="mr-2 animate-spin"/> : <Search className="mr-2" />}
                            শিক্ষার্থী খুঁজুন
                        </Button>
                    </div>

                    {searchedStudent && (
                        <div className="pt-6 border-t">
                             <div className="rounded-md border bg-muted p-4 mb-4">
                                <p className="font-semibold">নাম: {searchedStudent.name_bn}</p>
                                <p className="text-sm text-muted-foreground">শ্রেণি: {classOptions.find(c=>c.value === searchedStudent.class)?.label}, রোল: {searchedStudent.roll}</p>
                                <p className="text-sm text-muted-foreground">অভিভাবকের মোবাইল: {searchedStudent.mobile || 'নম্বর নেই'}</p>
                            </div>
                            <form onSubmit={individualForm.handleSubmit(onIndividualSubmit)}>
                                 <Controller
                                    name="message"
                                    control={individualForm.control}
                                    render={({ field }) => (
                                       <Textarea 
                                            placeholder="আপনার মেসেজ এখানে লিখুন (বর্তমানে নিষ্ক্রিয়)..." 
                                            {...field}
                                            disabled
                                        />
                                    )}
                                />
                                <Button type="submit" className="mt-4" disabled={isSendingIndividual}>
                                    {isSendingIndividual ? <Loader2 className="mr-2 animate-spin"/> : <Send className="mr-2" />}
                                    মেসেজ পাঠান
                                </Button>
                            </form>
                        </div>
                    )}

                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}