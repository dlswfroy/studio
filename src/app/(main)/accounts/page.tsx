'use client';

import { useState, useEffect, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format } from 'date-fns';
import { bn } from 'date-fns/locale';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Search, Save, Printer, Download, Edit, Trash2 } from 'lucide-react';
import type { Collection, Staff } from '@/lib/types';

// Schema for the collection form
const collectionSchema = z.object({
  studentId: z.string().min(1, "শিক্ষার্থী আবশ্যক"),
  class: z.string().min(1, "শ্রেণি আবশ্যক"),
  roll: z.string().min(1, "রোল আবশ্যক"),
  
  monthly_fee_month: z.string().min(1, "মাস নির্বাচন করুন"),
  monthly_fee: z.coerce.number().min(0).default(0),

  exam_fee_type: z.string().min(1, "পরীক্ষার ধরন নির্বাচন করুন"),
  exam_fee: z.coerce.number().min(0).default(0),
  
  admission_fee: z.coerce.number().min(0).default(0),
  session_charge: z.coerce.number().min(0).default(0),
  others_fee: z.coerce.number().min(0).default(0),

  collectorId: z.string().min(1, "আদায়কারী নির্বাচন করুন"),
});

type CollectionFormData = z.infer<typeof collectionSchema>;

const classOptions = [
  { value: '6', label: 'ষষ্ঠ' },
  { value: '7', label: 'সপ্তম' },
  { value: '8', label: 'অষ্টম' },
  { value: '9', label: 'নবম' },
  { value: '10', label: 'দশম' },
];

