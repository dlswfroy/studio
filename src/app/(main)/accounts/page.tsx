
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format } from 'date-fns';
import Image from 'next/image';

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
  TableFooter,
} from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Search, Save, Printer, Edit, Trash2, Loader2 } from 'lucide-react';
import type { Collection, Staff, Student } from '@/lib/types';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, addDoc, serverTimestamp, query, where, getDocs, deleteDoc, doc, orderBy, updateDoc } from 'firebase/firestore';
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
  DialogFooter as DialogFooterComponent, // Renamed to avoid conflict with TableFooter
  DialogClose,
} from "@/components/ui/dialog";
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useSchoolConfig } from '@/context/school-config-context';
import { useUserSession } from '@/context/user-session-context';


// Schema for the collection form
const collectionSchema = z.object({
  studentId: z.string().min(1, "শিক্ষার্থী আইডি আবশ্যক"),
  class: z.string().min(1, "শ্রেণি আবশ্যক"),
  roll: z.string().min(1, "রোল আবশ্যক"),
  
  // Monthly Fee
  monthly_fee_month: z.string().optional(),
  monthly_fee_current: z.coerce.number().min(0).default(0),
  monthly_fee_due: z.coerce.number().min(0).default(0),
  monthly_fee_fine: z.coerce.number().min(0).default(0),
  
  // Exam Fee
  exam_fee_half_yearly: z.coerce.number().min(0).default(0),
  exam_fee_annual: z.coerce.number().min(0).default(0),
  exam_fee_pre_test: z.coerce.number().min(0).default(0),
  exam_fee_test: z.coerce.number().min(0).default(0),

  // Other Fees
  session_fee: z.coerce.number().min(0).default(0),
  admission_fee: z.coerce.number().min(0).default(0),
  scout_fee: z.coerce.number().min(0).default(0),
  development_fee: z.coerce.number().min(0).default(0),
  library_fee: z.coerce.number().min(0).default(0),
  tiffin_fee: z.coerce.number().min(0).default(0),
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
  const { config } = useSchoolConfig();
  const { session } = useUserSession();
  const [searchClass, setSearchClass] = useState('');
  const [searchRoll, setSearchRoll] = useState('');
  const [studentName, setStudentName] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [historyClassFilter, setHistoryClassFilter] = useState('all');

  const [editingCollection, setEditingCollection] = useState<Collection | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  
  const [receiptData, setReceiptData] = useState<Collection | null>(null);
  const [isReceiptDialogOpen, setIsReceiptDialogOpen] = useState(false);

  const firestore = useFirestore();
  const staffQuery = useMemoFirebase(() => (firestore && session ? collection(firestore, 'staff') : null), [firestore, session]);
  const { data: staffList, loading: loadingStaff } = useCollection<Staff>(staffQuery);

  const collectionsQuery = useMemoFirebase(() => (firestore && session ? query(collection(firestore, 'collections'), orderBy('createdAt', 'desc')) : null), [firestore, session]);
  const { data: collectionHistory, loading: loadingCollections } = useCollection<Collection>(collectionsQuery);


  const form = useForm<CollectionFormData>({
    resolver: zodResolver(collectionSchema),
    defaultValues: {
      monthly_fee_month: '',
      monthly_fee_current: 0,
      monthly_fee_due: 0,
      monthly_fee_fine: 0,
      exam_fee_half_yearly: 0,
      exam_fee_annual: 0,
      exam_fee_pre_test: 0,
      exam_fee_test: 0,
      session_fee: 0,
      admission_fee: 0,
      scout_fee: 0,
      development_fee: 0,
      library_fee: 0,
      tiffin_fee: 0,
      others_fee: 0,
    },
  });

  const feeValues = form.watch([
    'monthly_fee_current',
    'monthly_fee_due',
    'monthly_fee_fine',
    'exam_fee_half_yearly',
    'exam_fee_annual',
    'exam_fee_pre_test',
    'exam_fee_test',
    'session_fee',
    'admission_fee',
    'scout_fee',
    'development_fee',
    'library_fee',
    'tiffin_fee',
    'others_fee',
  ]);

  const totalFee = useMemo(() => {
    return feeValues.reduce((acc, current) => acc + (current || 0), 0);
  }, [feeValues]);

  const editForm = useForm<CollectionFormData>({
    resolver: zodResolver(collectionSchema),
  });

  const editFeeValues = editForm.watch([
    'monthly_fee_current',
    'monthly_fee_due',
    'monthly_fee_fine',
    'exam_fee_half_yearly',
    'exam_fee_annual',
    'exam_fee_pre_test',
    'exam_fee_test',
    'session_fee',
    'admission_fee',
    'scout_fee',
    'development_fee',
    'library_fee',
    'tiffin_fee',
    'others_fee',
  ]);

  const editTotalFee = useMemo(() => {
    return editFeeValues.reduce((acc, current) => acc + (current || 0), 0);
  }, [editFeeValues]);

  useEffect(() => {
    if (editingCollection) {
        editForm.reset(editingCollection);
    }
  }, [editingCollection, editForm]);


  const handleSearchStudent = async () => {
    if (!searchClass || !searchRoll || !firestore) {
      toast({
        variant: 'destructive',
        title: 'ত্রুটি',
        description: 'অনুগ্রহ করে শ্রেণি ও রোল নম্বর দিন।',
      });
      return;
    }
    setIsSearching(true);
    try {
        const studentsRef = collection(firestore, 'students');
        const q = query(studentsRef, where("class", "==", searchClass), where("roll", "==", searchRoll));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
            const studentDoc = querySnapshot.docs[0];
            const student = {id: studentDoc.id, ...studentDoc.data()} as Student;
            setStudentName(student.name_bn);
            form.setValue('studentId', student.id);
            form.setValue('class', searchClass);
            form.setValue('roll', searchRoll);
            toast({
                title: 'শিক্ষার্থী পাওয়া গেছে',
                description: `নাম: ${student.name_bn}`,
            });
        } else {
             setStudentName('');
            form.resetField('studentId');
             toast({
                variant: 'destructive',
                title: 'শিক্ষার্থী পাওয়া যায়নি',
                description: 'দয়া করে সঠিক শ্রেণি ও রোল নম্বর দিয়ে আবার চেষ্টা করুন।',
            });
        }
    } catch(e) {
        toast({ variant: 'destructive', title: 'অনুসন্ধানে ত্রুটি', description: 'শিক্ষার্থী খুঁজতে গিয়ে একটি সমস্যা হয়েছে।' });
    } finally {
        setIsSearching(false);
    }
  };

  const onSubmit = (data: CollectionFormData) => {
    const collectionsCollection = firestore ? collection(firestore, 'collections') : null;
    if (!collectionsCollection || !firestore) return;
    if (totalFee <= 0) {
        toast({ variant: 'destructive', title: 'ত্রুটি', description: 'মোট আদায়ের পরিমাণ শূন্য হতে পারে না।' });
        return;
    }

    const selectedStaff = staffList?.find(s => s.id === data.collectorId);
    
    const docData = {
        ...data,
        studentName: studentName,
        collectorName: selectedStaff?.name || 'Unknown',
        total: totalFee,
        date: new Date().toISOString(),
        createdAt: serverTimestamp(),
    };
    
    addDoc(collectionsCollection, docData)
    .then(() => {
        toast({
          title: 'আদায় সফল হয়েছে',
          description: `${studentName}-এর ফি বাবদ মোট ৳${totalFee} আদায় করা হয়েছে।`,
        });
        form.reset();
        setStudentName('');
        setSearchClass('');
        setSearchRoll('');
    })
    .catch((serverError) => {
        const permissionError = new FirestorePermissionError({
          path: 'collections',
          operation: 'create',
          requestResourceData: docData
        });
        errorEmitter.emit('permission-error', permissionError);
    });
  };

  const handleEditClick = (collectionItem: Collection) => {
    setEditingCollection(collectionItem);
    setIsEditDialogOpen(true);
  };
  
  const handleUpdateCollection = (data: CollectionFormData) => {
    if (!firestore || !editingCollection) return;

    const totalFee = editFeeValues.reduce((acc, current) => acc + (current || 0), 0);

    if (totalFee <= 0) {
        toast({ variant: 'destructive', title: 'ত্রুটি', description: 'মোট আদায়ের পরিমাণ শূন্য হতে পারে না।' });
        return;
    }

    const selectedStaff = staffList?.find(s => s.id === data.collectorId);

    const docRef = doc(firestore, 'collections', editingCollection.id);
    const dataToUpdate = {
        ...data,
        collectorName: selectedStaff?.name || 'Unknown',
        total: totalFee,
    };
    
    updateDoc(docRef, dataToUpdate)
    .then(() => {
        toast({
            title: 'আপডেট সফল হয়েছে',
            description: 'আদায়ের রেকর্ডটি সফলভাবে আপডেট করা হয়েছে।',
        });
        setIsEditDialogOpen(false);
        setEditingCollection(null);
    })
    .catch((serverError) => {
        const permissionError = new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: dataToUpdate
        });
        errorEmitter.emit('permission-error', permissionError);
    });
  };


  const handleDeleteCollection = (id: string) => {
    if (!firestore) return;
    const docRef = doc(firestore, 'collections', id);
    deleteDoc(docRef)
    .then(() => {
        toast({
            title: 'মুছে ফেলা হয়েছে',
            description: 'আদায়ের রেকর্ডটি সফলভাবে মুছে ফেলা হয়েছে।',
            variant: 'destructive',
        });
    })
    .catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: docRef.path,
            operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
    });
  };

  const filteredHistory = useMemo(() => {
    if (historyClassFilter === 'all') return collectionHistory;
    return collectionHistory?.filter(item => item.class === historyClassFilter);
  }, [collectionHistory, historyClassFilter]);

  const handleReceiptClick = (collectionItem: Collection) => {
    setReceiptData(collectionItem);
    setIsReceiptDialogOpen(true);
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
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Monthly Fee */}
                <Card className="md:col-span-1">
                  <CardHeader><CardTitle className="text-lg">মাসিক বেতন আদায়</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <Controller
                        control={form.control}
                        name="monthly_fee_month"
                        render={({ field }) => (
                            <div className="space-y-2">
                                <Label>মাস</Label>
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
                        name="monthly_fee_current"
                        render={({ field }) => (
                            <div className="space-y-2">
                                <Label>চলতি বেতন</Label>
                                <Input type="number" placeholder="পরিমাণ" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} />
                            </div>
                        )}
                     />
                      <Controller
                        control={form.control}
                        name="monthly_fee_due"
                        render={({ field }) => (
                            <div className="space-y-2">
                                <Label>বকেয়া বেতন</Label>
                                <Input type="number" placeholder="পরিমাণ" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} />
                            </div>
                        )}
                     />
                     <Controller
                        control={form.control}
                        name="monthly_fee_fine"
                        render={({ field }) => (
                            <div className="space-y-2">
                                <Label>জরিমানা</Label>
                                <Input type="number" placeholder="পরিমাণ" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} />
                            </div>
                        )}
                     />
                  </CardContent>
                </Card>

                {/* Exam & Other Fees */}
                <div className="md:col-span-2 space-y-6">
                    <Card>
                        <CardHeader><CardTitle className="text-lg">পরীক্ষার ফি আদায়</CardTitle></CardHeader>
                        <CardContent className="grid grid-cols-2 gap-4">
                            <Controller control={form.control} name="exam_fee_half_yearly" render={({ field }) => ( <div className="space-y-2"><Label>অর্ধ-বার্ষিক</Label><Input type="number" placeholder="পরিমাণ" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></div> )}/>
                            <Controller control={form.control} name="exam_fee_annual" render={({ field }) => ( <div className="space-y-2"><Label>বার্ষিক</Label><Input type="number" placeholder="পরিমাণ" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></div> )}/>
                            <Controller control={form.control} name="exam_fee_pre_test" render={({ field }) => ( <div className="space-y-2"><Label>প্রাক-নির্বাচনী</Label><Input type="number" placeholder="পরিমাণ" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></div> )}/>
                            <Controller control={form.control} name="exam_fee_test" render={({ field }) => ( <div className="space-y-2"><Label>নির্বাচনী</Label><Input type="number" placeholder="পরিমাণ" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></div> )}/>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader><CardTitle className="text-lg">অন্যান্য ফি</CardTitle></CardHeader>
                        <CardContent className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                            <Controller control={form.control} name="admission_fee" render={({ field }) => ( <div className="space-y-2"><Label>ভর্তি ফি</Label><Input type="number" placeholder="পরিমাণ" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></div> )}/>
                            <Controller control={form.control} name="session_fee" render={({ field }) => ( <div className="space-y-2"><Label>সেশন ফি</Label><Input type="number" placeholder="পরিমাণ" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></div> )}/>
                            <Controller control={form.control} name="scout_fee" render={({ field }) => ( <div className="space-y-2"><Label>স্কাউট ফি</Label><Input type="number" placeholder="পরিমাণ" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></div> )}/>
                            <Controller control={form.control} name="development_fee" render={({ field }) => ( <div className="space-y-2"><Label>উন্নয়ন ফি</Label><Input type="number" placeholder="পরিমাণ" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></div> )}/>
                            <Controller control={form.control} name="library_fee" render={({ field }) => ( <div className="space-y-2"><Label>লাইব্রেরি ফি</Label><Input type="number" placeholder="পরিমাণ" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></div> )}/>
                            <Controller control={form.control} name="tiffin_fee" render={({ field }) => ( <div className="space-y-2"><Label>টিফিন ফি</Label><Input type="number" placeholder="পরিমাণ" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></div> )}/>
                            <Controller control={form.control} name="others_fee" render={({ field }) => ( <div className="space-y-2"><Label>বিবিধ</Label><Input type="number" placeholder="পরিমাণ" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></div> )}/>
                        </CardContent>
                    </Card>
                </div>

              </div>

                <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3 items-end">
                     <div className="space-y-2">
                        <Label>আদায়ের তারিখ</Label>
                        <Input value={format(new Date(), 'dd/MM/yyyy')} readOnly disabled />
                     </div>

                     <Controller
                        control={form.control}
                        name="collectorId"
                        render={({ field }) => (
                             <div className="space-y-2">
                                <Label>আদায়কারী</Label>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <SelectTrigger><SelectValue placeholder="আদায়কারীর নাম" /></SelectTrigger>
                                    <SelectContent>
                                        {loadingStaff ? <SelectItem value="loading" disabled>লোড হচ্ছে...</SelectItem> :
                                         staffList && staffList.length > 0 ? staffList.map(staff => (
                                            <SelectItem key={staff.id} value={staff.id}>{staff.name}</SelectItem>
                                        )) : <SelectItem value="no-staff" disabled>কোনো স্টাফ পাওয়া যায়নি</SelectItem>}
                                    </SelectContent>
                                </Select>
                             </div>
                        )}
                     />

                    <div className="space-y-2">
                        <Label className="text-lg">সর্বমোট আদায়</Label>
                        <div className="text-2xl font-bold text-primary p-2 border rounded-md bg-muted">৳ {new Intl.NumberFormat('bn-BD').format(totalFee)}</div>
                    </div>
                </div>

                <CardFooter className="justify-end px-0 pt-6">
                    <Button type="submit" disabled={form.formState.isSubmitting}>
                        {form.formState.isSubmitting ? <Loader2 className="animate-spin" /> : <Save />}
                        আদায় সেভ করুন
                    </Button>
                </CardFooter>
            </form>
          )}
        </CardContent>
      </Card>
      
      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>আদায়ের তথ্য সম্পাদনা</DialogTitle>
            <DialogDescription>
              {editingCollection?.studentName} (রোল: {editingCollection?.roll}) এর আদায়ের তথ্য পরিবর্তন করুন।
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={editForm.handleSubmit(handleUpdateCollection)} className="space-y-8 max-h-[70vh] overflow-y-auto p-2">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="md:col-span-1">
                  <CardHeader><CardTitle className="text-lg">মাসিক বেতন</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <Controller control={editForm.control} name="monthly_fee_month" render={({ field }) => ( <div className="space-y-2"><Label>মাস</Label><Select onValueChange={field.onChange} value={field.value}><SelectTrigger><SelectValue placeholder="মাস" /></SelectTrigger><SelectContent>{['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'].map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent></Select></div> )}/>
                    <Controller control={editForm.control} name="monthly_fee_current" render={({ field }) => ( <div className="space-y-2"><Label>চলতি বেতন</Label><Input type="number" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></div> )}/>
                    <Controller control={editForm.control} name="monthly_fee_due" render={({ field }) => ( <div className="space-y-2"><Label>বকেয়া</Label><Input type="number" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></div> )}/>
                    <Controller control={editForm.control} name="monthly_fee_fine" render={({ field }) => ( <div className="space-y-2"><Label>জরিমানা</Label><Input type="number" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></div> )}/>
                  </CardContent>
                </Card>

                <div className="md:col-span-2 space-y-6">
                    <Card>
                        <CardHeader><CardTitle className="text-lg">পরীক্ষার ফি</CardTitle></CardHeader>
                        <CardContent className="grid grid-cols-2 gap-4">
                           <Controller control={editForm.control} name="exam_fee_half_yearly" render={({ field }) => ( <div className="space-y-2"><Label>অর্ধ-বার্ষিক</Label><Input type="number" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></div> )}/>
                            <Controller control={editForm.control} name="exam_fee_annual" render={({ field }) => ( <div className="space-y-2"><Label>বার্ষিক</Label><Input type="number" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></div> )}/>
                            <Controller control={editForm.control} name="exam_fee_pre_test" render={({ field }) => ( <div className="space-y-2"><Label>প্রাক-নির্বাচনী</Label><Input type="number" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></div> )}/>
                            <Controller control={editForm.control} name="exam_fee_test" render={({ field }) => ( <div className="space-y-2"><Label>নির্বাচনী</Label><Input type="number" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></div> )}/>
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader><CardTitle className="text-lg">অন্যান্য ফি</CardTitle></CardHeader>
                        <CardContent className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                           <Controller control={editForm.control} name="admission_fee" render={({ field }) => ( <div className="space-y-2"><Label>ভর্তি ফি</Label><Input type="number" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></div> )}/>
                            <Controller control={editForm.control} name="session_fee" render={({ field }) => ( <div className="space-y-2"><Label>সেশন ফি</Label><Input type="number" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></div> )}/>
                            <Controller control={editForm.control} name="scout_fee" render={({ field }) => ( <div className="space-y-2"><Label>স্কাউট ফি</Label><Input type="number" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></div> )}/>
                            <Controller control={editForm.control} name="development_fee" render={({ field }) => ( <div className="space-y-2"><Label>উন্নয়ন ফি</Label><Input type="number" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></div> )}/>
                            <Controller control={editForm.control} name="library_fee" render={({ field }) => ( <div className="space-y-2"><Label>লাইব্রেরি ফি</Label><Input type="number" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></div> )}/>
                            <Controller control={editForm.control} name="tiffin_fee" render={({ field }) => ( <div className="space-y-2"><Label>টিফিন ফি</Label><Input type="number" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></div> )}/>
                            <Controller control={editForm.control} name="others_fee" render={({ field }) => ( <div className="space-y-2"><Label>বিবিধ</Label><Input type="number" {...field} onChange={e => field.onChange(parseFloat(e.target.value) || 0)} /></div> )}/>
                        </CardContent>
                    </Card>
                </div>
              </div>

                <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3 items-end">
                    <div className="space-y-2">
                        <Label>আদায়ের তারিখ</Label>
                        <Input value={editingCollection ? format(new Date(editingCollection.date), 'dd/MM/yyyy') : ''} readOnly disabled />
                    </div>

                     <Controller
                        control={editForm.control}
                        name="collectorId"
                        render={({ field }) => (
                             <div className="space-y-2">
                                <Label className="text-lg">আদায়কারী</Label>
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <SelectTrigger><SelectValue placeholder="আদায়কারীর নাম" /></SelectTrigger>
                                    <SelectContent>
                                        {loadingStaff ? <SelectItem value="loading" disabled>লোড হচ্ছে...</SelectItem> :
                                         staffList && staffList.length > 0 ? staffList.map(staff => (
                                            <SelectItem key={staff.id} value={staff.id}>{staff.name}</SelectItem>
                                        )) : <SelectItem value="no-staff" disabled>কোনো স্টাফ পাওয়া যায়নি</SelectItem>}
                                    </SelectContent>
                                </Select>
                             </div>
                        )}
                     />
                    <div className="space-y-2">
                        <Label className="text-lg">সর্বমোট আদায়</Label>
                        <div className="text-2xl font-bold text-primary p-2 border rounded-md bg-muted">৳ {new Intl.NumberFormat('bn-BD').format(editTotalFee)}</div>
                    </div>
                </div>
            <DialogFooterComponent className="justify-end px-0 pt-6">
                <DialogClose asChild>
                    <Button type="button" variant="secondary">বাতিল</Button>
                </DialogClose>
                <Button type="submit" disabled={editForm.formState.isSubmitting}>
                    {editForm.formState.isSubmitting ? <Loader2 className="animate-spin" /> : <Save />}
                    আপডেট করুন
                </Button>
            </DialogFooterComponent>
          </form>
        </DialogContent>
      </Dialog>
      
      {/* Collection History Card */}
      <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>আদায়কৃত ফি-এর তালিকা</CardTitle>
                <CardDescription>এখানে সকল আদায়কৃত ফি-এর তথ্য দেখুন।</CardDescription>
            </div>
            <Select value={historyClassFilter} onValueChange={setHistoryClassFilter}>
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
                              <TableHead>নাম</TableHead>
                              <TableHead>তারিখ</TableHead>
                              <TableHead>বিবরণ</TableHead>
                              <TableHead className="font-bold text-right">মোট</TableHead>
                              <TableHead>আদায়কারী</TableHead>
                              <TableHead className="text-right">অ্যাকশন</TableHead>
                          </TableRow>
                      </TableHeader>
                      <TableBody>
                        {loadingCollections && (
                             <TableRow><TableCell colSpan={7} className="h-24 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" /></TableCell></TableRow>
                        )}
                        {!loadingCollections && filteredHistory?.length === 0 ? (
                             <TableRow>
                                <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                                    কোনো আদায়ের তথ্য পাওয়া যায়নি।
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredHistory?.map((item) => {
                                const descriptions = [
                                    item.monthly_fee_current && `মাসিক বেতন (${item.monthly_fee_month}): ৳${item.monthly_fee_current}`,
                                    item.monthly_fee_due && `বকেয়া: ৳${item.monthly_fee_due}`,
                                    item.monthly_fee_fine && `জরিমানা: ৳${item.monthly_fee_fine}`,
                                    item.exam_fee_half_yearly && `অর্ধ-বার্ষিক ফি: ৳${item.exam_fee_half_yearly}`,
                                    item.exam_fee_annual && `বার্ষিক ফি: ৳${item.exam_fee_annual}`,
                                    item.exam_fee_pre_test && `প্রাক-নির্বাচনী ফি: ৳${item.exam_fee_pre_test}`,
                                    item.exam_fee_test && `নির্বাচনী ফি: ৳${item.exam_fee_test}`,
                                    item.admission_fee && `ভর্তি ফি: ৳${item.admission_fee}`,
                                    item.session_fee && `সেশন ফি: ৳${item.session_fee}`,
                                    item.scout_fee && `স্কাউট ফি: ৳${item.scout_fee}`,
                                    item.development_fee && `উন্নয়ন ফি: ৳${item.development_fee}`,
                                    item.library_fee && `লাইব্রেরি ফি: ৳${item.library_fee}`,
                                    item.tiffin_fee && `টিফিন ফি: ৳${item.tiffin_fee}`,
                                    item.others_fee && `বিবিধ: ৳${item.others_fee}`,
                                ].filter(Boolean).join(', ');

                                return (
                                <TableRow key={item.id}>
                                    <TableCell>{item.roll}</TableCell>
                                    <TableCell>{item.studentName}</TableCell>
                                    <TableCell>{format(new Date(item.date), 'dd/MM/yyyy')}</TableCell>
                                    <TableCell>{descriptions}</TableCell>
                                    <TableCell className="font-bold text-right">৳{new Intl.NumberFormat('bn-BD').format(item.total)}</TableCell>
                                    <TableCell>{item.collectorName}</TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="outline" size="sm" onClick={() => handleReceiptClick(item)}><Printer className="mr-1 h-3 w-3" />রসিদ</Button>
                                            {session?.role === 'admin' && (
                                                <>
                                                    <Button variant="ghost" size="icon" onClick={() => handleEditClick(item)}><Edit className="h-4 w-4" /></Button>
                                                    <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                        <AlertDialogTitle>আপনি কি নিশ্চিত?</AlertDialogTitle>
                                                        <AlertDialogDescription>এই কাজটি ফিরিয়ে আনা যাবে না। এই আদায়ের রেকর্ডটি স্থায়ীভাবে মুছে যাবে।</AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                        <AlertDialogCancel>বাতিল</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleDeleteCollection(item.id)}>মুছে ফেলুন</AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                    </AlertDialog>
                                                </>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )})
                        )}
                      </TableBody>
                  </Table>
              </div>
          </CardContent>
      </Card>
      
      {/* Receipt Dialog */}
      <Dialog open={isReceiptDialogOpen} onOpenChange={setIsReceiptDialogOpen}>
        <DialogContent className="sm:max-w-lg p-0" id="printable-receipt">
            <DialogHeader className="sr-only">
                <DialogTitle>আদায় রসিদ</DialogTitle>
                <DialogDescription>
                    {receiptData?.studentName} এর ফি আদায়ের রসিদ।
                </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col max-h-[90vh]">
                <div className="p-6 space-y-4 overflow-y-auto">
                    <div className="text-center space-y-2">
                        <Image src={config.logo} alt="School Logo" width={60} height={60} className="mx-auto rounded-full" data-ai-hint="school logo" />
                        <h2 className="text-2xl font-bold font-headline text-primary">{config.name}</h2>
                        <p className="text-sm text-muted-foreground">{config.addr}</p>
                        <p className="text-sm text-muted-foreground">মোবাইল: {config.mobile}</p>
                        <h3 className="font-bold text-lg border-y py-1 mt-2">আদায় রসিদ</h3>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div><strong>রসিদ নং:</strong> {receiptData?.id.slice(-6).toUpperCase()}</div>
                        <div className="text-right"><strong>আদায়ের তারিখ:</strong> {receiptData ? format(new Date(receiptData.date), 'dd/MM/yyyy') : ''}</div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 text-sm">
                        <div>
                            <p><strong>ছাত্রের নাম:</strong> {receiptData?.studentName}</p>
                            <p><strong>শ্রেণি:</strong> {classOptions.find(c => c.value === receiptData?.class)?.label}, <strong>রোল:</strong> {receiptData?.roll}</p>
                        </div>
                    </div>

                    <div>
                        <Table className="mt-2 text-sm">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>বিবরণ</TableHead>
                                    <TableHead className="text-right">পরিমাণ (৳)</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {receiptData?.monthly_fee_current && receiptData.monthly_fee_current > 0 && (
                                    <TableRow>
                                        <TableCell>মাসিক বেতন ({receiptData.monthly_fee_month})</TableCell>
                                        <TableCell className="text-right">{new Intl.NumberFormat('bn-BD').format(receiptData.monthly_fee_current)}</TableCell>
                                    </TableRow>
                                )}
                                 {receiptData?.monthly_fee_due && receiptData.monthly_fee_due > 0 && (
                                    <TableRow>
                                        <TableCell>বকেয়া বেতন</TableCell>
                                        <TableCell className="text-right">{new Intl.NumberFormat('bn-BD').format(receiptData.monthly_fee_due)}</TableCell>
                                    </TableRow>
                                )}
                                 {receiptData?.monthly_fee_fine && receiptData.monthly_fee_fine > 0 && (
                                    <TableRow>
                                        <TableCell>জরিমানা</TableCell>
                                        <TableCell className="text-right">{new Intl.NumberFormat('bn-BD').format(receiptData.monthly_fee_fine)}</TableCell>
                                    </TableRow>
                                )}
                                {receiptData?.exam_fee_half_yearly && receiptData.exam_fee_half_yearly > 0 && (
                                    <TableRow>
                                        <TableCell>অর্ধ-বার্ষিক ফি</TableCell>
                                        <TableCell className="text-right">{new Intl.NumberFormat('bn-BD').format(receiptData.exam_fee_half_yearly)}</TableCell>
                                    </TableRow>
                                )}
                                {receiptData?.exam_fee_annual && receiptData.exam_fee_annual > 0 && (
                                    <TableRow>
                                        <TableCell>বার্ষিক ফি</TableCell>
                                        <TableCell className="text-right">{new Intl.NumberFormat('bn-BD').format(receiptData.exam_fee_annual)}</TableCell>
                                    </TableRow>
                                )}
                                {receiptData?.exam_fee_pre_test && receiptData.exam_fee_pre_test > 0 && (
                                    <TableRow>
                                        <TableCell>প্রাক-নির্বাচনী ফি</TableCell>
                                        <TableCell className="text-right">{new Intl.NumberFormat('bn-BD').format(receiptData.exam_fee_pre_test)}</TableCell>
                                    </TableRow>
                                )}
                                {receiptData?.exam_fee_test && receiptData.exam_fee_test > 0 && (
                                    <TableRow>
                                        <TableCell>নির্বাচনী ফি</TableCell>
                                        <TableCell className="text-right">{new Intl.NumberFormat('bn-BD').format(receiptData.exam_fee_test)}</TableCell>
                                    </TableRow>
                                )}
                                {receiptData?.admission_fee && receiptData.admission_fee > 0 && (
                                    <TableRow>
                                        <TableCell>ভর্তি ফি</TableCell>
                                        <TableCell className="text-right">{new Intl.NumberFormat('bn-BD').format(receiptData.admission_fee)}</TableCell>
                                    </TableRow>
                                )}
                                {receiptData?.session_fee && receiptData.session_fee > 0 && (
                                    <TableRow>
                                        <TableCell>সেশন ফি</TableCell>
                                        <TableCell className="text-right">{new Intl.NumberFormat('bn-BD').format(receiptData.session_fee)}</TableCell>
                                    </TableRow>
                                )}
                                {receiptData?.scout_fee && receiptData.scout_fee > 0 && (
                                    <TableRow>
                                        <TableCell>স্কাউট ফি</TableCell>
                                        <TableCell className="text-right">{new Intl.NumberFormat('bn-BD').format(receiptData.scout_fee)}</TableCell>
                                    </TableRow>
                                )}
                                {receiptData?.development_fee && receiptData.development_fee > 0 && (
                                    <TableRow>
                                        <TableCell>উন্নয়ন ফি</TableCell>
                                        <TableCell className="text-right">{new Intl.NumberFormat('bn-BD').format(receiptData.development_fee)}</TableCell>
                                    </TableRow>
                                )}
                                {receiptData?.library_fee && receiptData.library_fee > 0 && (
                                    <TableRow>
                                        <TableCell>লাইব্রেরি ফি</TableCell>
                                        <TableCell className="text-right">{new Intl.NumberFormat('bn-BD').format(receiptData.library_fee)}</TableCell>
                                    </TableRow>
                                )}
                                {receiptData?.tiffin_fee && receiptData.tiffin_fee > 0 && (
                                    <TableRow>
                                        <TableCell>টিফিন ফি</TableCell>
                                        <TableCell className="text-right">{new Intl.NumberFormat('bn-BD').format(receiptData.tiffin_fee)}</TableCell>
                                    </TableRow>
                                )}
                                {receiptData?.others_fee && receiptData.others_fee > 0 && (
                                    <TableRow>
                                        <TableCell>বিবিধ</TableCell>
                                        <TableCell className="text-right">{new Intl.NumberFormat('bn-BD').format(receiptData.others_fee)}</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                            <TableFooter>
                                <TableRow className="font-bold text-base">
                                    <TableCell>সর্বমোট</TableCell>
                                    <TableCell className="text-right">৳ {receiptData ? new Intl.NumberFormat('bn-BD').format(receiptData.total) : '0'}</TableCell>
                                </TableRow>
                            </TableFooter>
                        </Table>
                    </div>

                    <div className="flex justify-between pt-16 text-sm">
                        <div className="w-40 text-center">
                            <hr className="border-t border-dashed border-foreground mb-1" />
                            <p>আদায়কারীর স্বাক্ষর</p>
                        </div>
                        <div className="w-40 text-center">
                            <hr className="border-t border-dashed border-foreground mb-1" />
                            <p>প্রধান শিক্ষকের স্বাক্ষর</p>
                        </div>
                    </div>
                </div>
                <DialogFooterComponent className="p-4 bg-muted/50 printable-receipt-footer border-t">
                    <Button variant="outline" onClick={() => setIsReceiptDialogOpen(false)}>বন্ধ করুন</Button>
                    <Button onClick={() => window.print()}>
                        <Printer className="mr-2 h-4 w-4" /> প্রিন্ট করুন
                    </Button>
                </DialogFooterComponent>
            </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
