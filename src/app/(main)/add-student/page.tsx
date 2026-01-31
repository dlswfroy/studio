'use client';

import { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format } from 'date-fns';
import { bn } from 'date-fns/locale';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { CalendarIcon, UserPlus, FileUp, Download, Save, List, Edit, Trash2 } from 'lucide-react';
import type { Student } from '@/lib/types';


// Zod schema for validation
const addressSchema = z.object({
  vill: z.string().min(1, 'গ্রাম আবশ্যক'),
  uni: z.string().min(1, 'ইউনিয়ন/পৌরসভা আবশ্যক'),
  post: z.string().min(1, 'ডাকঘর আবশ্যক'),
  upz: z.string().min(1, 'উপজেলা আবশ্যক'),
  dist: z.string().min(1, 'জেলা আবশ্যক'),
});

const studentSchema = z.object({
  roll: z.string().min(1, 'রোল নম্বর আবশ্যক'),
  class: z.string().min(1, ' শ্রেণি নির্বাচন আবশ্যক'),
  name_bn: z.string().min(1, 'বাংলা নাম আবশ্যক'),
  name_en: z.string().min(1, 'ইংরেজি নাম আবশ্যক'),
  f_name_bn: z.string().min(1, 'পিতার বাংলা নাম আবশ্যক'),
  f_name_en: z.string().min(1, 'পিতার ইংরেজি নাম আবশ্যক'),
  m_name_bn: z.string().min(1, 'মাতার বাংলা নাম আবশ্যক'),
  m_name_en: z.string().min(1, 'মাতার ইংরেজি নাম আবশ্যক'),
  dob: z.date({ required_error: 'জন্ম তারিখ আবশ্যক' }),
  brn: z.string().optional(),
  mobile: z.string().min(11, '১১ সংখ্যার মোবাইল নম্বর দিন'),
  f_nid: z.string().optional(),
  m_nid: z.string().optional(),
  gender: z.enum(['পুরুষ', 'মহিলা'], { required_error: 'লিঙ্গ নির্বাচন করুন' }),
  religion: z.enum(['ইসলাম', 'হিন্দু', 'খ্রিষ্টান'], { required_error: 'ধর্ম নির্বাচন করুন' }),
  group: z.enum(['প্রযোজ্য নয়', 'বিজ্ঞান', 'মানবিক'], { required_error: 'গ্রুপ নির্বাচন করুন' }),
  cur_addr: addressSchema,
  per_addr: addressSchema,
  photo: z.any().optional(),
});


