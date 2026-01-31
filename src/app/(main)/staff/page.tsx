'use client';

import { useState } from 'react';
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
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { CalendarIcon, UserPlus, Save, List, Edit, Trash2 } from 'lucide-react';
import type { Staff } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';


// Zod schema for validation
const staffSchema = z.object({
  name: z.string().min(1, 'নাম আবশ্যক'),
  desig: z.string().min(1, 'পদবী আবশ্যক'),
  edu: z.string().min(1, 'শিক্ষাগত যোগ্যতা আবশ্যক'),
  sub: z.string().min(1, 'পাঠদানের বিষয় আবশ্যক'),
  dob: z.date({ required_error: 'জন্ম তারিখ আবশ্যক' }),
  doj: z.date({ required_error: 'যোগদানের তারিখ আবশ্যক' }),
  photo: z.any().optional(),
});

export default function StaffPage() {
  const { toast } = useToast();
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const staffPhotoPlaceholder = PlaceHolderImages.find(p => p.id === 'staff_photo_placeholder')?.imageUrl || '';

  const form = useForm<z.infer<typeof staffSchema>>({
    resolver: zodResolver(staffSchema),
    defaultValues: {},
  });

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      form.setValue('photo', file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const onSubmit = (data: z.infer<typeof staffSchema>) => {
    // Database submission logic will go here
    console.log(data);
    toast({
      title: 'সফল হয়েছে',
      description: `স্টাফ ${data.name} এর তথ্য সফলভাবে সেভ হয়েছে।`,
    });
    // In a real app, you would reset the form and refetch the staff list here
    form.reset();
    setPhotoPreview(null);
  };
  
  // This is a placeholder for where the staff list would be fetched from a database.
  const staffList: Staff[] = [];

  return (
    <div className="space-y-6">
      <h2 className="font-headline text-3xl font-bold text-primary">শিক্ষক, কর্মকর্তা ও কর্মচারী</h2>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle>নতুন স্টাফ যোগ করুন</CardTitle>
                    <CardDescription>নিচের ফর্মটি পূরণ করে নতুন স্টাফের তথ্য যোগ করুন।</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        {/* Photo section */}
                        <div className="md:col-span-1 flex flex-col items-center gap-4">
                           <div className="relative w-32 h-40 rounded-lg border-2 border-dashed bg-muted flex items-center justify-center">
                                {photoPreview ? (
                                    <Image src={photoPreview} alt="Staff" layout="fill" objectFit="cover" className="rounded-lg" />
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

                        {/* Info section */}
                        <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField control={form.control} name="name" render={({ field }) => (
                                <FormItem><FormLabel>নাম</FormLabel><FormControl><Input placeholder="সম্পূর্ণ নাম" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name="desig" render={({ field }) => (
                                <FormItem><FormLabel>পদবী</FormLabel><FormControl><Input placeholder="যেমন: সহকারী শিক্ষক" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name="edu" render={({ field }) => (
                                <FormItem><FormLabel>শিক্ষাগত যোগ্যতা</FormLabel><FormControl><Input placeholder="যেমন: এম.এস.সি (গণিত)" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                             <FormField control={form.control} name="sub" render={({ field }) => (
                                <FormItem><FormLabel>পাঠদানের বিষয়</FormLabel><FormControl><Input placeholder="যেমন: উচ্চতর গণিত" {...field} /></FormControl><FormMessage /></FormItem>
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
                                        disabled={(date) => date > new Date() || date < new Date("1950-01-01")}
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
                            <FormField control={form.control} name="doj" render={({ field }) => (
                                <FormItem className="flex flex-col pt-2">
                                  <FormLabel>যোগদানের তারিখ</FormLabel>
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
                                        disabled={(date) => date > new Date()}
                                        initialFocus
                                        captionLayout="dropdown-buttons"
                                        fromYear={2000}
                                        toYear={new Date().getFullYear() + 1}
                                       />
                                    </PopoverContent>
                                  </Popover>
                                  <FormMessage />
                                </FormItem>
                              )}/>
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
            <CardHeader>
                <CardTitle className="flex items-center"><List className="mr-2"/> সকল স্টাফের তালিকা</CardTitle>
                <CardDescription>এখানে সকল শিক্ষক, কর্মকর্তা ও কর্মচারীর তথ্য দেখুন, সম্পাদনা বা বাতিল করুন।</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>ছবি</TableHead>
                            <TableHead>নাম</TableHead>
                            <TableHead>পদবী</TableHead>
                            <TableHead>শিক্ষাগত যোগ্যতা</TableHead>
                            <TableHead>পাঠদানের বিষয়</TableHead>
                            <TableHead>জন্ম তারিখ</TableHead>
                            <TableHead>যোগদানের তারিখ</TableHead>
                            <TableHead className="text-right">অ্যাকশন</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                         {staffList.length === 0 ? (
                             <TableRow>
                                <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                                    কোনো স্টাফের তথ্য পাওয়া যায়নি। নতুন স্টাফ যোগ করুন।
                                </TableCell>
                            </TableRow>
                         ) : (
                            staffList.map((staff) => (
                                <TableRow key={staff.id}>
                                    <TableCell>
                                        <Image 
                                            src={staff.photo || staffPhotoPlaceholder} 
                                            alt={staff.name} 
                                            width={40} 
                                            height={50} 
                                            className="rounded-md object-cover" 
                                        />
                                    </TableCell>
                                    <TableCell className="font-medium whitespace-nowrap">{staff.name}</TableCell>
                                    <TableCell className="whitespace-nowrap">{staff.desig}</TableCell>
                                    <TableCell className="whitespace-nowrap">{staff.edu}</TableCell>
                                    <TableCell className="whitespace-nowrap">{staff.sub}</TableCell>
                                    <TableCell className="whitespace-nowrap">{format(new Date(staff.dob), 'P', { locale: bn })}</TableCell>
                                    <TableCell className="whitespace-nowrap">{format(new Date(staff.doj), 'P', { locale: bn })}</TableCell>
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
                         )}
                    </TableBody>
                </Table>
                </div>
            </CardContent>
        </Card>
      </div>

    </div>
  );
}