export default function AccountsPage() {
  const { toast } = useToast();
  const [searchClass, setSearchClass] = useState('');
  const [searchRoll, setSearchRoll] = useState('');
  const [studentName, setStudentName] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // This would be fetched from the database
  const staffList: Staff[] = []; 
  const collectionHistory: Collection[] = [];

  const form = useForm<CollectionFormData>({
    resolver: zodResolver(collectionSchema),
    defaultValues: {
      monthly_fee: 0,
      exam_fee: 0,
      admission_fee: 0,
      session_charge: 0,
      others_fee: 0,
    },
  });

  const feeValues = form.watch([
    'monthly_fee',
    'exam_fee',
    'admission_fee',
    'session_charge',
    'others_fee',
  ]);

  const totalFee = useMemo(() => {
    return feeValues.reduce((acc, current) => acc + (current || 0), 0);
  }, [feeValues]);

  const handleSearchStudent = () => {
    if (!searchClass || !searchRoll) {
      toast({
        variant: 'destructive',
        title: 'ত্রুটি',
        description: 'অনুগ্রহ করে শ্রেণি ও রোল নম্বর দিন।',
      });
      return;
    }
    setIsSearching(true);
    // Simulate API call to fetch student
    setTimeout(() => {
        // In a real app, you would fetch student data from your database based on searchClass and searchRoll
        // For example: const student = await fetchStudent(searchClass, searchRoll);
        const student = { id: '24060001', name: 'মোঃ আব্দুল্লাহ' }; // Placeholder data
        if (student) {
            setStudentName(student.name);
            form.setValue('studentId', student.id);
            form.setValue('class', searchClass);
            form.setValue('roll', searchRoll);
            toast({
                title: 'শিক্ষার্থী পাওয়া গেছে',
                description: `নাম: ${student.name}`,
            });
        } else {
            setStudentName('');
            form.reset();
            toast({
                variant: 'destructive',
                title: 'শিক্ষার্থী পাওয়া যায়নি',
                description: 'দয়া করে সঠিক শ্রেণি ও রোল নম্বর দিয়ে আবার চেষ্টা করুন।',
            });
        }
        setIsSearching(false);
    }, 1000);
  };

  const onSubmit = (data: CollectionFormData) => {
    const collectionData = {
        ...data,
        txId: Date.now(),
        date: new Date().toISOString(),
        total: totalFee,
        details: {
            monthly: data.monthly_fee,
            exam: data.exam_fee,
            admission: data.admission_fee,
            session: data.session_charge,
            others: data.others_fee,
        }
    }
    // In a real app, you would save this to your database
    console.log(collectionData);
    toast({
      title: 'আদায় সফল হয়েছে',
      description: `${studentName}-এর ফি বাবদ মোট ৳${totalFee} আদায় করা হয়েছে।`,
    });
    form.reset();
    setStudentName('');
    setSearchClass('');
    setSearchRoll('');
  };

  return (
    <div className="space-y-6">
      <h2 className="font-headline text-3xl font-bold text-primary">ফিস ও অ্যাকাউন্টস ম্যানেজমেন্ট</h2>

      {/* Fee Collection Card */}
      <Card>
        <CardHeader>
          <CardTitle>নতুন ফি আদায়</CardTitle>
          <CardDescription>শিক্ষার্থীর ফি আদায় করতে নিচের ফর্মটি পূরণ করুন।</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6 space-y-4 rounded-lg border bg-muted/30 p-4">
            <h3 className="font-semibold text-primary">শিক্ষার্থী অনুসন্ধান</h3>
             <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                 <Select onValueChange={setSearchClass} value={searchClass}>
                    <SelectTrigger><SelectValue placeholder="শ্রেণি নির্বাচন করুন" /></SelectTrigger>
                    <SelectContent>
                      {classOptions.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Input 
                    placeholder="রোল নম্বর দিন" 
                    value={searchRoll}
                    onChange={(e) => setSearchRoll(e.target.value)}
                  />
                  <Button onClick={handleSearchStudent} disabled={isSearching} className="sm:col-span-1">
                    <Search className="mr-2 h-4 w-4" /> {isSearching ? 'অনুসন্ধান চলছে...' : 'অনুসন্ধান করুন'}
                  </Button>
                  {studentName && (
                    <div className="flex items-center justify-center rounded-md bg-primary/10 p-2 sm:col-span-1">
                        <span className="font-semibold text-primary">নাম: {studentName}</span>
                    </div>
                  )}
            </div>
          </div>

          {studentName && (
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
               <div className="grid grid-cols-1 gap-x-6 gap-y-8 md:grid-cols-3">
                 {/* Date (Auto) */}
                 <div className="space-y-2">
                    <Label>আদায়ের তারিখ</Label>
                    <Input value={format(new Date(), 'PPP', { locale: bn })} readOnly disabled />
                 </div>

                 {/* Monthly Fee */}
                 <Controller
                    control={form.control}
                    name="monthly_fee_month"
                    render={({ field }) => (
                         <div className="space-y-2">
                            <Label>মাসিক বেতন</Label>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <SelectTrigger><SelectValue placeholder="মাস নির্বাচন করুন" /></SelectTrigger>
                                <SelectContent>
                                    {['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'].map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                                </SelectContent>
                            </Select>
                         </div>
                    )}
                 />
                 <Controller
                    control={form.control}
                    name="monthly_fee"
                    render={({ field }) => (
                         <div className="space-y-2">
                            <Label>মাসিক বেতনের পরিমাণ</Label>
                            <Input type="number" placeholder="পরিমাণ" {...field} />
                         </div>
                    )}
                 />

                 {/* Exam Fee */}
                 <Controller
                    control={form.control}
                    name="exam_fee_type"
                    render={({ field }) => (
                         <div className="space-y-2">
                            <Label>পরীক্ষার ফি</Label>
                             <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <SelectTrigger><SelectValue placeholder="পরীক্ষার ধরন" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="অর্ধ-বার্ষিক">অর্ধ-বার্ষিক পরীক্ষা</SelectItem>
                                    <SelectItem value="বার্ষিক">বার্ষিক পরীক্ষা</SelectItem>
                                    <SelectItem value="প্রাক-নির্বাচনী">প্রাক-নির্বাচনী পরীক্ষা</SelectItem>
                                    <SelectItem value="নির্বাচনী">নির্বাচনী পরীক্ষা</SelectItem>
                                </SelectContent>
                            </Select>
                         </div>
                    )}
                 />
                  <Controller
                    control={form.control}
                    name="exam_fee"
                    render={({ field }) => (
                         <div className="space-y-2">
                             <Label>পরীক্ষার ফি-এর পরিমাণ</Label>
                            <Input type="number" placeholder="পরিমাণ" {...field} />
                         </div>
                    )}
                 />
                 <div></div>

                 {/* Other fees */}
                 <Controller
                    control={form.control}
                    name="admission_fee"
                    render={({ field }) => (
                         <div className="space-y-2">
                            <Label>ভর্তি ফি</Label>
                            <Input type="number" placeholder="পরিমাণ" {...field} />
                         </div>
                    )}
                 />
                 <Controller
                    control={form.control}
                    name="session_charge"
                    render={({ field }) => (
                         <div className="space-y-2">
                            <Label>সেশন চার্জ</Label>
                            <Input type="number" placeholder="পরিমাণ" {...field} />
                         </div>
                    )}
                 />
                 <Controller
                    control={form.control}
                    name="others_fee"
                    render={({ field }) => (
                         <div className="space-y-2">
                            <Label>অন্যান্য ফি</Label>
                            <Input type="number" placeholder="পরিমাণ" {...field} />
                         </div>
                    )}
                 />
               </div>

                <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
                    {/* Total */}
                    <div className="space-y-2">
                        <Label className="text-lg">সর্বমোট আদায়</Label>
                        <div className="text-2xl font-bold text-primary p-2 border rounded-md bg-muted">৳ {new Intl.NumberFormat('bn-BD').format(totalFee)}</div>
                    </div>

                    {/* Collector */}
                     <Controller
                        control={form.control}
                        name="collectorId"
                        render={({ field }) => (
                             <div className="space-y-2">
                                <Label className="text-lg">আদায়কারী</Label>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <SelectTrigger><SelectValue placeholder="আদায়কারীর নাম" /></SelectTrigger>
                                    <SelectContent>
                                        {staffList.length > 0 ? staffList.map(staff => (
                                            <SelectItem key={staff.id} value={staff.id}>{staff.name}</SelectItem>
                                        )) : <SelectItem value="no-staff" disabled>স্টাফ লোড হচ্ছে...</SelectItem>}
                                    </SelectContent>
                                </Select>
                             </div>
                        )}
                     />
                </div>

                <CardFooter className="justify-end px-0 pt-6">
                    <Button type="submit"><Save className="mr-2 h-4 w-4" /> আদায় সেভ করুন</Button>
                </CardFooter>
            </form>
          )}
        </CardContent>
      </Card>
      
      {/* Collection History Card */}
      <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>আদায়কৃত ফি-এর তালিকা</CardTitle>
                <CardDescription>এখানে সকল আদায়কৃত ফি-এর তথ্য দেখুন।</CardDescription>
            </div>
            <Select>
                <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="শ্রেণি ফিল্টার" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">সকল শ্রেণি</SelectItem>
                    {classOptions.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                </SelectContent>
            </Select>
          </CardHeader>
          <CardContent>
              <div className="overflow-x-auto">
                  <Table>
                      <TableHeader>
                          <TableRow>
                              <TableHead>রোল</TableHead>
                              <TableHead>তারিখ</TableHead>
                              <TableHead>মাসিক বেতন (মাস)</TableHead>
                              <TableHead>পরীক্ষার ফি (ধরন)</TableHead>
                              <TableHead>ভর্তি ফি</TableHead>
                              <TableHead>সেশন চার্জ</TableHead>
                              <TableHead>অন্যান্য</TableHead>
                              <TableHead className="font-bold">মোট</TableHead>
                              <TableHead>আদায়কারী</TableHead>
                              <TableHead className="text-right">অ্যাকশন</TableHead>
                          </TableRow>
                      </TableHeader>
                      <TableBody>
                        {collectionHistory.length === 0 ? (
                             <TableRow>
                                <TableCell colSpan={10} className="h-24 text-center text-muted-foreground">
                                    কোনো আদায়ের তথ্য পাওয়া যায়নি।
                                </TableCell>
                            </TableRow>
                        ) : (
                            collectionHistory.map((item) => (
                                <TableRow key={item.txId}>
                                    <TableCell>{/* Logic to get roll from item.stdId */}</TableCell>
                                    <TableCell>{format(new Date(item.date), 'P', { locale: bn })}</TableCell>
                                    <TableCell>৳{item.details.monthly} ({/* month logic */})</TableCell>
                                    <TableCell>৳{item.details.exam} ({/* exam type logic */})</TableCell>
                                    <TableCell>৳{item.details.admission}</TableCell>
                                    <TableCell>৳{item.details.session}</TableCell>
                                    <TableCell>৳{item.details.others}</TableCell>
                                    <TableCell className="font-bold">৳{item.total}</TableCell>
                                    <TableCell>{/* Logic to get collector name from item.collector */}</TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="outline" size="sm"><Printer className="mr-1 h-3 w-3" />রসিদ</Button>
                                            <Button variant="outline" size="sm"><Download className="mr-1 h-3 w-3" />PDF</Button>
                                            <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                                            <Button variant="ghost" size="icon" className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                      </TableBody>
                  </Table>
              </div>
          </CardContent>
      </Card>
    </div>
  );
}
