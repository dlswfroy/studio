
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore, useCollection, useAuth } from '@/firebase';
import { collection, addDoc, serverTimestamp, deleteDoc, doc, query, orderBy, updateDoc, setDoc } from 'firebase/firestore';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';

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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { UserPlus, Save, List, Edit, Trash2, Loader2, AlertTriangle } from 'lucide-react';
import type { Staff } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { DatePicker } from '@/components/ui/datepicker';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"


// Zod schema for validation
const staffSchema = z.object({
  name: z.string().min(1, 'নাম আবশ্যক'),
  email: z.string().email('সঠিক ইমেল দিন'),
  password: z.string().min(6, 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে'),
  desig: z.string().min(1, 'পদবী আবশ্যক'),
  edu: z.string().min(1, 'শিক্ষাগত যোগ্যতা আবশ্যক'),
  sub: z.string().min(1, 'পাঠদানের বিষয় আবশ্যক'),
  dob: z.string().min(1, 'জন্ম তারিখ আবশ্যক'),
  doj: z.string().min(1, 'যোগদানের তারিখ আবশ্যক'),
  photo: z.string().optional(),
});

export default function StaffPage() {
  const { toast } = useToast();
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const staffPhotoPlaceholder = PlaceHolderImages.find(p => p.id === 'staff_photo_placeholder')?.imageUrl || '';

  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editPhotoPreview, setEditPhotoPreview] = useState<string | null>(null);


  const firestore = useFirestore();
  const auth = useAuth();

  const staffQuery = useMemo(() => (firestore ? query(collection(firestore, 'staff'), orderBy('createdAt', 'desc')) : null), [firestore]);
  const { data: staffList, loading: loadingStaff } = useCollection<Staff>(staffQuery);

  const form = useForm<z.infer<typeof staffSchema>>({
    resolver: zodResolver(staffSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      desig: '',
      edu: '',
      sub: '',
      dob: '',
      doj: '',
      photo: '',
    },
  });
  
  // Create a separate form for editing
  const editStaffSchema = staffSchema.omit({ email: true, password: true });
  const editForm = useForm<z.infer<typeof editStaffSchema>>({
    resolver: zodResolver(editStaffSchema),
  });

  useEffect(() => {
    if (editingStaff) {
      editForm.reset(editingStaff);
    }
  }, [editingStaff, editForm]);


  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        form.setValue('photo', dataUrl);
        setPhotoPreview(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleEditPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        editForm.setValue('photo', dataUrl);
        setEditPhotoPreview(dataUrl);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: z.infer<typeof staffSchema>) => {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'ত্রুটি', description: 'ডাটাবেজ সংযোগ স্থাপন করা যায়নি।' });
      return;
    }
    const authInstance = getAuth();
    
    try {
      // Step 1: Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(authInstance, data.email, data.password);
      const user = userCredential.user;

      // Step 2: Create staff document in Firestore
      const { password, ...staffData } = data; // Don't save password in Firestore
      const staffDataForDb = {
        ...staffData,
        uid: user.uid,
        photo: data.photo || staffPhotoPlaceholder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        isVerified: false,
        permissions: []
      };
      
      // We use setDoc here to use the auth UID as the document ID for easy mapping
      await setDoc(doc(firestore, "staff", user.uid), staffDataForDb);

      toast({
        title: 'সফল হয়েছে',
        description: `স্টাফ ${data.name} এর তথ্য সফলভাবে সেভ হয়েছে।`,
      });

      // VERY IMPORTANT: Inform the admin about the auth state change
      toast({
        variant: 'destructive',
        title: 'গুরুত্বপূর্ণ সতর্কতা',
        description: `আপনি বর্তমানে নতুন স্টাফ ${data.name} হিসেবে লগইন হয়ে গেছেন। অনুগ্রহ করে আবার আপনার অ্যাডমিন অ্যাকাউন্ট দিয়ে লগইন করুন।`,
        duration: 10000,
      });

      form.reset();
      setPhotoPreview(null);
    } catch (error: any) {
       let description = 'একটি অপ্রত্যাশিত ত্রুটি হয়েছে।';
       if (error.code === 'auth/email-already-in-use') {
           description = 'এই ইমেল ঠিকানাটি ইতিমধ্যে অন্য ব্যবহারকারী ব্যবহার করছেন।';
       } else if (error.message) {
           description = error.message;
       }
       toast({
        variant: 'destructive',
        title: 'স্টাফ তৈরি করা যায়নি',
        description: description,
      });
    }
  };

  const handleUpdateStaff = async (data: z.infer<typeof editStaffSchema>) => {
    if (!firestore || !editingStaff) return;

    try {
      const staffDocRef = doc(firestore, 'staff', editingStaff.uid);
      const dataToUpdate = {
        ...data,
        photo: data.photo || staffPhotoPlaceholder,
        updatedAt: serverTimestamp(),
      };
      await updateDoc(staffDocRef, dataToUpdate as any);
      toast({
        title: 'সফল হয়েছে',
        description: `স্টাফ ${data.name} এর তথ্য আপডেট হয়েছে।`,
      });
      setIsEditDialogOpen(false);
      setEditingStaff(null);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'আপডেট করা যায়নি',
        description: error.message || 'একটি অপ্রত্যাশিত ত্রুটি হয়েছে।',
      });
    }
  };
  
  const handleDeleteStaff = async (staff: Staff) => {
     if (!firestore) return;
     try {
        // This is a simplified deletion. In a real app, you'd use a Firebase Function
        // to delete the user from Firebase Auth as well.
        await deleteDoc(doc(firestore, 'staff', staff.uid));
        toast({
            title: 'সফলভাবে মুছে ফেলা হয়েছে',
            description: 'স্টাফের তথ্য ডাটাবেজ থেকে মুছে ফেলা হয়েছে। অথেন্টিকেশন থেকে সরাতে অ্যাডমিনের সাহায্য লাগবে।',
            variant: 'destructive'
        });
     } catch(error: any) {
        toast({
            variant: 'destructive',
            title: 'মুছে ফেলা যায়নি',
            description: error.message || 'একটি অপ্রত্যাশিত ত্রুটি হয়েছে।',
        });
     }
  }

  const handleEditClick = (staff: Staff) => {
    setEditingStaff(staff);
    setEditPhotoPreview(staff.photo || null);
    setIsEditDialogOpen(true);
  }

  return (
    <div className="space-y-6">
      <h2 className="font-headline text-3xl font-bold text-primary">শিক্ষক, কর্মকর্তা ও কর্মচারী</h2>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle>নতুন স্টাফ যোগ করুন</CardTitle>
                    <CardDescription>নিচের ফর্মটি পূরণ করে নতুন স্টাফের তথ্য যোগ করুন। এটি ফায়ারবেস অথেনটিকেশনে একটি নতুন ব্যবহারকারী তৈরি করবে।</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="mb-6 rounded-md border-l-4 border-destructive bg-destructive/10 p-4">
                      <div className="flex items-start">
                        <AlertTriangle className="h-5 w-5 mr-3 mt-1 text-destructive" />
                        <div>
                          <h4 className="font-bold text-destructive">গুরুত্বপূর্ণ নোটিশ</h4>
                          <p className="text-sm text-destructive/80">
                            এখানে নতুন স্টাফ যোগ করলে আপনি অ্যাডমিন অ্যাকাউন্ট থেকে লগ আউট হয়ে যাবেন এবং নতুন তৈরি করা স্টাফ হিসেবে লগইন হয়ে যাবেন। কাজ চালিয়ে যেতে আপনাকে আবার অ্যাডমিন হিসেবে লগইন করতে হবে।
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        {/* Photo section */}
                        <div className="md:col-span-1 flex flex-col items-center gap-4">
                           <div className="relative w-32 h-40 rounded-lg border-2 border-dashed bg-muted flex items-center justify-center">
                                {photoPreview ? (
                                    <Image src={photoPreview || staffPhotoPlaceholder} alt="Staff" layout="fill" objectFit="cover" className="rounded-lg" data-ai-hint="professional portrait" />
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
                            <FormField control={form.control} name="email" render={({ field }) => (
                                <FormItem><FormLabel>ইমেল (লগইনের জন্য)</FormLabel><FormControl><Input type="email" placeholder="staff@example.com" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                             <FormField control={form.control} name="password" render={({ field }) => (
                                <FormItem><FormLabel>পাসওয়ার্ড (লগইনের জন্য)</FormLabel><FormControl><Input type="password" placeholder="একটি শক্তিশালী পাসওয়ার্ড দিন" {...field} /></FormControl><FormMessage /></FormItem>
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
                            <FormField
                                control={form.control}
                                name="dob"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>জন্ম তারিখ</FormLabel>
                                    <FormControl>
                                      <DatePicker
                                        placeholder="mm/dd/yyyy"
                                        value={field.value}
                                        onChange={field.onChange}
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            <FormField
                                control={form.control}
                                name="doj"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>যোগদানের তারিখ</FormLabel>
                                    <FormControl>
                                      <DatePicker
                                        placeholder="mm/dd/yyyy"
                                        value={field.value}
                                        onChange={field.onChange}
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                        </div>
                    </div>
                </CardContent>
            </Card>

            <div className="flex justify-end">
                <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                    তথ্য সেভ করুন
                </Button>
            </div>
        </form>
      </Form>
      
       <Dialog open={isEditDialogOpen} onOpenChange={(isOpen) => {
          setIsEditDialogOpen(isOpen);
          if (!isOpen) {
              setEditPhotoPreview(null);
              setEditingStaff(null);
          }
      }}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>স্টাফের তথ্য সম্পাদনা</DialogTitle>
            <DialogDescription>
              {editingStaff?.name}-এর তথ্য পরিবর্তন করে সেভ করুন। ইমেল বা পাসওয়ার্ড পরিবর্তন করা যাবে না।
            </DialogDescription>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(handleUpdateStaff)} className="space-y-4 max-h-[70vh] overflow-y-auto p-1">
              <div className="flex flex-col items-center gap-4 py-4">
                    <div className="relative w-32 h-40 rounded-lg border-2 border-dashed bg-muted flex items-center justify-center">
                        {editPhotoPreview ? (
                            <Image src={editPhotoPreview} alt="Staff" layout="fill" objectFit="cover" className="rounded-lg" data-ai-hint="professional portrait" />
                        ) : (
                            <span className="text-xs text-muted-foreground p-2 text-center">ছবি প্রিভিউ</span>
                        )}
                    </div>
                    <Button type="button" size="sm" variant="outline" asChild>
                        <label htmlFor="edit-photo-upload" className="cursor-pointer">
                        <UserPlus className="mr-2 h-4 w-4" /> ছবি পরিবর্তন
                        </label>
                    </Button>
                    <Input id="edit-photo-upload" type="file" className="hidden" accept="image/*" onChange={handleEditPhotoChange} />
                </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField control={editForm.control} name="name" render={({ field }) => (
                      <FormItem><FormLabel>নাম</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )}/>
                  <FormField control={editForm.control} name="desig" render={({ field }) => (
                      <FormItem><FormLabel>পদবী</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )}/>
                  <FormField control={editForm.control} name="edu" render={({ field }) => (
                      <FormItem><FormLabel>শিক্ষাগত যোগ্যতা</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )}/>
                   <FormField control={editForm.control} name="sub" render={({ field }) => (
                      <FormItem><FormLabel>পাঠদানের বিষয়</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )}/>
                   <FormField control={editForm.control} name="dob" render={({ field }) => (
                        <FormItem>
                          <FormLabel>জন্ম তারিখ</FormLabel>
                          <FormControl><DatePicker value={field.value} onChange={field.onChange} /></FormControl>
                          <FormMessage />
                        </FormItem>
                  )}/>
                  <FormField control={editForm.control} name="doj" render={({ field }) => (
                        <FormItem>
                          <FormLabel>যোগদানের তারিখ</FormLabel>
                          <FormControl><DatePicker value={field.value} onChange={field.onChange} /></FormControl>
                          <FormMessage />
                        </FormItem>
                  )}/>
              </div>
              <DialogFooter className="pt-4">
                  <DialogClose asChild><Button type="button" variant="secondary">বাতিল</Button></DialogClose>
                  <Button type="submit" disabled={editForm.formState.isSubmitting}>
                    {editForm.formState.isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                    আপডেট করুন
                  </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>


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
                            <TableHead>ইমেল</TableHead>
                            <TableHead>পদবী</TableHead>
                            <TableHead>শিক্ষাগত যোগ্যতা</TableHead>
                            <TableHead>পাঠদানের বিষয়</TableHead>
                            <TableHead>জন্ম তারিখ</TableHead>
                            <TableHead>যোগদানের তারিখ</TableHead>
                            <TableHead className="text-right">অ্যাকশন</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                         {loadingStaff && (
                            <TableRow>
                                <TableCell colSpan={9} className="h-24 text-center">
                                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                                </TableCell>
                            </TableRow>
                         )}
                         {!loadingStaff && staffList?.length === 0 && (
                             <TableRow>
                                <TableCell colSpan={9} className="h-24 text-center text-muted-foreground">
                                    কোনো স্টাফের তথ্য পাওয়া যায়নি। নতুন স্টাফ যোগ করুন।
                                </TableCell>
                            </TableRow>
                         )}
                         {!loadingStaff && staffList && staffList.map((staff) => (
                                <TableRow key={staff.id}>
                                    <TableCell>
                                        <Image 
                                            src={staff.photo || staffPhotoPlaceholder} 
                                            alt={staff.name} 
                                            width={40} 
                                            height={50} 
                                            className="rounded-md object-cover" 
                                            data-ai-hint="professional portrait"
                                        />
                                    </TableCell>
                                    <TableCell className="font-medium whitespace-nowrap">{staff.name}</TableCell>
                                    <TableCell className="whitespace-nowrap">{staff.email}</TableCell>
                                    <TableCell className="whitespace-nowrap">{staff.desig}</TableCell>
                                    <TableCell className="whitespace-nowrap">{staff.edu}</TableCell>
                                    <TableCell className="whitespace-nowrap">{staff.sub}</TableCell>
                                    <TableCell className="whitespace-nowrap">{staff.dob}</TableCell>
                                    <TableCell className="whitespace-nowrap">{staff.doj}</TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => handleEditClick(staff)}>
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <AlertDialog>
                                              <AlertDialogTrigger asChild>
                                                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                                  <Trash2 className="h-4 w-4" />
                                                </Button>
                                              </AlertDialogTrigger>
                                              <AlertDialogContent>
                                                <AlertDialogHeader>
                                                  <AlertDialogTitle>আপনি কি নিশ্চিত?</AlertDialogTitle>
                                                  <AlertDialogDescription>
                                                    এই কাজটি ফিরিয়ে আনা যাবে না। এটি ডাটাবেজ থেকে স্টাফের সকল তথ্য স্থায়ীভাবে মুছে ফেলবে। এটি Auth থেকে ব্যবহারকারীকে মুছে ফেলবে না।
                                                  </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                  <AlertDialogCancel>বাতিল</AlertDialogCancel>
                                                  <AlertDialogAction onClick={() => handleDeleteStaff(staff)}>
                                                    মুছে ফেলুন
                                                  </AlertDialogAction>
                                                </AlertDialogFooter>
                                              </AlertDialogContent>
                                            </AlertDialog>
                                        </div>
                                    </TableCell>
                                </TableRow>
                           ))
                         }
                    </TableBody>
                </Table>
                </div>
            </CardContent>
        </Card>
      </div>

    </div>
  );
}
