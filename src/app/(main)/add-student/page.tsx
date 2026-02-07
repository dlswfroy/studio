
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, serverTimestamp, deleteDoc, doc, query, updateDoc, writeBatch, setDoc, getDoc, orderBy } from 'firebase/firestore';
import { format } from 'date-fns';
import * as XLSX from 'xlsx';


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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { UserPlus, FileUp, Download, Save, List, Edit, Trash2, Loader2, User as UserIcon } from 'lucide-react';
import type { Student } from '@/lib/types';
import { DatePicker } from '@/components/ui/datepicker';
import { PlaceHolderImages } from '@/lib/placeholder-images';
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
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import { useUserSession } from '@/context/user-session-context';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';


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
  dob: z.string().min(1, 'জন্ম তারিখ আবশ্যক'),
  brn: z.string().optional(),
  mobile: z.string().min(11, '১১ সংখ্যার মোবাইল নম্বর দিন'),
  s_mobile: z.string().optional(),
  f_nid: z.string().optional(),
  m_nid: z.string().optional(),
  gender: z.enum(['পুরুষ', 'মহিলা'], { required_error: 'লিঙ্গ নির্বাচন করুন' }),
  religion: z.enum(['ইসলাম', 'হিন্দু', 'খ্রিষ্টান'], { required_error: 'ধর্ম নির্বাচন করুন' }),
  group: z.enum(['প্রযোজ্য নয়', 'বিজ্ঞান', 'মানবিক'], { required_error: 'গ্রুপ নির্বাচন করুন' }),
  cur_addr: addressSchema,
  per_addr: addressSchema,
  photo: z.string().optional(),
});