export default function AddStudentPage() {
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isSameAddress, setIsSameAddress] = useState(false);

  const form = useForm<z.infer<typeof studentSchema>>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      group: 'প্রযোজ্য নয়',
      cur_addr: { vill: '', uni: '', post: '', upz: '', dist: '' },
      per_addr: { vill: '', uni: '', post: '', upz: '', dist: '' },
    },
  });

  const watchFields = form.watch(['class', 'roll', 'cur_addr']);

  const studentId = useMemo(() => {
    const year = new Date().getFullYear().toString().slice(-2);
    const studentClass = watchFields[0]?.padStart(2, '0') || '00';
    const roll = watchFields[1]?.padStart(4, '0') || '0000';
    if(studentClass === '00' && roll === '0000') return 'আইডি এখানে প্রদর্শিত হবে';
    return `${year}${studentClass}${roll}`;
  }, [watchFields]);
  
  useEffect(() => {
    if (isSameAddress) {
      form.setValue('per_addr', watchFields[2]);
    }
  }, [isSameAddress, watchFields[2], form]);
  
  // Auto-save simulation
  useEffect(() => {
    const subscription = form.watch((value, { name, type }) => {
      if (type === 'change') {
        setIsSaved(false);
        setIsSaving(true);
        const timer = setTimeout(() => {
          setIsSaving(false);
          setIsSaved(true);
        }, 1500);
        return () => clearTimeout(timer);
      }
    });
    return () => subscription.unsubscribe();
  }, [form]);


  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      form.setValue('photo', file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const onSubmit = (data: z.infer<typeof studentSchema>) => {
    // Database submission logic will go here
    console.log(data);
    toast({
      title: 'সফল হয়েছে',
      description: `শিক্ষার্থী ${data.name_bn} এর তথ্য সফলভাবে সেভ হয়েছে।`,
    });
    // In a real app, you would fetch the students list again here
  };
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-headline text-3xl font-bold text-primary">নতুন শিক্ষার্থী যোগ</h2>
         <div className="flex items-center gap-2 text-sm font-medium">
            {isSaving && <span className="text-yellow-600 animate-pulse">তথ্য সেভ হচ্ছে...</span>}
            {isSaved && !isSaving && <span className="text-green-600">✓ তথ্য সেভ হয়েছে</span>}
        </div>
      </div>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle>দ্রুত শিক্ষার্থী নিবন্ধন</CardTitle>
                    <CardDescription>নিচের ফর্মটি পূরণ করে নতুন শিক্ষার্থী যোগ করুন।</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* ID and Photo section */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                        <div className="md:col-span-1 flex flex-col items-center gap-4">
                           <div className="relative w-32 h-32 rounded-lg border-2 border-dashed bg-muted flex items-center justify-center">
                                {photoPreview ? (
                                    <Image src={photoPreview} alt="Student" layout="fill" objectFit="cover" className="rounded-lg" />
                                ) : (
                                    <span className="text-xs text-muted-foreground p-2 text-center">ছবি প্রিভিউ</span>
                                )}
                           </div>
                           <Button type="button" size="sm" variant="outline" asChild>
                             <label htmlFor="photo-upload" className="cursor-pointer">
                               <UserPlus className="mr-2 h-4 w-4" /> ছবি আপলোড
                             </label>
                           </Button>
                           <Input id="photo-upload" type="file" className="hidden" accept="image/*" onChange={handlePhotoChange} />
                        </div>
                        <div className="md:col-span-2 space-y-4">
                           <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 text-center">
                                <p className="text-sm font-medium text-primary">স্বয়ংক্রিয় ছাত্র আইডি</p>
                                <p className="text-2xl font-bold font-mono tracking-widest text-primary">{studentId}</p>
                           </div>
                        </div>
                    </div>

                    {/* Personal Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <FormField control={form.control} name="roll" render={({ field }) => (
                            <FormItem><FormLabel>রোল নং</FormLabel><FormControl><Input placeholder="রোল" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="class" render={({ field }) => (
                            <FormItem>
                                <FormLabel>শ্রেণি</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger><SelectValue placeholder="শ্রেণি নির্বাচন করুন" /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        <SelectItem value="6">৬ষ্ঠ</SelectItem>
                                        <SelectItem value="7">৭ম</SelectItem>
                                        <SelectItem value="8">৮ম</SelectItem>
                                        <SelectItem value="9">৯ম</SelectItem>
                                        <SelectItem value="10">১০ম</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}/>
                         <FormField control={form.control} name="name_bn" render={({ field }) => (
                            <FormItem><FormLabel>শিক্ষার্থীর নাম (বাংলায়)</FormLabel><FormControl><Input placeholder="বাংলায় নাম" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="name_en" render={({ field }) => (
                            <FormItem><FormLabel>শিক্ষার্থীর নাম (ইংরেজিতে)</FormLabel><FormControl><Input placeholder="באנגלית নাম" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="f_name_bn" render={({ field }) => (
                            <FormItem><FormLabel>পিতার নাম (বাংলায়)</FormLabel><FormControl><Input placeholder="বাংলায় নাম" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                         <FormField control={form.control} name="f_name_en" render={({ field }) => (
                            <FormItem><FormLabel>পিতার নাম (ইংরেজিতে)</FormLabel><FormControl><Input placeholder="באנגלית নাম" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                         <FormField control={form.control} name="m_name_bn" render={({ field }) => (
                            <FormItem><FormLabel>মাতার নাম (বাংলায়)</FormLabel><FormControl><Input placeholder="বাংলায় নাম" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                         <FormField control={form.control} name="m_name_en" render={({ field }) => (
                            <FormItem><FormLabel>মাতার নাম (ইংরেজিতে)</FormLabel><FormControl><Input placeholder="באנגלית নাম" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="dob" render={({ field }) => (
                            <FormItem className="flex flex-col pt-2">
                              <FormLabel>জন্ম তারিখ</FormLabel>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <FormControl>
                                    <Button variant={"outline"} className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                      {field.value ? format(field.value, "PPP", { locale: bn }) : <span>তারিখ বাছাই করুন</span>}
                                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                    </Button>
                                  </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                  <Calendar
                                    mode="single"
                                    locale={bn}
                                    selected={field.value}
                                    onSelect={field.onChange}
                                    disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                                    initialFocus
                                    captionLayout="dropdown-buttons"
                                    fromYear={1950}
                                    toYear={new Date().getFullYear()}
                                   />
                                </PopoverContent>
                              </Popover>
                              <FormMessage />
                            </FormItem>
                          )}/>
                         <FormField control={form.control} name="brn" render={({ field }) => (
                            <FormItem><FormLabel>জন্ম নিবন্ধন নম্বর</FormLabel><FormControl><Input placeholder="জন্ম নিবন্ধন নম্বর" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="mobile" render={({ field }) => (
                            <FormItem><FormLabel>মোবাইল নম্বর</FormLabel><FormControl><Input placeholder="অভিভাবকের মোবাইল নম্বর" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="f_nid" render={({ field }) => (
                            <FormItem><FormLabel>পিতার NID</FormLabel><FormControl><Input placeholder="পিতার জাতীয় পরিচয়পত্র নম্বর" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="m_nid" render={({ field }) => (
                            <FormItem><FormLabel>মাতার NID</FormLabel><FormControl><Input placeholder="মাতার জাতীয় পরিচয়পত্র নম্বর" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="gender" render={({ field }) => (
                          <FormItem className="space-y-3"><FormLabel>লিঙ্গ</FormLabel><FormControl><RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex items-center space-x-4">
                            <FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="পুরুষ" /></FormControl><FormLabel className="font-normal">পুরুষ</FormLabel></FormItem>
                            <FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="মহিলা" /></FormControl><FormLabel className="font-normal">মহিলা</FormLabel></FormItem>
                          </RadioGroup></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="religion" render={({ field }) => (
                            <FormItem><FormLabel>ধর্ম</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="ধর্ম নির্বাচন করুন" /></SelectTrigger></FormControl><SelectContent>
                                <SelectItem value="ইসলাম">ইসলাম</SelectItem>
                                <SelectItem value="হিন্দু">হিন্দু</SelectItem>
                                <SelectItem value="খ্রিষ্টান">খ্রিষ্টান</SelectItem>
                            </SelectContent></Select><FormMessage /></FormItem>
                        )}/>
                         <FormField control={form.control} name="group" render={({ field }) => (
                            <FormItem><FormLabel>গ্রুপ</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="গ্রুপ নির্বাচন করুন" /></SelectTrigger></FormControl><SelectContent>
                                <SelectItem value="প্রযোজ্য নয়">প্রযোজ্য নয়</SelectItem>
                                <SelectItem value="বিজ্ঞান">বিজ্ঞান</SelectItem>
                                <SelectItem value="মানবিক">মানবিক</SelectItem>
                            </SelectContent></Select><FormMessage /></FormItem>
                        )}/>
                    </div>
                    
                    {/* Address Section */}
                    <div>
                        <h3 className="text-lg font-medium text-primary mb-4 border-b pb-2">ঠিকানা</h3>
                        <div className="space-y-4">
                            <div>
                                <h4 className="font-semibold mb-2">বর্তমান ঠিকানা</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 border p-4 rounded-md">
                                     <FormField control={form.control} name="cur_addr.vill" render={({ field }) => (
                                        <FormItem><FormLabel>গ্রাম/ওয়ার্ড</FormLabel><FormControl><Input placeholder="গ্রাম/ওয়ার্ড" {...field} /></FormControl><FormMessage /></FormItem>
                                    )}/>
                                    <FormField control={form.control} name="cur_addr.uni" render={({ field }) => (
                                        <FormItem><FormLabel>ইউনিয়ন/পৌরসভা</FormLabel><FormControl><Input placeholder="ইউনিয়ন/পৌরসভা" {...field} /></FormControl><FormMessage /></FormItem>
                                    )}/>
                                    <FormField control={form.control} name="cur_addr.post" render={({ field }) => (
                                        <FormItem><FormLabel>ডাকঘর</FormLabel><FormControl><Input placeholder="ডাকঘর" {...field} /></FormControl><FormMessage /></FormItem>
                                    )}/>
                                    <FormField control={form.control} name="cur_addr.upz" render={({ field }) => (
                                        <FormItem><FormLabel>উপজেলা</FormLabel><FormControl><Input placeholder="উপজেলা" {...field} /></FormControl><FormMessage /></FormItem>
                                    )}/>
                                    <FormField control={form.control} name="cur_addr.dist" render={({ field }) => (
                                        <FormItem><FormLabel>জেলা</FormLabel><FormControl><Input placeholder="জেলা" {...field} /></FormControl><FormMessage /></FormItem>
                                    )}/>
                                </div>
                            </div>

                            <div className="flex items-center space-x-2">
                                <Checkbox id="same-address" onCheckedChange={(checked) => setIsSameAddress(checked as boolean)} />
                                <label htmlFor="same-address" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                  বর্তমান ও স্থায়ী ঠিকানা একই
                                </label>
                            </div>
                            
                            <div>
                                <h4 className="font-semibold mb-2">স্থায়ী ঠিকানা</h4>
                                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 border p-4 rounded-md">
                                     <FormField control={form.control} name="per_addr.vill" render={({ field }) => (
                                        <FormItem><FormLabel>গ্রাম/ওয়ার্ড</FormLabel><FormControl><Input placeholder="গ্রাম/ওয়ার্ড" {...field} disabled={isSameAddress} /></FormControl><FormMessage /></FormItem>
                                    )}/>
                                    <FormField control={form.control} name="per_addr.uni" render={({ field }) => (
                                        <FormItem><FormLabel>ইউনিয়ন/পৌরসভা</FormLabel><FormControl><Input placeholder="ইউনিয়ন/পৌরসভা" {...field} disabled={isSameAddress}/></FormControl><FormMessage /></FormItem>
                                    )}/>
                                    <FormField control={form.control} name="per_addr.post" render={({ field }) => (
                                        <FormItem><FormLabel>ডাকঘর</FormLabel><FormControl><Input placeholder="ডাকঘর" {...field} disabled={isSameAddress}/></FormControl><FormMessage /></FormItem>
                                    )}/>
                                    <FormField control={form.control} name="per_addr.upz" render={({ field }) => (
                                        <FormItem><FormLabel>উপজেলা</FormLabel><FormControl><Input placeholder="উপজেলা" {...field} disabled={isSameAddress} /></FormControl><FormMessage /></FormItem>
                                    )}/>
                                    <FormField control={form.control} name="per_addr.dist" render={({ field }) => (
                                        <FormItem><FormLabel>জেলা</FormLabel><FormControl><Input placeholder="জেলা" {...field} disabled={isSameAddress} /></FormControl><FormMessage /></FormItem>
                                    )}/>
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <div className="flex justify-end">
                <Button type="submit"><Save className="mr-2 h-4 w-4" /> তথ্য সেভ করুন</Button>
            </div>
        </form>
      </Form>

      <div className="mt-12">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center"><List className="mr-2"/> সকল শিক্ষার্থীর তালিকা</CardTitle>
                  <CardDescription>এখানে সকল শিক্ষার্থীর তথ্য দেখুন, সম্পাদনা বা বাতিল করুন।</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                    <Select>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="শ্রেণি ফিল্টার" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">সকল শ্রেণি</SelectItem>
                            <SelectItem value="6">৬ষ্ঠ</SelectItem>
                            <SelectItem value="7">৭ম</SelectItem>
                            <SelectItem value="8">৮ম</SelectItem>
                            <SelectItem value="9">৯ম</SelectItem>
                            <SelectItem value="10">১০ম</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button variant="outline"><Download className="mr-2 h-4 w-4"/> PDF ডাউনলোড</Button>
                    <Button variant="outline"><FileUp className="mr-2 h-4 w-4"/> Excel আপলোড</Button>
                </div>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="whitespace-nowrap">ছবি</TableHead>
                            <TableHead className="whitespace-nowrap">ছাত্র আইডি</TableHead>
                            <TableHead className="whitespace-nowrap">রোল</TableHead>
                            <TableHead className="whitespace-nowrap">শ্রেণি</TableHead>
                            <TableHead className="whitespace-nowrap">নাম (বাংলা)</TableHead>
                            <TableHead className="whitespace-nowrap">নাম (ইংরেজি)</TableHead>
                            <TableHead className="whitespace-nowrap">পিতার নাম (বাংলা)</TableHead>
                            <TableHead className="whitespace-nowrap">পিতার নাম (ইংরেজি)</TableHead>
                            <TableHead className="whitespace-nowrap">মাতার নাম (বাংলা)</TableHead>
                            <TableHead className="whitespace-nowrap">মাতার নাম (ইংরেজি)</TableHead>
                            <TableHead className="whitespace-nowrap">জন্ম তারিখ</TableHead>
                            <TableHead className="whitespace-nowrap">জন্ম নিবন্ধন</TableHead>
                            <TableHead className="whitespace-nowrap">মোবাইল</TableHead>
                            <TableHead className="whitespace-nowrap">পিতার NID</TableHead>
                            <TableHead className="whitespace-nowrap">মাতার NID</TableHead>
                            <TableHead className="whitespace-nowrap">লিঙ্গ</TableHead>
                            <TableHead className="whitespace-nowrap">ধর্ম</TableHead>
                            <TableHead className="whitespace-nowrap">গ্রুপ</TableHead>
                            <TableHead className="whitespace-nowrap">বর্তমান: গ্রাম/ওয়ার্ড</TableHead>
                            <TableHead className="whitespace-nowrap">বর্তমান: ইউনিয়ন/পৌরসভা</TableHead>
                            <TableHead className="whitespace-nowrap">বর্তমান: ডাকঘর</TableHead>
                            <TableHead className="whitespace-nowrap">বর্তমান: উপজেলা</TableHead>
                            <TableHead className="whitespace-nowrap">বর্তমান: জেলা</TableHead>
                            <TableHead className="whitespace-nowrap">স্থায়ী: গ্রাম/ওয়ার্ড</TableHead>
                            <TableHead className="whitespace-nowrap">স্থায়ী: ইউনিয়ন/পৌরসভা</TableHead>
                            <TableHead className="whitespace-nowrap">স্থায়ী: ডাকঘর</TableHead>
                            <TableHead className="whitespace-nowrap">স্থায়ী: উপজেলা</TableHead>
                            <TableHead className="whitespace-nowrap">স্থায়ী: জেলা</TableHead>
                            <TableHead className="text-right whitespace-nowrap">অ্যাকশন</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        <TableRow>
                            <TableCell colSpan={29} className="h-24 text-center text-muted-foreground">
                                কোনো শিক্ষার্থীর তথ্য পাওয়া যায়নি। নতুন শিক্ষার্থী যোগ করুন।
                            </TableCell>
                        </TableRow>
                        {/* 
                          When database is connected, student data will be mapped here like this:
                          students.map((student: Student) => (
                            <TableRow key={student.id}>
                                <TableCell>
                                <Image src={student.photo || '/default-avatar.png'} alt={student.name_bn} width={40} height={40} className="rounded-md object-cover" />
                                </TableCell>
                                <TableCell className="whitespace-nowrap">{student.id}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.roll}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.class}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.name_bn}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.name_en}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.f_name_bn}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.f_name_en}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.m_name_bn}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.m_name_en}</TableCell>
                                <TableCell className="whitespace-nowrap">{format(new Date(student.dob), 'P', { locale: bn })}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.brn}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.mobile}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.f_nid}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.m_nid}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.gender}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.religion}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.group}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.cur_addr.vill}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.cur_addr.uni}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.cur_addr.post}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.cur_addr.upz}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.cur_addr.dist}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.per_addr.vill}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.per_addr.uni}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.per_addr.post}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.per_addr.upz}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.per_addr.dist}</TableCell>
                                <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                    <Button variant="ghost" size="icon">
                                        <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="text-destructive">
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                                </TableCell>
                            </TableRow>
                          ))
                        */}
                    </TableBody>
                </Table>
                </div>
            </CardContent>
        </Card>
      </div>

    </div>
  );
}
