
'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore, useCollection, useMemoFirebase, errorEmitter, FirestorePermissionError } from '@/firebase';
import { collection, serverTimestamp, deleteDoc, doc, query, orderBy, updateDoc, addDoc, where, getDocs, writeBatch, setDoc } from 'firebase/firestore';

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
import { useUserSession } from '@/context/user-session-context';
import { getAuth, createUserWithEmailAndPassword, deleteUser } from 'firebase/auth';
import { Textarea } from '@/components/ui/textarea';


// Zod schema for validation
const staffSchema = z.object({
  name: z.string().min(1, 'নাম আবশ্যক'),
  f_name_bn: z.string().optional(),
  m_name_bn: z.string().optional(),
  mobile: z.string().optional(),
  address: z.string().optional(),
  userId: z.string().min(3, 'ইউজার আইডি কমপক্ষে ৩ অক্ষরের হতে হবে'),
  password: z.string().min(6, 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে'),
  desig: z.string().min(1, 'পদবী আবশ্যক'),
  edu: z.string().min(1, 'শিক্ষাগত যোগ্যতা আবশ্যক'),
  sub: z.string().min(1, 'পাঠদানের বিষয় আবশ্যক'),
  dob: z.string().min(1, 'জন্ম তারিখ আবশ্যক'),
  doj: z.string().min(1, 'যোগদানের তারিখ আবশ্যক'),
  photo: z.string().optional(),
  isVerified: z.boolean().default(true),
});

export default function StaffPage() {
  const { toast } = useToast();
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const staffPhotoPlaceholder = PlaceHolderImages.find(p => p.id === 'staff_photo_placeholder')?.imageUrl || '';

  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editPhotoPreview, setEditPhotoPreview] = useState<string | null>(null);
  const { session, isLoading: isSessionLoading } = useUserSession();


  const firestore = useFirestore();

  const staffQuery = useMemoFirebase(() => (firestore && session ? query(collection(firestore, 'staff'), orderBy('createdAt', 'desc')) : null), [firestore, session]);
  const { data: staffList, loading: loadingStaff } = useCollection<Staff>(staffQuery);

  const form = useForm<z.infer<typeof staffSchema>>({
    resolver: zodResolver(staffSchema),
    defaultValues: {
      name: '',
      f_name_bn: '',
      m_name_bn: '',
      mobile: '',
      address: '',
      userId: '',
      password: '',
      desig: '',
      edu: '',
      sub: '',
      dob: '',
      doj: '',
      photo: '',
      isVerified: true,
    },
  });
  
  // Create a separate form for editing
  const editStaffSchema = staffSchema.extend({
      password: z.string().min(6, 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে').or(z.literal('')) // Allow empty string for password to mean "don't change"
  });
  const editForm = useForm<z.infer<typeof editStaffSchema>>({
    resolver: zodResolver(editStaffSchema),
  });

  useEffect(() => {
    if (editingStaff) {
      editForm.reset({
        ...editingStaff, 
        f_name_bn: editingStaff.f_name_bn || '',
        m_name_bn: editingStaff.m_name_bn || '',
        mobile: editingStaff.mobile || '',
        address: editingStaff.address || '',
        password: '', 
        isVerified: editingStaff.isVerified ?? true
      });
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
    
    try {
      // Check if userId already exists
      const q = query(collection(firestore, 'staff'), where('userId', '==', data.userId));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        toast({ variant: 'destructive', title: 'ইউজার আইডি ব্যবহৃত', description: 'এই ইউজার আইডিটি ইতিমধ্যে অন্য ব্যবহারকারী ব্যবহার করছেন।' });
        return;
      }
      
      const docRef = doc(collection(firestore, 'staff'));
      const staffDataForDb = {
        ...data,
        id: docRef.id,
        photo: data.photo || staffPhotoPlaceholder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        permissions: [] // Start with no permissions
      };
      
      setDoc(docRef, staffDataForDb)
        .then(() => {
            toast({
                title: 'সফল হয়েছে',
                description: `স্টাফ ${data.name} এর জন্য একটি নতুন লগইন অ্যাকাউন্ট তৈরি হয়েছে।`,
            });
            form.reset();
            setPhotoPreview(null);
        })
        .catch((serverError) => {
            const permissionError = new FirestorePermissionError({
                path: docRef.path,
                operation: 'create',
                requestResourceData: staffDataForDb,
            });
            errorEmitter.emit('permission-error', permissionError);
        });

    } catch (error: any) { // This will catch errors from getDocs
       toast({
        variant: 'destructive',
        title: 'স্টাফ তৈরি করা যায়নি',
        description: error.message || 'একটি অপ্রত্যাশিত ত্রুটি হয়েছে।',
      });
    }
  };

  const handleUpdateStaff = async (data: z.infer<typeof editStaffSchema>) => {
    if (!firestore || !editingStaff) return;

    try {
      // Check for userId uniqueness if it was changed
      if (data.userId && data.userId !== editingStaff.userId) {
        const q = query(collection(firestore, "staff"), where("userId", "==", data.userId));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          toast({
            variant: "destructive",
            title: "ইউজার আইডি ব্যবহৃত",
            description: "এই ইউজার আইডিটি ইতিমধ্যে অন্য ব্যবহারকারী ব্যবহার করছেন।",
          });
          return;
        }
      }

      const staffDocRef = doc(firestore, 'staff', editingStaff.id);
      
      const { password, ...restOfData } = data;
      const dataToUpdate: any = {
        ...restOfData,
        photo: data.photo || staffPhotoPlaceholder,
        updatedAt: serverTimestamp(),
      };
      
      // Only update password if a new one is provided
      if (password) {
        dataToUpdate.password = password;
      }
      
      updateDoc(staffDocRef, dataToUpdate)
        .then(() => {
            toast({
                title: 'সফল হয়েছে',
                description: `স্টাফ ${data.name} এর তথ্য আপডেট হয়েছে।`,
            });
            setIsEditDialogOpen(false);
            setEditingStaff(null);
        })
        .catch((serverError) => {
            const permissionError = new FirestorePermissionError({
                path: staffDocRef.path,
                operation: 'update',
                requestResourceData: dataToUpdate,
            });
            errorEmitter.emit('permission-error', permissionError);
        });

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
        const batch = writeBatch(firestore);

        // Delete staff document
        const staffDocRef = doc(firestore, 'staff', staff.id);
        batch.delete(staffDocRef);

        // Find and delete user_mappings associated with this staff
        const mappingQuery = query(collection(firestore, 'user_mappings'), where('staffId', '==', staff.id));
        const mappingSnapshot = await getDocs(mappingQuery);
        mappingSnapshot.forEach(doc => {
            batch.delete(doc.ref);
        });

        batch.commit()
            .then(() => {
                toast({
                    title: 'সফলভাবে মুছে ফেলা হয়েছে',
                    description: `ডাটাবেজ থেকে ${staff.name}-এর তথ্য মুছে ফেলা হয়েছে।`,
                    variant: 'destructive'
                });
            })
            .catch((serverError) => {
                 const permissionError = new FirestorePermissionError({
                    path: 'staff',
                    operation: 'delete',
                    requestResourceData: { note: `Batch deleting staff and user_mappings for staff ID: ${staff.id}` },
                });
                errorEmitter.emit('permission-error', permissionError);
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

  if (isSessionLoading) {
    return <div className="flex items-center justify-center p-6"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  if (session?.role !== 'admin') {
      return (
          <Card>
              <CardHeader>
                  <CardTitle className="text-destructive">অ্যাক্সেস নেই</CardTitle>
              </CardHeader>
              <CardContent>
                  <p>এই পাতাটি দেখার জন্য আপনার অনুমতি নেই।</p>
              </CardContent>
          </Card>
      )
  }

  return (
    <div className="space-y-6">
      <h2 className="font-headline text-3xl font-bold text-primary">শিক্ষক, কর্মকর্তা ও কর্মচারী</h2>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle>নতুন স্টাফ যোগ করুন</CardTitle>
                    <CardDescription>নিচের ফর্মটি পূরণ করে নতুন স্টাফের জন্য একটি লগইন অ্যাকাউন্ট তৈরি করুন।</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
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
                            <FormField control={form.control} name="userId" render={({ field }) => (
                                <FormItem><FormLabel>ইউজার আইডি (লগইনের জন্য)</FormLabel><FormControl><Input placeholder="একটি ইউনিক আইডি দিন" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                             <FormField control={form.control} name="password" render={({ field }) => (
                                <FormItem><FormLabel>পাসওয়ার্ড (লগইনের জন্য)</FormLabel><FormControl><Input type="password" placeholder="একটি শক্তিশালী পাসওয়ার্ড দিন" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name="mobile" render={({ field }) => (
                                <FormItem><FormLabel>মোবাইল নম্বর</FormLabel><FormControl><Input placeholder="মোবাইল নম্বর" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                             <FormField control={form.control} name="f_name_bn" render={({ field }) => (
                                <FormItem><FormLabel>পিতার নাম</FormLabel><FormControl><Input placeholder="পিতার নাম" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                             <FormField control={form.control} name="m_name_bn" render={({ field }) => (
                                <FormItem><FormLabel>মাতার নাম</FormLabel><FormControl><Input placeholder="মাতার নাম" {...field} /></FormControl><FormMessage /></FormItem>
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
                            <FormField control={form.control} name="address" render={({ field }) => (
                                <FormItem><FormLabel>ঠিকানা</FormLabel><FormControl><Textarea placeholder="সম্পূর্ণ ঠিকানা" {...field} /></FormControl><FormMessage /></FormItem>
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
                            <FormField
                                control={form.control}
                                name="isVerified"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-center justify-start gap-3 rounded-lg border p-4 mt-4 md:col-span-2">
                                        <div className="space-y-0.5">
                                            <FormLabel className="text-base">
                                                ভেরিফাইড স্টাফ
                                            </FormLabel>
                                            <p className='text-xs text-muted-foreground'>
                                                ভেরিফাইড স্টাফরা সিস্টেমে লগইন করে তাদের জন্য নির্ধারিত কাজগুলো করতে পারবে।
                                            </p>
                                        </div>
                                        <FormControl>
                                            <Input type="checkbox" checked={field.value} onChange={field.onChange} className="h-5 w-5" />
                                        </FormControl>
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
                    অ্যাকাউন্ট তৈরি করুন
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
              {editingStaff?.name}-এর তথ্য পরিবর্তন করে সেভ করুন।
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
                  <FormField control={editForm.control} name="userId" render={({ field }) => (
                      <FormItem><FormLabel>ইউজার আইডি (লগইনের জন্য)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )}/>
                   <FormField control={editForm.control} name="password" render={({ field }) => (
                      <FormItem><FormLabel>নতুন পাসওয়ার্ড</FormLabel><FormControl><Input type="password" placeholder="পরিবর্তন না করলে খালি রাখুন" {...field} /></FormControl><FormMessage /></FormItem>
                  )}/>
                  <FormField control={editForm.control} name="mobile" render={({ field }) => (
                      <FormItem><FormLabel>মোবাইল নম্বর</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )}/>
                   <FormField control={editForm.control} name="f_name_bn" render={({ field }) => (
                      <FormItem><FormLabel>পিতার নাম</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )}/>
                   <FormField control={editForm.control} name="m_name_bn" render={({ field }) => (
                      <FormItem><FormLabel>মাতার নাম</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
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
                   <FormField control={editForm.control} name="address" render={({ field }) => (
                      <FormItem className="md:col-span-2"><FormLabel>ঠিকানা</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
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
                  <FormField
                      control={editForm.control}
                      name="isVerified"
                      render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-start gap-3 rounded-lg border p-4 mt-4 md:col-span-2">
                              <div className="space-y-0.5">
                                  <FormLabel className="text-base">ভেরিফাইড স্টাফ</FormLabel>
                                  <p className='text-xs text-muted-foreground'>স্ট্যাটাস আন-চেক করলে ব্যবহারকারী লগইন করতে পারবে না।</p>
                              </div>
                              <FormControl>
                                  <Input type="checkbox" checked={field.value} onChange={field.onChange} className="h-5 w-5" />
                              </FormControl>
                          </FormItem>
                      )}
                  />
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
                            <TableHead>ইউজার আইডি</TableHead>
                            <TableHead>পদবী</TableHead>
                            <TableHead>মোবাইল নং</TableHead>
                            <TableHead>পিতার নাম</TableHead>
                            <TableHead>ঠিকানা</TableHead>
                            <TableHead>পাঠদানের বিষয়</TableHead>
                            <TableHead>যোগদানের তারিখ</TableHead>
                             <TableHead>স্ট্যাটাস</TableHead>
                            <TableHead className="text-right">অ্যাকশন</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                         {loadingStaff && (
                            <TableRow>
                                <TableCell colSpan={11} className="h-24 text-center">
                                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                                </TableCell>
                            </TableRow>
                         )}
                         {!loadingStaff && staffList?.length === 0 && (
                             <TableRow>
                                <TableCell colSpan={11} className="h-24 text-center text-muted-foreground">
                                    কোনো স্টাফের তথ্য পাওয়া যায়নি। নতুন স্টাফ যোগ করুন।
                                </TableCell>
                            </TableRow>
                         )}
                         {!loadingStaff && staffList && staffList.map((staff) => (
                                <TableRow key={staff.id} className={!staff.isVerified ? 'bg-destructive/10' : ''}>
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
                                    <TableCell className="whitespace-nowrap">{staff.userId}</TableCell>
                                    <TableCell className="whitespace-nowrap">{staff.desig}</TableCell>
                                    <TableCell className="whitespace-nowrap">{staff.mobile}</TableCell>
                                    <TableCell className="whitespace-nowrap">{staff.f_name_bn}</TableCell>
                                    <TableCell className="whitespace-nowrap">{staff.address}</TableCell>
                                    <TableCell className="whitespace-nowrap">{staff.sub}</TableCell>
                                    <TableCell className="whitespace-nowrap">{staff.doj}</TableCell>
                                    <TableCell className="whitespace-nowrap font-semibold">
                                        {staff.isVerified ? <span className="text-green-600">Verified</span> : <span className="text-red-600">Not Verified</span>}
                                    </TableCell>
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
                                                    এই কাজটি ফিরিয়ে আনা যাবে না। এটি ডাটাবেজ থেকে স্টাফের সকল তথ্য স্থায়ীভাবে মুছে ফেলবে।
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