export default function AddStudentPage() {
  const { toast } = useToast();
  const { session } = useUserSession();
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isSameAddress, setIsSameAddress] = useState(false);
  const [selectedClassFilter, setSelectedClassFilter] = useState('all');
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  
  const [parsedStudents, setParsedStudents] = useState<Omit<Student, 'id' | 'createdAt' | 'updatedAt'>[]>([]);
  const [isExcelUploadDialogOpen, setIsExcelUploadDialogOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadVersion, setUploadVersion] = useState(0);
  const [generatedId, setGeneratedId] = useState<string | null>(null);
  const [editPhotoPreview, setEditPhotoPreview] = useState<string | null>(null);


  const studentPhotoPlaceholder = PlaceHolderImages.find(p => p.id === 'student_photo_placeholder')?.imageUrl || '';

  const firestore = useFirestore();
  const studentsQuery = useMemoFirebase(() => (firestore && session ? query(collection(firestore, 'students'), orderBy('roll')) : null), [firestore, session, uploadVersion]);
  const { data: students, loading: loadingStudents } = useCollection<Student>(studentsQuery);


  const form = useForm<z.infer<typeof studentSchema>>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      roll: '',
      class: '',
      name_bn: '',
      name_en: '',
      f_name_bn: '',
      f_name_en: '',
      m_name_bn: '',
      m_name_en: '',
      dob: '',
      brn: '',
      mobile: '',
      s_mobile: '',
      f_nid: '',
      m_nid: '',
      gender: undefined,
      religion: undefined,
      group: 'প্রযোজ্য নয়',
      cur_addr: { vill: '', uni: '', post: '', upz: '', dist: '' },
      per_addr: { vill: '', uni: '', post: '', upz: '', dist: '' },
      photo: '',
    },
  });

  const watchClass = form.watch('class');
  const watchRoll = form.watch('roll');

  useEffect(() => {
    if (watchClass && watchRoll) {
      const year = new Date().getFullYear().toString().slice(-2);
      const paddedClass = String(watchClass).padStart(2, '0');
      const paddedRoll = String(watchRoll).padStart(3, '0');
      setGeneratedId(`${year}${paddedClass}${paddedRoll}`);
    } else {
      setGeneratedId(null);
    }
  }, [watchClass, watchRoll]);

  const editForm = useForm<z.infer<typeof studentSchema>>({
    resolver: zodResolver(studentSchema),
  });
  
  const watchCurAddr = form.watch('cur_addr');
  
  useEffect(() => {
    if (isSameAddress) {
      form.setValue('per_addr', watchCurAddr);
    }
  }, [isSameAddress, watchCurAddr, form]);

  useEffect(() => {
    if (editingStudent) {
      editForm.reset(editingStudent);
    }
  }, [editingStudent, editForm]);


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


  const onSubmit = async (data: z.infer<typeof studentSchema>) => {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'ত্রুটি', description: 'ডাটাবেজ সংযোগ স্থাপন করা যায়নি।' });
      return;
    }
    
    const studentDataForDb = {
        ...data,
        brn: data.brn || '',
        s_mobile: data.s_mobile || '',
        f_nid: data.f_nid || '',
        m_nid: data.m_nid || '',
        photo: data.photo || studentPhotoPlaceholder,
    };

    const year = new Date().getFullYear().toString().slice(-2);
    const paddedClass = String(studentDataForDb.class).padStart(2, '0');
    const paddedRoll = String(studentDataForDb.roll).padStart(3, '0');
    const customId = `${year}${paddedClass}${paddedRoll}`;
    
    const studentDocRef = doc(firestore, 'students', customId);
    
    try {
        const docSnap = await getDoc(studentDocRef);

        if (docSnap.exists()) {
          toast({
            variant: 'destructive',
            title: 'রোল নম্বরটি ইতিমধ্যে ব্যবহৃত',
            description: `এই শ্রেণির (${studentDataForDb.class}) জন্য এই রোল (${studentDataForDb.roll}) নম্বরটি ইতিমধ্যে অন্য ছাত্রকে দেওয়া হয়েছে।`,
          });
          return;
        }

        const dataToSet = {
            ...studentDataForDb,
            id: customId,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        };

        setDoc(studentDocRef, dataToSet)
            .then(() => {
                toast({
                  title: 'সফল হয়েছে',
                  description: `শিক্ষার্থী ${data.name_bn} (আইডি: ${customId}) এর তথ্য সফলভাবে ডাটাবেজে সেভ হয়েছে।`,
                });
                form.reset();
                setPhotoPreview(null);
            })
            .catch((serverError) => {
                const permissionError = new FirestorePermissionError({
                  path: studentDocRef.path,
                  operation: 'create',
                  requestResourceData: dataToSet,
                });
                errorEmitter.emit('permission-error', permissionError);
            });

    } catch (error: any) {
       toast({
        variant: 'destructive',
        title: 'তথ্য যাচাই করা যায়নি',
        description: error.message || 'একটি অপ্রত্যাশিত ত্রুটি হয়েছে।',
      });
    }
  };

  const handleUpdateStudent = (data: z.infer<typeof studentSchema>) => {
    if (!firestore || !editingStudent) return;

    const studentDocRef = doc(firestore, 'students', editingStudent.id);

    const dataToUpdate = {
        ...data,
        photo: data.photo || studentPhotoPlaceholder,
        brn: data.brn || '',
        s_mobile: data.s_mobile || '',
        f_nid: data.f_nid || '',
        m_nid: data.m_nid || '',
        updatedAt: serverTimestamp(),
    };

    updateDoc(studentDocRef, dataToUpdate as any)
        .then(() => {
            toast({
                title: 'সফল হয়েছে',
                description: `শিক্ষার্থী ${data.name_bn} এর তথ্য আপডেট হয়েছে।`,
            });
            setIsEditDialogOpen(false);
        })
        .catch((serverError) => {
            const permissionError = new FirestorePermissionError({
                path: studentDocRef.path,
                operation: 'update',
                requestResourceData: dataToUpdate,
            });
            errorEmitter.emit('permission-error', permissionError);
        });
  };


  const handleDeleteStudent = (studentId: string) => {
     if (!firestore) return;
     const studentDocRef = doc(firestore, 'students', studentId);
     deleteDoc(studentDocRef)
        .then(() => {
            toast({
                title: 'সফলভাবে মুছে ফেলা হয়েছে',
                description: 'শিক্ষার্থীর তথ্য ডাটাবেজ থেকে মুছে ফেলা হয়েছে।',
                variant: 'destructive'
            });
        })
        .catch((serverError) => {
            const permissionError = new FirestorePermissionError({
              path: studentDocRef.path,
              operation: 'delete',
            });
            errorEmitter.emit('permission-error', permissionError);
        });
  }

  const handleEditClick = (student: Student) => {
    setEditingStudent(student);
    setEditPhotoPreview(student.photo || null);
    setIsEditDialogOpen(true);
  }

  const handleExcelFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = event.target?.result;
                const workbook = XLSX.read(data, { type: 'binary', cellDates: true });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                
                // Robust header handling: read sheet as an array of arrays to trim headers
                const sheetDataAsArray: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: "" });
                
                if (sheetDataAsArray.length < 2) {
                    toast({ variant: "destructive", title: "ফাইল খালি", description: "আপনার এক্সেল ফাইলটিতে কোনো ডেটা নেই।" });
                    if(e.target) e.target.value = '';
                    return;
                }

                const headers = sheetDataAsArray[0].map(h => String(h).trim());
                const json = sheetDataAsArray.slice(1).map(row => {
                    const obj: { [key: string]: any } = {};
                    headers.forEach((header, index) => {
                        obj[header] = row[index];
                    });
                    return obj;
                });

                const religionMap: { [key: string]: 'ইসলাম' | 'হিন্দু' | 'খ্রিষ্টান' } = {
                    'islam': 'ইসলাম', 'ইসলাম': 'ইসলাম',
                    'hindu': 'হিন্দু', 'হিন্দু ধর্ম': 'হিন্দু',
                    'christian': 'খ্রিষ্টান', 
                    'খ্রিস্টান': 'খ্রিষ্টান', 
                    'খৃষ্টান': 'খ্রিষ্টান'
                };
                const genderMap: { [key: string]: 'পুরুষ' | 'মহিলা' } = {
                    'male': 'পুরুষ', 'm': 'পুরুষ', 'পুরুষ': 'পুরুষ',
                    'female': 'মহিলা', 'f': 'মহিলা', 'মহিলা': 'মহিলা',
                };
                const groupMap: { [key: string]: 'প্রযোজ্য নয়' | 'বিজ্ঞান' | 'মানবিক' } = {
                    'n/a': 'প্রযোজ্য নয়', 'na': 'প্রযোজ্য নয়', 'প্রযোজ্য নয়': 'প্রযোজ্য নয়', 'প্রযোজ্য নয়': 'প্রযোজ্য নয়', 'not applicable': 'প্রযোজ্য নয়',
                    'science': 'বিজ্ঞান', 'বিজ্ঞান': 'বিজ্ঞান',
                    'humanities': 'মানবিক', 'arts': 'মানবিক', 'মানবিক': 'মানবিক',
                };
                
                const studentsToUpload = json.map((row: any): Partial<Omit<Student, 'id' | 'createdAt' | 'updatedAt'>> => {
                    const religionExcel = String(row['ধর্ম'] || '').trim().toLowerCase();
                    const genderExcel = String(row['লিঙ্গ'] || '').trim().toLowerCase();
                    const groupExcel = String(row['গ্রুপ'] || '').trim().toLowerCase();

                    const dobValue = row['জন্ম তারিখ'];
                    let formattedDob = '';
                    if (dobValue) {
                        if (dobValue instanceof Date && !isNaN(dobValue.getTime())) {
                            formattedDob = format(dobValue, 'MM/dd/yyyy');
                        } else {
                            const parsedDate = new Date(dobValue);
                            if (!isNaN(parsedDate.getTime())) {
                                formattedDob = format(parsedDate, 'MM/dd/yyyy');
                            } else {
                                formattedDob = String(dobValue);
                            }
                        }
                    }
                    
                    return {
                        roll: String(row['রোল'] || ''),
                        class: String(row['শ্রেণি'] || ''),
                        name_bn: String(row['নাম (বাংলা)'] || ''),
                        name_en: String(row['নাম (ইংরেজি)'] || ''),
                        f_name_bn: String(row['পিতার নাম (বাংলা)'] || ''),
                        f_name_en: String(row['পিতার নাম (ইংরেজি)'] || ''),
                        m_name_bn: String(row['মাতার নাম (বাংলা)'] || ''),
                        m_name_en: String(row['মাতার নাম (ইংরেজি)'] || ''),
                        dob: formattedDob,
                        brn: String(row['জন্ম নিবন্ধন নম্বর'] || ''),
                        mobile: String(row['মোবাইল'] || '').replace(/\s+/g, ''),
                        s_mobile: String(row['শিক্ষার্থীর মোবাইল নম্বর'] || '').replace(/\s+/g, ''),
                        f_nid: String(row['পিতার NID'] || ''),
                        m_nid: String(row['মাতার NID'] || ''),
                        gender: genderMap[genderExcel],
                        religion: religionMap[religionExcel],
                        group: groupMap[groupExcel] || 'প্রযোজ্য নয়',
                        cur_addr: {
                            vill: String(row['বর্তমান গ্রাম'] || ''),
                            uni: String(row['বর্তমান ইউনিয়ন'] || ''),
                            post: String(row['বর্তমান ডাকঘর'] || ''),
                            upz: String(row['বর্তমান উপজেলা'] || ''),
                            dist: String(row['বর্তমান জেলা'] || ''),
                        },
                        per_addr: {
                            vill: String(row['স্থায়ী গ্রাম'] || row['বর্তমান গ্রাম'] || ''),
                            uni: String(row['স্থায়ী ইউনিয়ন'] || row['বর্তমান ইউনিয়ন'] || ''),
                            post: String(row['স্থায়ী ডাকঘর'] || row['বর্তমান ডাকঘর'] || ''),
                            upz: String(row['স্থায়ী উপজেলা'] || row['বর্তমান উপজেলা'] || ''),
                            dist: String(row['স্থায়ী জেলা'] || row['বর্তমান জেলা'] || ''),
                        },
                        photo: studentPhotoPlaceholder,
                    }
                });

                const validatedStudents: Omit<Student, 'id' | 'createdAt' | 'updatedAt'>[] = [];
                const errors: { row: number; issues: string[] }[] = [];
                
                const friendlyFieldNames: { [key: string]: string } = {
                    'roll': 'রোল', 'class': 'শ্রেণি', 'name_bn': 'নাম (বাংলা)', 'name_en': 'নাম (ইংরেজি)',
                    'f_name_bn': 'পিতার নাম (বাংলা)', 'f_name_en': 'পিতার নাম (ইংরেজি)', 'm_name_bn': 'মাতার নাম (বাংলা)',
                    'm_name_en': 'মাতার নাম (ইংরেজি)', 'dob': 'জন্ম তারিখ', 'mobile': 'মোবাইল', 'gender': 'লিঙ্গ',
                    'religion': 'ধর্ম', 'group': 'গ্রুপ', 'cur_addr.vill': 'বর্তমান গ্রাম', 'cur_addr.uni': 'বর্তমান ইউনিয়ন',
                    'cur_addr.post': 'বর্তমান ডাকঘর', 'cur_addr.upz': 'বর্তমান উপজেলা', 'cur_addr.dist': 'বর্তমান জেলা',
                    'per_addr.vill': 'স্থায়ী গ্রাম', 'per_addr.uni': 'স্থায়ী ইউনিয়ন', 'per_addr.post': 'স্থায়ী ডাকঘর',
                    'per_addr.upz': 'স্থায়ী উপজেলা', 'per_addr.dist': 'স্থায়ী জেলা',
                };


                studentsToUpload.forEach((student, index) => {
                    const result = studentSchema.safeParse(student);
                    if (result.success) {
                        validatedStudents.push(result.data as any);
                    } else {
                        const formattedIssues = result.error.issues.map(issue => {
                            const path = issue.path.join('.');
                            const fieldName = friendlyFieldNames[path] || path;
                            return `${fieldName}: ${issue.message}`;
                        });
                        errors.push({ row: index + 2, issues: formattedIssues });
                    }
                });

                if (errors.length > 0) {
                    toast({
                        variant: 'destructive',
                        title: `ফাইল ভ্যালিডেশনে ${errors.length}টি সারিতে সমস্যা পাওয়া গেছে`,
                        description: (
                          <div className="max-h-60 overflow-y-auto text-xs">
                            <p className="font-semibold mb-2">প্রথম কয়েকটি সারির ভুলের তালিকা:</p>
                            <ul className="space-y-2">
                              {errors.slice(0, 5).map((err) => (
                                <li key={err.row} className="border-t pt-1">
                                  <span className="font-bold">সারি #{err.row}</span>
                                  <ul className="list-disc list-inside pl-3">
                                    {err.issues.map((issue, i) => <li key={i}>{issue}</li>)}
                                  </ul>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ),
                        duration: 20000,
                    });
                    return;
                }

                if (validatedStudents.length === 0) {
                    toast({
                        variant: 'destructive',
                        title: 'কোনো সঠিক তথ্য পাওয়া যায়নি',
                        description: 'আপনার এক্সেল ফাইলটি সঠিক ফরম্যাটে আছে কিনা এবং তাতে ডেটা আছে কিনা তা পরীক্ষা করুন।',
                    });
                    return;
                }
                
                setParsedStudents(validatedStudents);
                setIsExcelUploadDialogOpen(true);

            } catch (error) {
                console.error(error);
                toast({
                    variant: 'destructive',
                    title: 'ফাইল পড়তে সমস্যা',
                    description: 'ফাইলটি পড়তে একটি সমস্যা হয়েছে। ফাইলটি কি একটি সঠিক এক্সেল ফাইল?',
                });
            } finally {
                if(e.target) e.target.value = '';
            }
        };
        reader.readAsBinaryString(file);
    }
  };

  const handleConfirmUpload = () => {
    if (!firestore || parsedStudents.length === 0) return;

    setIsUploading(true);
    const batch = writeBatch(firestore);

    const studentBatchData: any[] = [];
    parsedStudents.forEach((studentData) => {
        const year = new Date().getFullYear().toString().slice(-2);
        const paddedClass = String(studentData.class).padStart(2, '0');
        const paddedRoll = String(studentData.roll).padStart(3, '0');
        const customId = `${year}${paddedClass}${paddedRoll}`;
        const studentDocRef = doc(firestore, 'students', customId);

        const dataToSet = {
            ...studentData,
            id: customId,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        };
        batch.set(studentDocRef, dataToSet);
        studentBatchData.push(dataToSet);
    });

    batch.commit()
    .then(() => {
        setUploadVersion(v => v + 1);
        toast({
            title: 'সফলভাবে আপলোড হয়েছে',
            description: `${parsedStudents.length} জন শিক্ষার্থীর তথ্য সফলভাবে যোগ করা হয়েছে।`,
        });
    })
    .catch((serverError) => {
        const permissionError = new FirestorePermissionError({
          path: '/students', // Representative path for a batch write
          operation: 'write',
          requestResourceData: { note: `Batch creating ${parsedStudents.length} students.`, sample: studentBatchData[0] },
        });
        errorEmitter.emit('permission-error', permissionError);
    })
    .finally(() => {
        setIsUploading(false);
        setIsExcelUploadDialogOpen(false);
        setParsedStudents([]);
    });
  };

  const handleDownloadPdf = async () => {
    // Dynamically import jspdf and jspdf-autotable to ensure they only run on the client
    const { default: jsPDF } = await import('jspdf');
    const { default: autoTable } = await import('jspdf-autotable');

    const doc = new jsPDF();
    
    doc.text("Student List", 14, 16);

    // Note: Bengali characters will not render correctly without embedding a compatible font.
    // This requires a base64 encoded font file which cannot be added here.
    // As a workaround, we are using the English data for the PDF.
    const tableColumn = ["ID", "Roll", "Class", "Name (EN)", "Father's Name (EN)", "Mobile"];
    const tableRows: (string | null | undefined)[][] = [];

    filteredStudents.forEach(student => {
      const studentData = [
        student.id,
        student.roll,
        student.class,
        student.name_en,
        student.f_name_en,
        student.mobile,
      ];
      tableRows.push(studentData);
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 20,
    });
    
    doc.save(`student-list-${selectedClassFilter === 'all' ? 'all-classes' : 'class-'+selectedClassFilter}.pdf`);
    
    toast({
      title: 'PDF ডাউনলোড হচ্ছে',
      description: `শিক্ষার্থীদের তালিকা (ইংরেজি) ডাউনলোড করা হচ্ছে।`,
    });
  };

  const handleDownloadSample = () => {
      const headers = ['রোল', 'শ্রেণি', 'নাম (বাংলা)', 'নাম (ইংরেজি)', 'পিতার নাম (বাংলা)', 'পিতার নাম (ইংরেজি)', 'মাতার নাম (বাংলা)', 'মাতার নাম (ইংরেজি)', 'জন্ম তারিখ', 'জন্ম নিবন্ধন নম্বর', 'মোবাইল', 'শিক্ষার্থীর মোবাইল নম্বর', 'পিতার NID', 'মাতার NID', 'লিঙ্গ', 'ধর্ম', 'গ্রুপ', 'বর্তমান গ্রাম', 'বর্তমান ইউনিয়ন', 'বর্তমান ডাকঘর', 'বর্তমান উপজেলা', 'বর্তমান জেলা', 'স্থায়ী গ্রাম', 'স্থায়ী ইউনিয়ন', 'স্থায়ী ডাকঘর', 'স্থায়ী উপজেলা', 'স্থায়ী জেলা'];
      const ws = XLSX.utils.json_to_sheet([{}], { header: headers });
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "ছাত্র তালিকা");
      XLSX.writeFile(wb, "student_upload_sample.xlsx");
  };

  const filteredStudents = useMemo(() => {
    if (selectedClassFilter === 'all') {
      return students;
    }
    return students?.filter(s => s.class === selectedClassFilter);
  }, [students, selectedClassFilter]);
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-headline text-3xl font-bold text-primary">নতুন শিক্ষার্থী যোগ</h2>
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
                                    <Image src={photoPreview} alt="Student" layout="fill" objectFit="cover" className="rounded-lg" data-ai-hint="student portrait" />
                                ) : (
                                   <div className='flex flex-col items-center gap-2 text-muted-foreground'>
                                     <UserIcon className="w-8 h-8" />
                                     <span className="text-xs text-center">ছবি প্রিভিউ</span>
                                   </div>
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
                                <p className="text-2xl font-bold font-mono tracking-widest text-primary">{generatedId || 'রোল ও শ্রেণি পূরণ করুন'}</p>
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
                                        <SelectItem value="6">ষষ্ঠ</SelectItem>
                                        <SelectItem value="7">সপ্তম</SelectItem>
                                        <SelectItem value="8">অষ্টম</SelectItem>
                                        <SelectItem value="9">নবম</SelectItem>
                                        <SelectItem value="10">দশম</SelectItem>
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
                         <FormField control={form.control} name="brn" render={({ field }) => (
                            <FormItem><FormLabel>জন্ম নিবন্ধন নম্বর</FormLabel><FormControl><Input placeholder="জন্ম নিবন্ধন নম্বর" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="mobile" render={({ field }) => (
                            <FormItem><FormLabel>মোবাইল নম্বর (অভিভাবক)</FormLabel><FormControl><Input placeholder="অভিভাবকের মোবাইল নম্বর" {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={form.control} name="s_mobile" render={({ field }) => (
                            <FormItem><FormLabel>শিক্ষার্থীর মোবাইল নম্বর</FormLabel><FormControl><Input placeholder="শিক্ষার্থীর মোবাইল (ঐচ্ছিক)" {...field} /></FormControl><FormMessage /></FormItem>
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
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  তথ্য সেভ করুন
                </Button>
            </div>
        </form>
      </Form>
      
      {/* Edit Student Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={(isOpen) => {
            setIsEditDialogOpen(isOpen);
            if (!isOpen) {
                setEditPhotoPreview(null);
                setEditingStudent(null);
            }
        }}>
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>শিক্ষার্থীর তথ্য সম্পাদনা করুন</DialogTitle>
            <DialogDescription>
              {editingStudent?.name_bn}-এর তথ্য পরিবর্তন করুন এবং সেভ করুন।
            </DialogDescription>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(handleUpdateStudent)} className="space-y-4 max-h-[70vh] overflow-y-auto pr-6 pl-2">
                 <div className="flex flex-col items-center gap-4 py-4">
                    <div className="relative w-32 h-32 rounded-lg border-2 border-dashed bg-muted flex items-center justify-center">
                        {editPhotoPreview ? (
                            <Image src={editPhotoPreview} alt="Student" layout="fill" objectFit="cover" className="rounded-lg" data-ai-hint="student portrait" />
                        ) : (
                            <div className='flex flex-col items-center gap-2 text-muted-foreground'>
                                <UserIcon className="w-8 h-8" />
                                <span className="text-xs text-center">ছবি প্রিভিউ</span>
                            </div>
                        )}
                    </div>
                    <Button type="button" size="sm" variant="outline" asChild>
                        <label htmlFor="edit-photo-upload" className="cursor-pointer">
                        <UserPlus className="mr-2 h-4 w-4" /> ছবি পরিবর্তন
                        </label>
                    </Button>
                    <Input id="edit-photo-upload" type="file" className="hidden" accept="image/*" onChange={handleEditPhotoChange} />
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <FormField control={editForm.control} name="roll" render={({ field }) => (
                        <FormItem><FormLabel>রোল নং</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField control={editForm.control} name="class" render={({ field }) => (
                        <FormItem>
                            <FormLabel>শ্রেণি</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                <SelectContent>
                                    <SelectItem value="6">ষষ্ঠ</SelectItem>
                                    <SelectItem value="7">সপ্তম</SelectItem>
                                    <SelectItem value="8">অষ্টম</SelectItem>
                                    <SelectItem value="9">নবম</SelectItem>
                                    <SelectItem value="10">দশম</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}/>
                     <FormField control={editForm.control} name="name_bn" render={({ field }) => (
                        <FormItem><FormLabel>নাম (বাংলায়)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField control={editForm.control} name="name_en" render={({ field }) => (
                        <FormItem><FormLabel>নাম (ইংরেজিতে)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField control={editForm.control} name="f_name_bn" render={({ field }) => (
                        <FormItem><FormLabel>পিতার নাম (বাংলায়)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                     <FormField control={editForm.control} name="f_name_en" render={({ field }) => (
                        <FormItem><FormLabel>পিতার নাম (ইংরেজিতে)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                     <FormField control={editForm.control} name="m_name_bn" render={({ field }) => (
                        <FormItem><FormLabel>মাতার নাম (বাংলায়)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                     <FormField control={editForm.control} name="m_name_en" render={({ field }) => (
                        <FormItem><FormLabel>মাতার নাম (ইংরেজিতে)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField control={editForm.control} name="dob" render={({ field }) => (
                          <FormItem>
                            <FormLabel>জন্ম তারিখ</FormLabel>
                            <FormControl><DatePicker value={field.value} onChange={field.onChange} /></FormControl>
                            <FormMessage />
                          </FormItem>
                    )}/>
                     <FormField control={editForm.control} name="brn" render={({ field }) => (
                        <FormItem><FormLabel>জন্ম নিবন্ধন</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField control={editForm.control} name="mobile" render={({ field }) => (
                        <FormItem><FormLabel>মোবাইল (অভিভাবক)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField control={editForm.control} name="s_mobile" render={({ field }) => (
                        <FormItem><FormLabel>শিক্ষার্থীর মোবাইল</FormLabel><FormControl><Input placeholder="ঐচ্ছিক" {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField control={editForm.control} name="f_nid" render={({ field }) => (
                        <FormItem><FormLabel>পিতার NID</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField control={editForm.control} name="m_nid" render={({ field }) => (
                        <FormItem><FormLabel>মাতার NID</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField control={editForm.control} name="gender" render={({ field }) => (
                        <FormItem className="space-y-3 pt-2"><FormLabel>লিঙ্গ</FormLabel><FormControl><RadioGroup onValueChange={field.onChange} value={field.value} className="flex items-center space-x-4">
                        <FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="পুরুষ" /></FormControl><FormLabel className="font-normal">পুরুষ</FormLabel></FormItem>
                        <FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="মহিলা" /></FormControl><FormLabel className="font-normal">মহিলা</FormLabel></FormItem>
                        </RadioGroup></FormControl><FormMessage /></FormItem>
                    )}/>
                    <FormField control={editForm.control} name="religion" render={({ field }) => (
                        <FormItem><FormLabel>ধর্ম</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="ধর্ম নির্বাচন করুন" /></SelectTrigger></FormControl><SelectContent>
                            <SelectItem value="ইসলাম">ইসলাম</SelectItem>
                            <SelectItem value="হিন্দু">হিন্দু</SelectItem>
                            <SelectItem value="খ্রিষ্টান">খ্রিষ্টান</SelectItem>
                        </SelectContent></Select><FormMessage /></FormItem>
                    )}/>
                    <FormField control={editForm.control} name="group" render={({ field }) => (
                        <FormItem><FormLabel>গ্রুপ</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="গ্রুপ নির্বাচন করুন" /></SelectTrigger></FormControl><SelectContent>
                            <SelectItem value="প্রযোজ্য নয়">প্রযোজ্য নয়</SelectItem>
                            <SelectItem value="বিজ্ঞান">বিজ্ঞান</SelectItem>
                            <SelectItem value="মানবিক">মানবিক</SelectItem>
                        </SelectContent></Select><FormMessage /></FormItem>
                    )}/>
                </div>
                 <div className="space-y-4 pt-4 border-t">
                    <div>
                        <h4 className="font-semibold mb-2">বর্তমান ঠিকানা</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 border p-4 rounded-md">
                            <FormField control={editForm.control} name="cur_addr.vill" render={({ field }) => (
                                <FormItem><FormLabel>গ্রাম/ওয়ার্ড</FormLabel><FormControl><Input placeholder="গ্রাম/ওয়ার্ড" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={editForm.control} name="cur_addr.uni" render={({ field }) => (
                                <FormItem><FormLabel>ইউনিয়ন/পৌরসভা</FormLabel><FormControl><Input placeholder="ইউনিয়ন/পৌরসভা" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={editForm.control} name="cur_addr.post" render={({ field }) => (
                                <FormItem><FormLabel>ডাকঘর</FormLabel><FormControl><Input placeholder="ডাকঘর" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={editForm.control} name="cur_addr.upz" render={({ field }) => (
                                <FormItem><FormLabel>উপজেলা</FormLabel><FormControl><Input placeholder="উপজেলা" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={editForm.control} name="cur_addr.dist" render={({ field }) => (
                                <FormItem><FormLabel>জেলা</FormLabel><FormControl><Input placeholder="জেলা" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                        </div>
                    </div>
                    
                    <div>
                        <h4 className="font-semibold mb-2">স্থায়ী ঠিকানা</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 border p-4 rounded-md">
                            <FormField control={editForm.control} name="per_addr.vill" render={({ field }) => (
                                <FormItem><FormLabel>গ্রাম/ওয়ার্ড</FormLabel><FormControl><Input placeholder="গ্রাম/ওয়ার্ড" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={editForm.control} name="per_addr.uni" render={({ field }) => (
                                <FormItem><FormLabel>ইউনিয়ন/পৌরসভা</FormLabel><FormControl><Input placeholder="ইউনিয়ন/পৌরসভা" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={editForm.control} name="per_addr.post" render={({ field }) => (
                                <FormItem><FormLabel>ডাকঘর</FormLabel><FormControl><Input placeholder="ডাকঘর" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={editForm.control} name="per_addr.upz" render={({ field }) => (
                                <FormItem><FormLabel>উপজেলা</FormLabel><FormControl><Input placeholder="উপজেলা" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={editForm.control} name="per_addr.dist" render={({ field }) => (
                                <FormItem><FormLabel>জেলা</FormLabel><FormControl><Input placeholder="জেলা" {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                        </div>
                    </div>
                </div>
                 <DialogFooter className="pt-4">
                    <DialogClose asChild>
                      <Button type="button" variant="secondary">বাতিল</Button>
                    </DialogClose>
                    <Button type="submit" disabled={editForm.formState.isSubmitting}>
                      {editForm.formState.isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                      আপডেট করুন
                    </Button>
                </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Excel Upload Confirmation Dialog */}
       <Dialog open={isExcelUploadDialogOpen} onOpenChange={setIsExcelUploadDialogOpen}>
          <DialogContent className="sm:max-w-4xl">
              <DialogHeader>
                  <DialogTitle>শিক্ষার্থী আপলোড নিশ্চিতকরণ</DialogTitle>
                  <DialogDescription>
                      নিচে দেখানো {parsedStudents.length} জন শিক্ষার্থীর তথ্য আপলোড করা হবে। অনুগ্রহ করে নিশ্চিত করুন।
                  </DialogDescription>
              </DialogHeader>
              <div className="max-h-[60vh] overflow-y-auto">
                  <Table>
                      <TableHeader>
                          <TableRow>
                              <TableHead>রোল</TableHead>
                              <TableHead>নাম (বাংলা)</TableHead>
                              <TableHead>শ্রেণি</TableHead>
                              <TableHead>পিতার নাম</TableHead>
                              <TableHead>মোবাইল</TableHead>
                          </TableRow>
                      </TableHeader>
                      <TableBody>
                          {parsedStudents.map((student, index) => (
                              <TableRow key={index}>
                                  <TableCell>{student.roll}</TableCell>
                                  <TableCell>{student.name_bn}</TableCell>
                                  <TableCell>{student.class}</TableCell>
                                  <TableCell>{student.f_name_bn}</TableCell>
                                  <TableCell>{student.mobile}</TableCell>
                              </TableRow>
                          ))}
                      </TableBody>
                  </Table>
              </div>
              <DialogFooter>
                  <Button variant="outline" onClick={() => setIsExcelUploadDialogOpen(false)}>বাতিল</Button>
                  <Button onClick={handleConfirmUpload} disabled={isUploading}>
                      {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      আপলোড নিশ্চিত করুন
                  </Button>
              </DialogFooter>
          </DialogContent>
      </Dialog>

      <div className="mt-12">
        <Card>
            <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between">
                <div>
                  <CardTitle className="flex items-center"><List className="mr-2"/> সকল শিক্ষার্থীর তালিকা</CardTitle>
                  <CardDescription>এখানে সকল শিক্ষার্থীর তথ্য দেখুন, সম্পাদনা বা বাতিল করুন।</CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-4 md:mt-0">
                    <Select value={selectedClassFilter} onValueChange={setSelectedClassFilter}>
                        <SelectTrigger className="w-full md:w-[180px]">
                            <SelectValue placeholder="শ্রেণি ফিল্টার" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">সকল শ্রেণি</SelectItem>
                            <SelectItem value="6">ষষ্ঠ</SelectItem>
                            <SelectItem value="7">সপ্তম</SelectItem>
                            <SelectItem value="8">অষ্টম</SelectItem>
                            <SelectItem value="9">নবম</SelectItem>
                            <SelectItem value="10">দশম</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button variant="outline" onClick={handleDownloadPdf} disabled={!filteredStudents || filteredStudents.length === 0}>
                        <Download className="mr-2 h-4 w-4"/> PDF ডাউনলোড
                    </Button>
                     <Button variant="outline" asChild>
                        <label htmlFor="excel-upload" className="cursor-pointer">
                            <FileUp className="mr-2 h-4 w-4"/> Excel আপলোড
                        </label>
                    </Button>
                    <Input id="excel-upload" type="file" className="hidden" accept=".xlsx, .xls" onChange={handleExcelFileChange} />
                    <Button variant="link" onClick={handleDownloadSample} className="p-0 h-auto">নমুনা ফাইল</Button>
                </div>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="whitespace-nowrap">ছাত্র আইডি</TableHead>
                            <TableHead className="whitespace-nowrap">ছবি</TableHead>
                            <TableHead className="whitespace-nowrap">রোল</TableHead>
                            <TableHead className="whitespace-nowrap">শ্রেণি</TableHead>
                            <TableHead className="whitespace-nowrap">নাম (বাংলায়)</TableHead>
                            <TableHead className="whitespace-nowrap">নাম (ইংরেজিতে)</TableHead>
                            <TableHead className="whitespace-nowrap">পিতার নাম (বাংলায়)</TableHead>
                            <TableHead className="whitespace-nowrap">পিতার নাম (ইংরেজিতে)</TableHead>
                            <TableHead className="whitespace-nowrap">মাতার নাম (বাংলায়)</TableHead>
                            <TableHead className="whitespace-nowrap">মাতার নাম (ইংরেজিতে)</TableHead>
                            <TableHead className="whitespace-nowrap">জন্ম তারিখ</TableHead>
                            <TableHead className="whitespace-nowrap">জন্ম নিবন্ধন নম্বর</TableHead>
                            <TableHead className="whitespace-nowrap">অভিভাবকের মোবাইল</TableHead>
                            <TableHead className="whitespace-nowrap">শিক্ষার্থীর মোবাইল</TableHead>
                            <TableHead className="whitespace-nowrap">পিতার NID</TableHead>
                            <TableHead className="whitespace-nowrap">মাতার NID</TableHead>
                            <TableHead className="whitespace-nowrap">লিঙ্গ</TableHead>
                            <TableHead className="whitespace-nowrap">ধর্ম</TableHead>
                            <TableHead className="whitespace-nowrap">গ্রুপ</TableHead>
                            <TableHead className="whitespace-nowrap">বর্তমান গ্রাম/ওয়ার্ড</TableHead>
                            <TableHead className="whitespace-nowrap">বর্তমান ইউনিয়ন/পৌরসভা</TableHead>
                            <TableHead className="whitespace-nowrap">বর্তমান ডাকঘর</TableHead>
                            <TableHead className="whitespace-nowrap">বর্তমান উপজেলা</TableHead>
                            <TableHead className="whitespace-nowrap">বর্তমান জেলা</TableHead>
                            <TableHead className="whitespace-nowrap">স্থায়ী গ্রাম/ওয়ার্ড</TableHead>
                            <TableHead className="whitespace-nowrap">স্থায়ী ইউনিয়ন/পৌরসভা</TableHead>
                            <TableHead className="whitespace-nowrap">স্থায়ী ডাকঘর</TableHead>
                            <TableHead className="whitespace-nowrap">স্থায়ী উপজেলা</TableHead>
                            <TableHead className="whitespace-nowrap">স্থায়ী জেলা</TableHead>
                            <TableHead className="text-right whitespace-nowrap">অ্যাকশন</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loadingStudents && (
                          <TableRow>
                            <TableCell colSpan={30} className="h-24 text-center">
                              <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                            </TableCell>
                          </TableRow>
                        )}
                        {!loadingStudents && filteredStudents?.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={30} className="h-24 text-center text-muted-foreground">
                                কোনো শিক্ষার্থীর তথ্য পাওয়া যায়নি। নতুন শিক্ষার্থী যোগ করুন।
                            </TableCell>
                          </TableRow>
                        )}
                        {!loadingStudents && filteredStudents && filteredStudents.map((student: Student) => (
                            <TableRow key={student.id}>
                                <TableCell className="whitespace-nowrap font-mono">{student.id}</TableCell>
                                <TableCell>
                                <Image src={student.photo || studentPhotoPlaceholder} alt={student.name_bn} width={40} height={40} className="rounded-md object-cover" data-ai-hint="student portrait" />
                                </TableCell>
                                <TableCell className="whitespace-nowrap">{student.roll}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.class}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.name_bn}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.name_en}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.f_name_bn}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.f_name_en}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.m_name_bn}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.m_name_en}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.dob}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.brn}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.mobile}</TableCell>
                                <TableCell className="whitespace-nowrap">{student.s_mobile}</TableCell>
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
                                    {session?.role === 'admin' && (
                                        <>
                                            <Button variant="ghost" size="icon" onClick={() => handleEditClick(student)}>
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
                                                    এই কাজটি ফিরিয়ে আনা যাবে না। এটি ডাটাবেজ থেকে শিক্ষার্থীর সকল তথ্য স্থায়ীভাবে মুছে ফেলবে।
                                                </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                <AlertDialogCancel>বাতিল</AlertDialogCancel>
                                                <AlertDialogAction onClick={() => handleDeleteStudent(student.id)}>
                                                    মুছে ফেলুন
                                                </AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                            </AlertDialog>
                                        </>
                                    )}
                                </div>
                                </TableCell>
                            </TableRow>
                          ))}
                    </TableBody>
                </Table>
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
