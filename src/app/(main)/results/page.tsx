
'use client';

import { useState, useMemo, useEffect } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Save, Edit, Trash2, Printer, FileDown, Search, Award, PencilLine, ChevronDown, Loader2 } from 'lucide-react';
import type { Student, Result, Mark } from '@/lib/types';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useFirestore, useCollection } from '@/firebase';
import { collection, getDocs, query, where, writeBatch, doc, deleteDoc, getDoc, updateDoc } from 'firebase/firestore';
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
  DialogFooter as DialogFooterComponent,
} from "@/components/ui/dialog";
import { useSchoolConfig } from '@/context/school-config-context';
import { format } from 'date-fns';
import { Form } from '@/components/ui/form';
import { useUserSession } from '@/context/user-session-context';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

const subjectTotalMarks: { [key: string]: number } = {
  'বাংলা প্রথম': 100,
  'বাংলা দ্বিতীয়': 50,
  'ইংরেজি প্রথম': 100,
  'ইংরেজি দ্বিতীয়': 50,
  'গণিত': 100,
  'বাংলাদেশ ও বিশ্ব পরিচয়': 100,
  'সাধারন বিজ্ঞান': 100,
  'ধর্ম শিক্ষা': 100,
  'ইসলাম ধর্ম ও নৈতিক শিক্ষা': 100,
  'হিন্দু ধর্ম ও নৈতিক শিক্ষা': 100,
  'খ্রিষ্ট ধর্ম ও নৈতিক শিক্ষা': 100,
  'বৌদ্ধ ধর্ম ও নৈতিক শিক্ষা': 100,
  'কৃষি শিক্ষা': 50,
  'তথ্য ও যোগাযোগ প্রযুক্তি': 25,
  'পদার্থ': 100,
  'রসায়ন': 100,
  'জীব বিজ্ঞান': 100,
  'উচ্চতর গণিত': 100,
  'ইতিহাস ও বিশ্ব সভ্যতা': 100,
  'ভূগোল ও পরিবেশ': 100,
  'পৌরনীতি ও নাগরিকতা': 100,
  'ফিন্যান্স ও ব্যাংকিং': 100,
  'ব্যবসায় উদ্যোগ': 100,
  'হিসাববিজ্ঞান': 100,
  'অর্থনীতি': 100,
  'গার্হস্থ্য বিজ্ঞান': 100,
  'বাংলাদেশের ইতিহাস ও বিশ্বসভ্যতা': 100,
};

const getPassMark = (subjectName: string) => {
    const total = subjectTotalMarks[subjectName] || 100;
    if (total === 100) return 33;
    if (total === 50) return 17;
    if (total === 25) return 8;
    return Math.ceil(total * 0.33);
};

const getGradeAndPoint = (obtainedMarks: number, subjectName: string) => {
    const totalMarksForSubject = subjectTotalMarks[subjectName] || 100;
    const passMark = getPassMark(subjectName);

    if (obtainedMarks < passMark) {
        return { grade: 'F', point: 0.0 };
    }

    const percentage = totalMarksForSubject > 0 ? (obtainedMarks / totalMarksForSubject) * 100 : 0;
    
    if (percentage >= 80) return { grade: 'A+', point: 5.0 };
    if (percentage >= 70) return { grade: 'A', point: 4.0 };
    if (percentage >= 60) return { grade: 'A-', point: 3.5 };
    if (percentage >= 50) return { grade: 'B', point: 3.0 };
    if (percentage >= 40) return { grade: 'C', point: 2.0 };
    
    return { grade: 'D', point: 1.0 };
};

const subjectCodes: { [key: string]: string } = {
  'বাংলা প্রথম': '101',
  'বাংলা দ্বিতীয়': '102',
  'ইংরেজি প্রথম': '107',
  'ইংরেজি দ্বিতীয়': '108',
  'গণিত': '109',
  'ইসলাম ধর্ম ও নৈতিক শিক্ষা': '111',
  'হিন্দু ধর্ম ও নৈতিক শিক্ষা': '112',
  'বৌদ্ধ ধর্ম ও নৈতিক শিক্ষা': '113',
  'খ্রিষ্ট ধর্ম ও নৈতিক শিক্ষা': '114',
  'তথ্য ও যোগাযোগ প্রযুক্তি': '154',
  'কৃষি শিক্ষা': '134',
  'গার্হস্থ্য বিজ্ঞান': '151',
  'পদার্থ': '136',
  'রসায়ন': '137',
  'জীব বিজ্ঞান': '138',
  'উচ্চতর গণিত': '126',
  'বাংলাদেশের ইতিহাস ও বিশ্বসভ্যতা': '153',
  'ইতিহাস ও বিশ্ব সভ্যতা': '153',
  'ভূগোল ও পরিবেশ': '110',
  'পৌরনীতি ও নাগরিকতা': '140',
  'অর্থনীতি': '141',
  'ব্যবসায় উদ্যোগ': '143',
  'হিসাববিজ্ঞান': '146',
  'ফিন্যান্স ও ব্যাংকিং': '152',
  'সাধারন বিজ্ঞান': '127',
  'বাংলাদেশ ও বিশ্ব পরিচয়': '150',
};


// Schemas and Constants
const marksEntrySchema = z.object({
  students: z.array(z.object({
    id: z.string(),
    roll: z.string(),
    name: z.string(),
    written: z.coerce.number().optional(),
    mcq: z.coerce.number().optional(),
    practical: z.coerce.number().optional(),
  }))
});

const editResultSchema = z.object({
  subjects: z.array(z.object({
    name: z.string(),
    written: z.coerce.number().optional(),
    mcq: z.coerce.number().optional(),
    practical: z.coerce.number().optional(),
  }))
});

type MarksEntryFormData = z.infer<typeof marksEntrySchema>;
type EditResultFormData = z.infer<typeof editResultSchema>;

const classOptions = [
    { value: '6', label: 'ষষ্ঠ' },
    { value: '7', label: 'সপ্তম' },
    { value: '8', label: 'অষ্টম' },
    { value: '9', label: 'নবম' },
    { value: '10', 'label': 'দশম' },
];
  
const juniorClasses = ['6', '7', '8'];
const seniorClasses = ['9', '10'];

const examOptions = ['অর্ধ-বার্ষিক পরীক্ষা', 'বার্ষিক পরীক্ষা', 'প্রাক-নির্বাচনী পরীক্ষা', 'নির্বাচনী পরীক্ষা'];

const subjects = {
  junior: [
    'বাংলা প্রথম',
    'বাংলা দ্বিতীয়',
    'ইংরেজি প্রথম',
    'ইংরেজি দ্বিতীয়',
    'গণিত',
    'বাংলাদেশ ও বিশ্ব পরিচয়',
    'সাধারন বিজ্ঞান',
    'ধর্ম শিক্ষা',
    'কৃষি শিক্ষা',
    'তথ্য ও যোগাযোগ প্রযুক্তি'
  ],
  commonSenior: [
    'বাংলা প্রথম',
    'বাংলা দ্বিতীয়',
    'ইংরেজি প্রথম',
    'ইংরেজি দ্বিতীয়',
    'গণিত',
    'ধর্ম শিক্ষা',
    'তথ্য ও যোগাযোগ প্রযুক্তি',
  ],
  science: [
    'বাংলাদেশ ও বিশ্ব পরিচয়',
    'পদার্থ',
    'রসায়ন',
    'জীব বিজ্ঞান',
    'উচ্চতর গণিত',
  ],
  humanities: [
    'সাধারন বিজ্ঞান',
    'ইতিহাস ও বিশ্ব সভ্যতা',
    'ভূগোল ও পরিবেশ',
    'পৌরনীতি ও নাগরিকতা',
    'কৃষি শিক্ষা',
  ],
};


// Custom subject selector component to handle long lists
function SubjectSelector({ value, onValueChange, subjects, placeholder, disabled = false }: { value: string; onValueChange: (value: string) => void; subjects: string[]; placeholder: string; disabled?: boolean; }) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
          disabled={disabled}
        >
          {value ? subjects.find((s) => s === value) || placeholder : placeholder}
          <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
        <ScrollArea className="h-72">
           <div className="p-1">
            {subjects.map((subject) => (
                <Button
                    key={subject}
                    variant="ghost"
                    className="w-full justify-start text-left h-auto py-2"
                    onClick={() => {
                        onValueChange(subject);
                        setOpen(false);
                    }}
                >
                    {subject}
                </Button>
            ))}
           </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}

// Sub-components for each tab

function MarksEntryJunior() {
  const { toast } = useToast();
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedExam, setSelectedExam] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [studentMasterList, setStudentMasterList] = useState<Student[]>([]);
  const firestore = useFirestore();

  const { control, handleSubmit, reset } = useForm<MarksEntryFormData>({
    resolver: zodResolver(marksEntrySchema),
    defaultValues: { students: [] },
  });
  const { fields, replace } = useFieldArray({ control, name: 'students' });

  const handleLoadStudents = async () => {
    if (!selectedClass || !selectedSubject || !selectedExam) {
      toast({ variant: 'destructive', title: 'ত্রুটি', description: 'অনুগ্রহ করে শ্রেণি, পরীক্ষা ও বিষয় নির্বাচন করুন।' });
      return;
    }
    if (!firestore) return;
    setIsLoading(true);
    replace([]);

    try {
        // Fetch students
        const studentQuery = query(collection(firestore, 'students'), where('class', '==', selectedClass));
        const studentSnapshot = await getDocs(studentQuery);
        const students = studentSnapshot.docs.map(doc => ({ ...doc.data() as Student, id: doc.id })).sort((a, b) => parseInt(a.roll) - parseInt(b.roll));
        setStudentMasterList(students);

        // Fetch existing results to pre-fill
        const resultsQuery = query(collection(firestore, 'results'), where('classId', '==', selectedClass), where('examType', '==', selectedExam));
        const resultsSnapshot = await getDocs(resultsQuery);
        const existingResults = resultsSnapshot.docs.map(doc => doc.data() as Result);
        const resultsMap = new Map(existingResults.map(res => [res.studentId, res]));
        
        const studentsForForm = students.map(s => {
            const existingResult = resultsMap.get(s.id);
            const existingMarks = existingResult?.subjects?.[selectedSubject];
            return {
                id: s.id,
                roll: s.roll,
                name: s.name_bn,
                written: existingMarks?.written ?? '',
                mcq: existingMarks?.mcq ?? ''
            };
        });
        replace(studentsForForm as any);

        if(students.length === 0) {
           toast({title: 'কোনো শিক্ষার্থী পাওয়া যায়নি', description: 'এই শ্রেণির জন্য ডাটাবেজে কোনো শিক্ষার্থী নেই।'})
        } else {
            toast({title: 'শিক্ষার্থী লোড হয়েছে', description: `${students.length} জন শিক্ষার্থী পাওয়া গেছে।`});
        }
    } catch(e) {
        console.error(e);
        toast({variant: 'destructive', title: 'ত্রুটি', description: 'শিক্ষার্থী লোড করা সম্ভব হয়নি।'});
    } finally {
        setIsLoading(false);
    }
  };

  const onSubmit = (data: MarksEntryFormData) => {
    if (!firestore) return;
    const batch = writeBatch(firestore);

    data.students.forEach(student => {
        const resultId = `${selectedExam}_${student.id}`;
        const docRef = doc(firestore, 'results', resultId);
        
        const written = student.written || 0;
        const mcq = student.mcq || 0;
        const total = written + mcq;
        const { grade, point } = getGradeAndPoint(total, selectedSubject);

        const subjectData = { written, mcq, total, grade, point };
        
        const studentInfo = studentMasterList.find(s => s.id === student.id);
        
        const docData = {
            studentId: student.id,
            classId: selectedClass,
            roll: student.roll,
            studentName: student.name,
            examType: selectedExam,
            group: studentInfo?.group || 'প্রযোজ্য নয়',
            subjects: {
                [selectedSubject]: subjectData
            }
        };
        batch.set(docRef, docData, { merge: true });
    });

    batch.commit()
      .then(() => {
          toast({ title: 'ফলাফল সেভ হয়েছে', description: `${selectedClass} শ্রেণির ${selectedSubject} বিষয়ের নম্বর সফলভাবে ডাটাবেজে সেভ করা হয়েছে।` });
      })
      .catch((serverError) => {
          const permissionError = new FirestorePermissionError({
            path: '/results',
            operation: 'write',
            requestResourceData: { note: `Batch writing results for class ${selectedClass}, exam ${selectedExam}, subject ${selectedSubject}` },
          });
          errorEmitter.emit('permission-error', permissionError);
      });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>নম্বর ইনপুট (ষষ্ঠ - অষ্টম)</CardTitle>
        <CardDescription>শ্রেণি, পরীক্ষা ও বিষয় নির্বাচন করে শিক্ষার্থীদের নম্বর ইনপুট দিন।</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <Select onValueChange={setSelectedClass} value={selectedClass}>
            <SelectTrigger><SelectValue placeholder="শ্রেণি নির্বাচন করুন" /></SelectTrigger>
            <SelectContent>
              {juniorClasses.map(c => <SelectItem key={c} value={c}>{classOptions.find(o => o.value === c)?.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select onValueChange={setSelectedExam} value={selectedExam}>
            <SelectTrigger><SelectValue placeholder="পরীক্ষা নির্বাচন করুন" /></SelectTrigger>
            <SelectContent>
              {examOptions.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}
            </SelectContent>
          </Select>
          <SubjectSelector
            value={selectedSubject}
            onValueChange={setSelectedSubject}
            subjects={subjects.junior}
            placeholder="বিষয় নির্বাচন করুন"
          />
          <Button onClick={handleLoadStudents} disabled={isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Search className="mr-2"/>}
            শিক্ষার্থী খুঁজুন
          </Button>
        </div>
        
        {isLoading && <div className="flex justify-center items-center h-40"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}

        {!isLoading && fields.length > 0 && (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
             <div className="overflow-x-auto rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>রোল</TableHead>
                      <TableHead>শিক্ষার্থীর নাম</TableHead>
                      <TableHead>লিখিত</TableHead>
                      <TableHead>বহুনির্বাচনী</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fields.map((field, index) => (
                      <TableRow key={field.id}>
                        <TableCell>{field.roll}</TableCell>
                        <TableCell>{field.name}</TableCell>
                        <TableCell><Controller render={({field: cField}) => <Input type="number" placeholder="নম্বর" {...cField} />} name={`students.${index}.written`} control={control} /></TableCell>
                        <TableCell><Controller render={({field: cField}) => <Input type="number" placeholder="নম্বর" {...cField} />} name={`students.${index}.mcq`} control={control} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
             </div>
             <div className="flex justify-end">
                <Button type="submit"><Save className="mr-2" /> ফলাফল সেভ করুন</Button>
             </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

function MarksEntrySenior() {
  const { toast } = useToast();
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedExam, setSelectedExam] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [studentMasterList, setStudentMasterList] = useState<Student[]>([]);
  const firestore = useFirestore();
  
  const { control, handleSubmit, reset } = useForm<MarksEntryFormData>({
    resolver: zodResolver(marksEntrySchema),
    defaultValues: { students: [] },
  });
  const { fields, replace } = useFieldArray({ control, name: 'students' });
  
  const subjectOptions = useMemo(() => {
    if (!selectedGroup) return [];
    
    const commonSubjects = subjects.commonSenior;

    if (selectedGroup === 'বিজ্ঞান') {
        return [...commonSubjects, ...subjects.science];
    }
    if (selectedGroup === 'মানবিক') {
        return [...commonSubjects, ...subjects.humanities];
    }
    
    return [];
  }, [selectedGroup]);

  const handleLoadStudents = async () => {
    if (!selectedClass || !selectedGroup || !selectedSubject || !selectedExam) {
      toast({ variant: 'destructive', title: 'ত্রুটি', description: 'অনুগ্রহ করে শ্রেণি, শাখা, পরীক্ষা ও বিষয় নির্বাচন করুন।' });
      return;
    }
     if (!firestore) return;
    setIsLoading(true);
    replace([]);
    try {
        const q = query(collection(firestore, 'students'), where('class', '==', selectedClass), where('group', '==', selectedGroup));
        const querySnapshot = await getDocs(q);
        const students = querySnapshot.docs.map(doc => ({ ...doc.data() as Student, id: doc.id })).sort((a,b) => parseInt(a.roll) - parseInt(b.roll));
        setStudentMasterList(students);
        
        // Fetch existing results to pre-fill
        const resultsQuery = query(collection(firestore, 'results'), where('classId', '==', selectedClass), where('examType', '==', selectedExam), where('group', '==', selectedGroup));
        const resultsSnapshot = await getDocs(resultsQuery);
        const existingResults = resultsSnapshot.docs.map(doc => doc.data() as Result);
        const resultsMap = new Map(existingResults.map(res => [res.studentId, res]));

        const studentsForForm = students.map(s => {
            const existingResult = resultsMap.get(s.id);
            const existingMarks = existingResult?.subjects?.[selectedSubject];
            return { id: s.id, roll: s.roll, name: s.name_bn, written: existingMarks?.written ?? '', mcq: existingMarks?.mcq ?? '', practical: existingMarks?.practical ?? '' };
        });
        replace(studentsForForm as any);

         if(students.length === 0) {
           toast({title: 'কোনো শিক্ষার্থী পাওয়া যায়নি', description: 'এই শ্রেণি বা শাখার জন্য ডাটাবেজে কোনো শিক্ষার্থী নেই।'})
        } else {
            toast({title: 'শিক্ষার্থী লোড হয়েছে', description: `${students.length} জন শিক্ষার্থী পাওয়া গেছে।`});
        }
    } catch(e) {
        console.error(e);
        toast({variant: 'destructive', title: 'ত্রুটি', description: 'শিক্ষার্থী লোড করা সম্ভব হয়নি।'});
    } finally {
        setIsLoading(false);
    }
  };

  const onSubmit = (data: MarksEntryFormData) => {
    if (!firestore) return;
    const batch = writeBatch(firestore);

    data.students.forEach(student => {
        const resultId = `${selectedExam}_${student.id}`;
        const docRef = doc(firestore, 'results', resultId);
        
        const written = student.written || 0;
        const mcq = student.mcq || 0;
        const practical = student.practical || 0;
        const total = written + mcq + practical;
        const { grade, point } = getGradeAndPoint(total, selectedSubject);

        const subjectData = { written, mcq, practical, total, grade, point };
        
        const docData = {
            studentId: student.id,
            classId: selectedClass,
            roll: student.roll,
            studentName: student.name,
            examType: selectedExam,
            group: selectedGroup,
            subjects: {
                [selectedSubject]: subjectData
            }
        };
        batch.set(docRef, docData, { merge: true });
    });

    batch.commit()
      .then(() => {
          toast({ title: 'ফলাফল সেভ হয়েছে', description: `${selectedClass} শ্রেণির ${selectedGroup} শাখার ${selectedSubject} বিষয়ের নম্বর সফলভাবে ডাটাবেজে সেভ করা হয়েছে।` });
      })
      .catch((serverError) => {
          const permissionError = new FirestorePermissionError({
            path: '/results',
            operation: 'write',
            requestResourceData: { note: `Batch writing results for class ${selectedClass}, group ${selectedGroup}, exam ${selectedExam}, subject ${selectedSubject}` },
          });
          errorEmitter.emit('permission-error', permissionError);
      });
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>নম্বর ইনপুট (নবম - দশম)</CardTitle>
        <CardDescription>শ্রেণি, শাখা, পরীক্ষা ও বিষয় নির্বাচন করে শিক্ষার্থীদের নম্বর ইনপুট দিন।</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-5">
          <Select onValueChange={setSelectedClass} value={selectedClass}>
            <SelectTrigger><SelectValue placeholder="শ্রেণি নির্বাচন করুন" /></SelectTrigger>
            <SelectContent>
              {seniorClasses.map(c => <SelectItem key={c} value={c}>{classOptions.find(o => o.value === c)?.label}</SelectItem>)}
            </SelectContent>
          </Select>
           <Select onValueChange={(val) => {setSelectedGroup(val); setSelectedSubject('');}} value={selectedGroup}>
            <SelectTrigger><SelectValue placeholder="শাখা নির্বাচন করুন" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="বিজ্ঞান">বিজ্ঞান</SelectItem>
              <SelectItem value="মানবিক">মানবিক</SelectItem>
            </SelectContent>
          </Select>
          <Select onValueChange={setSelectedExam} value={selectedExam}>
            <SelectTrigger><SelectValue placeholder="পরীক্ষা নির্বাচন করুন" /></SelectTrigger>
            <SelectContent>
              {examOptions.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}
            </SelectContent>
          </Select>
          <SubjectSelector
            value={selectedSubject}
            onValueChange={setSelectedSubject}
            subjects={subjectOptions}
            placeholder="বিষয় নির্বাচন করুন"
            disabled={!selectedGroup}
          />
          <Button onClick={handleLoadStudents} disabled={isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Search className="mr-2"/>}
             শিক্ষার্থী খুঁজুন
          </Button>
        </div>
        
        {isLoading && <div className="flex justify-center items-center h-40"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}

        {!isLoading && fields.length > 0 && (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
             <div className="overflow-x-auto rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>রোল</TableHead>
                      <TableHead>শিক্ষার্থীর নাম</TableHead>
                      <TableHead>লিখিত</TableHead>
                      <TableHead>বহুনির্বাচনী</TableHead>
                      <TableHead>ব্যাবহারিক</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fields.map((field, index) => (
                      <TableRow key={field.id}>
                        <TableCell>{field.roll}</TableCell>
                        <TableCell>{field.name}</TableCell>
                        <TableCell><Controller render={({field: cField}) => <Input type="number" placeholder="নম্বর" {...cField} />} name={`students.${index}.written`} control={control} /></TableCell>
                        <TableCell><Controller render={({field: cField}) => <Input type="number" placeholder="নম্বর" {...cField} />} name={`students.${index}.mcq`} control={control} /></TableCell>
                        <TableCell><Controller render={({field: cField}) => <Input type="number" placeholder="নম্বর" {...cField} />} name={`students.${index}.practical`} control={control} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
             </div>
             <div className="flex justify-end">
                <Button type="submit"><Save className="mr-2" /> ফলাফল সেভ করুন</Button>
             </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

function ResultsView() {
    const { toast } = useToast();
    const firestore = useFirestore();
    const { config: schoolConfig } = useSchoolConfig();
    const { session } = useUserSession();

    const [selectedClass, setSelectedClass] = useState('');
    const [selectedGroup, setSelectedGroup] = useState('');
    const [selectedExam, setSelectedExam] = useState('');
    const [results, setResults] = useState<Result[]>([]);
    const [subjectsForTable, setSubjectsForTable] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    
    const [marksheetData, setMarksheetData] = useState<Result | null>(null);
    const [studentForMarksheet, setStudentForMarksheet] = useState<Student | null>(null);
    const [isMarksheetOpen, setIsMarksheetOpen] = useState(false);
    
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [editingResult, setEditingResult] = useState<Result | null>(null);

    const editForm = useForm<EditResultFormData>({
      resolver: zodResolver(editResultSchema),
    });
    const { fields: editFields, replace: replaceEditFields } = useFieldArray({ control: editForm.control, name: 'subjects' });


    const getOverallGrade = (gpa: number) => {
        if (gpa === 5) return 'A+';
        if (gpa >= 4) return 'A';
        if (gpa >= 3.5) return 'A-';
        if (gpa >= 3) return 'B';
        if (gpa >= 2) return 'C';
        if (gpa >= 1) return 'D';
        return 'F';
    };

    const handleGenerateResults = async () => {
        const isSenior = seniorClasses.includes(selectedClass);
        if (!selectedClass || !selectedExam || (isSenior && !selectedGroup)) {
            toast({ variant: 'destructive', title: 'ত্রুটি', description: 'অনুগ্রহ করে শ্রেণি, পরীক্ষা ও শাখা (প্রযোজ্য ক্ষেত্রে) নির্বাচন করুন।' });
            return;
        }
        if (!firestore) return;

        setIsLoading(true);
        setResults([]);
        setSubjectsForTable([]);

        try {
            let studentSubjects: string[] = [];
            let q;

            if (isSenior) {
                const common = subjects.commonSenior;
                if (selectedGroup === 'বিজ্ঞান') studentSubjects = [...common, ...subjects.science];
                else if (selectedGroup === 'মানবিক') studentSubjects = [...common, ...subjects.humanities];
                q = query(collection(firestore, 'results'), where('classId', '==', selectedClass), where('examType', '==', selectedExam), where('group', '==', selectedGroup));
            } else {
                studentSubjects = subjects.junior;
                q = query(collection(firestore, 'results'), where('classId', '==', selectedClass), where('examType', '==', selectedExam));
            }
            setSubjectsForTable(studentSubjects);
            
            const querySnapshot = await getDocs(q);
            const fetchedResults = querySnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Result));

            if (fetchedResults.length === 0) {
              toast({ title: 'ফলাফল পাওয়া যায়নি', description: 'এই ফিল্টারে কোনো ফলাফল ডাটাবেজে পাওয়া যায়নি।' });
              setIsLoading(false);
              return;
            }

            const processedResults = fetchedResults.map(res => {
                const recalculatedSubjects: { [key: string]: Mark } = {};
                let totalMarks = 0;
                let totalPoints = 0;
                let subjectCount = 0;
                let failedSubjectsCount = 0;

                studentSubjects.forEach(subjectName => {
                    const subjectMark = res.subjects[subjectName];
                    if (subjectMark) {
                        const total = (subjectMark.written || 0) + (subjectMark.mcq || 0) + (subjectMark.practical || 0);
                        const { grade, point } = getGradeAndPoint(total, subjectName);
                        
                        recalculatedSubjects[subjectName] = { ...subjectMark, total, grade, point };
                        
                        subjectCount++;
                        totalMarks += total;
                        totalPoints += point;
                        if (grade === 'F') {
                            failedSubjectsCount++;
                        }
                    }
                });

                const isFail = failedSubjectsCount > 0;
                const gpa = isFail || subjectCount === 0 ? 0.0 : totalPoints / subjectCount;
                const finalGrade = getOverallGrade(gpa);
                const status = isFail ? 'ফেল' : 'পাস';

                return {
                    ...res,
                    subjects: recalculatedSubjects,
                    totalMarks,
                    gpa,
                    finalGrade,
                    status,
                    failedSubjectsCount
                };
            });

            const passingStudents = processedResults.filter(s => s.status === 'পাস');
            const failingStudents = processedResults.filter(s => s.status === 'ফেল');
            const sortedByMarks = passingStudents.sort((a, b) => (b.totalMarks || 0) - (a.totalMarks || 0));
            
            const finalResults = [
              ...sortedByMarks.map((student, index) => ({ ...student, meritPosition: index + 1 })),
              ...failingStudents.map(student => ({ ...student, meritPosition: 'N/A' as const }))
            ].sort((a, b) => parseInt(a.roll) - parseInt(b.roll));
            
            setResults(finalResults as Result[]);

        } catch (e) {
            console.error(e);
            toast({ variant: 'destructive', title: 'ত্রুটি', description: 'ফলাফল তৈরি করা সম্ভব হয়নি।' });
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleDeleteResult = (resultId: string) => {
        if (!firestore) return;
        const docRef = doc(firestore, "results", resultId);
        deleteDoc(docRef)
            .then(() => {
                toast({
                    title: "ফলাফল মুছে ফেলা হয়েছে",
                    description: "নির্বাচিত ফলাফলটি ডাটাবেজ থেকে স্থায়ীভাবে মুছে ফেলা হয়েছে।",
                    variant: "destructive"
                });
                handleGenerateResults();
            })
            .catch((serverError) => {
                const permissionError = new FirestorePermissionError({
                  path: docRef.path,
                  operation: 'delete',
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    const handleEditClick = (result: Result) => {
      setEditingResult(result);
      const subjectArray = subjectsForTable.map(subName => ({
          name: subName,
          written: result.subjects[subName]?.written ?? '',
          mcq: result.subjects[subName]?.mcq ?? '',
          practical: result.subjects[subName]?.practical ?? '',
      }));
      editForm.reset({ subjects: subjectArray as any });
      setIsEditDialogOpen(true);
    };

    const handleUpdateResult = (data: EditResultFormData) => {
      if (!firestore || !editingResult) return;
  
      const updatedSubjects: { [key: string]: Mark } = {};
      data.subjects.forEach(sub => {
          const written = sub.written || 0;
          const mcq = sub.mcq || 0;
          const practical = sub.practical || 0;
          const total = written + mcq + practical;
          const { grade, point } = getGradeAndPoint(total, sub.name);
          updatedSubjects[sub.name] = { written, mcq, practical, total, grade, point };
      });
      
      const docRef = doc(firestore, 'results', editingResult.id);
      
      updateDoc(docRef, { subjects: updatedSubjects })
          .then(() => {
              toast({ title: "ফলাফল আপডেট হয়েছে", description: `${editingResult.studentName}-এর ফলাফল সফলভাবে আপডেট করা হয়েছে।` });
              setIsEditDialogOpen(false);
              setEditingResult(null);
              handleGenerateResults(); // Refresh table
          })
          .catch((serverError) => {
              const permissionError = new FirestorePermissionError({
                path: docRef.path,
                operation: 'update',
                requestResourceData: { subjects: updatedSubjects },
              });
              errorEmitter.emit('permission-error', permissionError);
          });
    };

    
    const handlePrintMarksheet = async (result: Result) => {
        if (!firestore) return;
        setMarksheetData(result);
        try {
            const studentDocRef = doc(firestore, 'students', result.studentId);
            const studentDoc = await getDoc(studentDocRef);
            if (studentDoc.exists()) {
                setStudentForMarksheet(studentDoc.data() as Student);
            }
        } catch (e) {
            console.error("Error fetching student details for marksheet: ", e);
            setStudentForMarksheet(null);
        }
        setIsMarksheetOpen(true);
    };


    return (
        <Card>
            <CardHeader>
                <CardTitle>সবার ফলাফল দেখুন</CardTitle>
                <CardDescription>শ্রেণি নির্বাচন করে সকল শিক্ষার্থীর চূড়ান্ত ফলাফল দেখুন। ফলাফল বাংলাদেশের সর্বশেষ শিক্ষা কারিকুলাম অনুযায়ী তৈরি হয়েছে।</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                   <Select onValueChange={setSelectedClass} value={selectedClass}>
                      <SelectTrigger><SelectValue placeholder="শ্রেণি নির্বাচন করুন" /></SelectTrigger>
                      <SelectContent>
                      {classOptions.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                      </SelectContent>
                  </Select>
                  {seniorClasses.includes(selectedClass) && (
                      <Select onValueChange={setSelectedGroup} value={selectedGroup}>
                          <SelectTrigger><SelectValue placeholder="শাখা নির্বাচন করুন" /></SelectTrigger>
                          <SelectContent>
                              <SelectItem value="বিজ্ঞান">বিজ্ঞান</SelectItem>
                              <SelectItem value="মানবিক">মানবিক</SelectItem>
                          </SelectContent>
                      </Select>
                  )}
                  <Select onValueChange={setSelectedExam} value={selectedExam}>
                    <SelectTrigger><SelectValue placeholder="পরীক্ষা নির্বাচন করুন" /></SelectTrigger>
                    <SelectContent>
                      {examOptions.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Button onClick={handleGenerateResults} disabled={isLoading} className={cn(!seniorClasses.includes(selectedClass) && "md:col-start-4")}>
                      {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Search className="mr-2"/>}
                      ফলাফল দেখুন
                  </Button>
                </div>

                {isLoading && <div className="flex justify-center items-center h-40"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}

                {!isLoading && results.length > 0 && (
                  <div className="overflow-x-auto rounded-lg border">
                      <Table>
                          <TableHeader>
                              <TableRow>
                                  <TableHead>রোল</TableHead>
                                  <TableHead>নাম</TableHead>
                                  {subjectsForTable.map(sub => <TableHead key={sub} className="whitespace-nowrap text-center">{sub}</TableHead>)}
                                  <TableHead className="whitespace-nowrap">মোট নম্বর</TableHead>
                                  <TableHead className="whitespace-nowrap">মোট পয়েন্ট (GPA)</TableHead>
                                  <TableHead>গ্রেড</TableHead>
                                  <TableHead>ফলাফল</TableHead>
                                  <TableHead className="whitespace-nowrap">ব্যর্থ বিষয়</TableHead>
                                  <TableHead>মেধাক্রম</TableHead>
                                  <TableHead className="text-right">অ্যাকশন</TableHead>
                              </TableRow>
                          </TableHeader>
                          <TableBody>
                               {results.map(res => (
                                  <TableRow key={res.id}>
                                      <TableCell>{res.roll}</TableCell>
                                      <TableCell className="whitespace-nowrap">{res.studentName}</TableCell>
                                      {subjectsForTable.map(sub => {
                                          const subjectData = res.subjects[sub];
                                          return (
                                              <TableCell key={sub} className={cn("whitespace-nowrap text-center", subjectData?.grade === 'F' && "text-red-600 font-bold")}>
                                                  {subjectData ? (
                                                      <div>
                                                          <div className='font-semibold'>{`${subjectData.total} (${subjectData.grade})`}</div>
                                                          <div className="text-xs text-muted-foreground">
                                                              {`W:${subjectData.written ?? '-'} M:${subjectData.mcq ?? '-'} P:${subjectData.practical ?? '-'}`}
                                                          </div>
                                                      </div>
                                                  ) : '-'}
                                              </TableCell>
                                          );
                                      })}
                                      <TableCell className="font-bold text-center">{res.totalMarks}</TableCell>
                                      <TableCell className="font-bold text-center">{res.gpa?.toFixed(2)}</TableCell>
                                      <TableCell className="font-bold text-center">{res.finalGrade}</TableCell>
                                      <TableCell className={cn("font-bold text-center", res.status === 'পাস' ? 'text-green-600' : 'text-red-600')}>
                                          {res.status}
                                      </TableCell>
                                      <TableCell className={cn("font-bold text-center", (res.failedSubjectsCount ?? 0) > 0 && "text-red-600")}>
                                          {res.failedSubjectsCount}
                                      </TableCell>
                                      <TableCell className="font-bold text-center">{res.meritPosition}</TableCell>
                                      <TableCell className="text-right">
                                          <div className="flex justify-end gap-2">
                                              {session?.role === 'admin' && (
                                                  <>
                                                    <Button variant="ghost" size="icon" onClick={() => handleEditClick(res)}><Edit className="h-4 w-4" /></Button>
                                                    <AlertDialog>
                                                        <AlertDialogTrigger asChild>
                                                            <Button variant="ghost" size="icon" className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                                                        </AlertDialogTrigger>
                                                        <AlertDialogContent>
                                                            <AlertDialogHeader>
                                                                <AlertDialogTitle>আপনি কি নিশ্চিত?</AlertDialogTitle>
                                                                <AlertDialogDescription>এই কাজটি ফিরিয়ে আনা যাবে না। এটি ডাটাবেজ থেকে এই ছাত্রের সম্পূর্ণ ফলাফল মুছে ফেলবে।</AlertDialogDescription>
                                                            </AlertDialogHeader>
                                                            <AlertDialogFooter>
                                                                <AlertDialogCancel>বাতিল</AlertDialogCancel>
                                                                <AlertDialogAction onClick={() => handleDeleteResult(res.id)}>মুছে ফেলুন</AlertDialogAction>
                                                            </AlertDialogFooter>
                                                        </AlertDialogContent>
                                                    </AlertDialog>
                                                  </>
                                              )}
                                              <Button variant="outline" size="sm" onClick={() => handlePrintMarksheet(res)}><FileDown className="mr-1 h-3 w-3"/>মার্কশিট</Button>
                                          </div>
                                      </TableCell>
                                  </TableRow>
                               ))}
                          </TableBody>
                      </Table>
                  </div>
                )}
                {!isLoading && results.length === 0 && (
                  <div className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
                    <p>ফলাফল দেখার জন্য শ্রেণি (এবং প্রয়োজনে শাখা) ও পরীক্ষা নির্বাচন করে "ফলাফল দেখুন" বাটনে ক্লিক করুন।</p>
                  </div>
                )}
            </CardContent>
            
            {/* Edit Result Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
              <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                  <DialogTitle>ফলাফল সম্পাদনা</DialogTitle>
                  <DialogDescription>
                    {editingResult?.studentName} (রোল: {editingResult?.roll}) এর ফলাফল পরিবর্তন করুন।
                  </DialogDescription>
                </DialogHeader>
                <Form {...editForm}>
                  <form onSubmit={editForm.handleSubmit(handleUpdateResult)} className="space-y-4 max-h-[70vh] overflow-y-auto pr-6 pl-2">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>বিষয়</TableHead>
                            <TableHead>লিখিত</TableHead>
                            <TableHead>বহুনির্বাচনী</TableHead>
                            <TableHead>ব্যবহারিক</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {editFields.map((field, index) => (
                            <TableRow key={field.id}>
                              <TableCell className="font-semibold">{field.name}</TableCell>
                              <TableCell>
                                <Controller
                                  control={editForm.control}
                                  name={`subjects.${index}.written`}
                                  render={({ field: cField }) => <Input type="number" {...cField} />}
                                />
                              </TableCell>
                              <TableCell>
                                <Controller
                                  control={editForm.control}
                                  name={`subjects.${index}.mcq`}
                                  render={({ field: cField }) => <Input type="number" {...cField} />}
                                />
                              </TableCell>
                              <TableCell>
                                <Controller
                                  control={editForm.control}
                                  name={`subjects.${index}.practical`}
                                  render={({ field: cField }) => <Input type="number" {...cField} />}
                                />
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      <DialogFooterComponent className="pt-4">
                          <Button type="button" variant="secondary" onClick={() => setIsEditDialogOpen(false)}>বাতিল</Button>
                          <Button type="submit" disabled={editForm.formState.isSubmitting}>
                              {editForm.formState.isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Save className="mr-2" />}
                              আপডেট করুন
                          </Button>
                      </DialogFooterComponent>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>


            {/* Marksheet Dialog */}
            <Dialog open={isMarksheetOpen} onOpenChange={setIsMarksheetOpen}>
              <DialogContent className="sm:max-w-4xl p-0" id="printable-marksheet">
                <DialogHeader className="sr-only">
                    <DialogTitle>মার্কশিট</DialogTitle>
                    <DialogDescription>
                        {marksheetData?.studentName} এর মার্কশিট।
                    </DialogDescription>
                </DialogHeader>
                <div className="flex flex-col max-h-[90vh]">
                  {marksheetData && (
                    <div className="p-8 space-y-6 overflow-y-auto">
                        <div className="text-center space-y-2">
                            <Image src={schoolConfig.logo} alt="School Logo" width={80} height={80} className="mx-auto rounded-full" data-ai-hint="school logo" />
                            <h2 className="text-3xl font-bold font-headline text-primary">{schoolConfig.name}</h2>
                            <p className="text-sm text-muted-foreground">{schoolConfig.addr}</p>
                            <h3 className="font-bold text-xl border-y-2 border-primary py-2 mt-4 text-primary">একাডেমিক ট্রান্সক্রিপ্ট / মার্কশিট</h3>
                            <p className="font-semibold text-lg">{marksheetData.examType}</p>
                        </div>
                        
                        <Table className="text-sm border">
                          <TableBody>
                            <TableRow>
                              <TableCell className="font-semibold">ছাত্র/ছাত্রীর নাম</TableCell>
                              <TableCell className="font-bold">{marksheetData.studentName}</TableCell>
                              <TableCell className="font-semibold">শ্রেণি</TableCell>
                              <TableCell>{classOptions.find(c => c.value === marksheetData.classId)?.label}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell className="font-semibold">পিতার নাম</TableCell>
                              <TableCell>{studentForMarksheet?.f_name_bn}</TableCell>
                              <TableCell className="font-semibold">রোল নং</TableCell>
                              <TableCell>{marksheetData.roll}</TableCell>
                            </TableRow>
                            <TableRow>
                              <TableCell className="font-semibold">মাতার নাম</TableCell>
                              <TableCell>{studentForMarksheet?.m_name_bn}</TableCell>
                              <TableCell className="font-semibold">শাখা</TableCell>
                              <TableCell>{marksheetData.group}</TableCell>
                            </TableRow>
                          </TableBody>
                        </Table>

                        <div>
                            <Table className="mt-2 text-sm border">
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="font-bold">বিষয় কোড</TableHead>
                                        <TableHead className="font-bold">বিষয়</TableHead>
                                        <TableHead className="font-bold text-center">লিখিত</TableHead>
                                        <TableHead className="font-bold text-center">বহুনির্বাচনী</TableHead>
                                        <TableHead className="font-bold text-center">ব্যবহারিক</TableHead>
                                        <TableHead className="font-bold text-center">মোট নম্বর</TableHead>
                                        <TableHead className="font-bold text-center">লেটার গ্রেড</TableHead>
                                        <TableHead className="font-bold text-center">গ্রেড পয়েন্ট</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {subjectsForTable.map((sub) => {
                                        const subjectData = marksheetData.subjects[sub];
                                        let currentSubjectName = sub;
                                        if (sub === 'ধর্ম শিক্ষা' && studentForMarksheet) {
                                            if (studentForMarksheet.religion === 'ইসলাম') currentSubjectName = 'ইসলাম ধর্ম ও নৈতিক শিক্ষা';
                                            else if (studentForMarksheet.religion === 'হিন্দু') currentSubjectName = 'হিন্দু ধর্ম ও নৈতিক শিক্ষা';
                                            else if (studentForMarksheet.religion === 'খ্রিষ্টান') currentSubjectName = 'খ্রিষ্ট ধর্ম ও নৈতিক শিক্ষা';
                                        }

                                        return subjectData ? (
                                            <TableRow key={sub}>
                                                <TableCell>{subjectCodes[currentSubjectName] || 'N/A'}</TableCell>
                                                <TableCell>{currentSubjectName}</TableCell>
                                                <TableCell className="text-center">{subjectData.written ?? '-'}</TableCell>
                                                <TableCell className="text-center">{subjectData.mcq ?? '-'}</TableCell>
                                                <TableCell className="text-center">{subjectData.practical ?? '-'}</TableCell>
                                                <TableCell className="text-center font-semibold">{subjectData.total}</TableCell>
                                                <TableCell className="text-center font-semibold">{subjectData.grade}</TableCell>
                                                <TableCell className="text-center font-semibold">{subjectData.point.toFixed(2)}</TableCell>
                                            </TableRow>
                                        ) : null;
                                    })}
                                </TableBody>
                            </Table>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4">
                           <Card className="col-span-3 lg:col-span-2">
                             <CardHeader className="p-4"><CardTitle className="text-base">ফলাফলের সারসংক্ষেপ</CardTitle></CardHeader>
                             <CardContent className="p-4">
                                <Table>
                                  <TableBody>
                                    <TableRow><TableCell>মোট নম্বর:</TableCell><TableCell className="font-bold">{marksheetData.totalMarks}</TableCell></TableRow>
                                    <TableRow><TableCell>গ্রেড পয়েন্ট এভারেজ (GPA):</TableCell><TableCell className="font-bold">{marksheetData.gpa.toFixed(2)}</TableCell></TableRow>
                                    <TableRow><TableCell>ফলাফল:</TableCell><TableCell className="font-bold">{marksheetData.status}</TableCell></TableRow>
                                  </TableBody>
                                </Table>
                             </CardContent>
                           </Card>
                           <Card className="col-span-3 lg:col-span-1 flex flex-col justify-center items-center bg-muted/50">
                                <CardContent className="p-4 text-center">
                                    <p className="text-muted-foreground"> চূড়ান্ত গ্রেড</p>
                                    <p className="text-6xl font-bold text-primary">{marksheetData.finalGrade}</p>
                                </CardContent>
                           </Card>
                        </div>

                        <div className="flex justify-between pt-24 text-sm">
                            <div className="w-48 text-center">
                                <hr className="border-t border-dashed border-foreground mb-1" />
                                <p> শ্রেণি শিক্ষকের স্বাক্ষর</p>
                            </div>
                            <div className="w-48 text-center">
                                <hr className="border-t border-dashed border-foreground mb-1" />
                                <p>প্রধান শিক্ষকের স্বাক্ষর</p>
                            </div>
                        </div>
                        <p className="text-center text-xs text-muted-foreground pt-4">প্রকাশের তারিখ: {format(new Date(), 'dd/MM/yyyy')}</p>
                    </div>
                  )}
                  <DialogFooterComponent className="p-4 bg-muted/50 printable-marksheet-footer border-t">
                      <Button variant="outline" onClick={() => setIsMarksheetOpen(false)}>বন্ধ করুন</Button>
                      <Button onClick={() => window.print()}>
                          <Printer className="mr-2 h-4 w-4" /> প্রিন্ট করুন
                      </Button>
                  </DialogFooterComponent>
                </div>
              </DialogContent>
            </Dialog>

        </Card>
    );
}

function MarksheetPrint() {
    const { toast } = useToast();
    const firestore = useFirestore();
    const { config: schoolConfig } = useSchoolConfig();

    const [selectedClass, setSelectedClass] = useState('');
    const [selectedExam, setSelectedExam] = useState('');
    const [rollNumber, setRollNumber] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const [marksheetData, setMarksheetData] = useState<Result | null>(null);
    const [studentForMarksheet, setStudentForMarksheet] = useState<Student | null>(null);
    const [subjectsForTable, setSubjectsForTable] = useState<string[]>([]);

    const getOverallGrade = (gpa: number) => {
        if (gpa === 5) return 'A+';
        if (gpa >= 4) return 'A';
        if (gpa >= 3.5) return 'A-';
        if (gpa >= 3) return 'B';
        if (gpa >= 2) return 'C';
        if (gpa >= 1) return 'D';
        return 'F';
    };

    const handleSearchMarksheet = async () => {
        if (!selectedClass || !rollNumber || !selectedExam) {
            toast({ variant: 'destructive', title: 'ত্রুটি', description: 'অনুগ্রহ করে শ্রেণি, পরীক্ষা ও রোল নম্বর দিন।' });
            return;
        }
        if (!firestore) return;

        setIsLoading(true);
        setMarksheetData(null);
        setStudentForMarksheet(null);

        try {
            const studentQuery = query(collection(firestore, 'students'), where('class', '==', selectedClass), where('roll', '==', rollNumber));
            const studentSnapshot = await getDocs(studentQuery);

            if (studentSnapshot.empty) {
                toast({ variant: 'destructive', title: 'শিক্ষার্থী পাওয়া যায়নি', description: 'এই রোল নম্বরের কোনো শিক্ষার্থী এই শ্রেণিতে নেই।' });
                setIsLoading(false);
                return;
            }
            const student = { id: studentSnapshot.docs[0].id, ...studentSnapshot.docs[0].data() } as Student;
            setStudentForMarksheet(student);

            const resultId = `${selectedExam}_${student.id}`;
            const resultDocRef = doc(firestore, 'results', resultId);
            const resultDoc = await getDoc(resultDocRef);

            if (!resultDoc.exists()) {
                toast({ variant: 'destructive', title: 'ফলাফল পাওয়া যায়নি', description: 'এই শিক্ষার্থীর জন্য নির্বাচিত পরীক্ষার কোনো ফলাফল সেভ করা নেই।' });
                setIsLoading(false);
                return;
            }

            const resultData = { id: resultDoc.id, ...resultDoc.data() } as Result;

            const isSenior = seniorClasses.includes(student.class);
            let studentSubjects: string[] = [];
            if (isSenior) {
                const common = subjects.commonSenior;
                if (student.group === 'বিজ্ঞান') studentSubjects = [...common, ...subjects.science];
                else if (student.group === 'মানবিক') studentSubjects = [...common, ...subjects.humanities];
            } else {
                studentSubjects = subjects.junior;
            }
            setSubjectsForTable(studentSubjects);

            let totalMarks = 0;
            let totalPoints = 0;
            let subjectCount = 0;
            let failedSubjectsCount = 0;
            const recalculatedSubjects: { [key: string]: Mark } = {};

            studentSubjects.forEach(subjectName => {
                const subjectMark = resultData.subjects[subjectName];
                if (subjectMark) {
                    const total = (subjectMark.written || 0) + (subjectMark.mcq || 0) + (subjectMark.practical || 0);
                    const { grade, point } = getGradeAndPoint(total, subjectName);
                    
                    recalculatedSubjects[subjectName] = { ...subjectMark, total, grade, point };
                    
                    subjectCount++;
                    totalMarks += total;
                    totalPoints += point;
                    if (grade === 'F') {
                        failedSubjectsCount++;
                    }
                }
            });

            const isFail = failedSubjectsCount > 0;
            const gpa = isFail || subjectCount === 0 ? 0.0 : totalPoints / subjectCount;
            const finalGrade = getOverallGrade(gpa);
            const status = isFail ? 'ফেল' : 'পাস';

            const processedResult = {
                ...resultData,
                subjects: recalculatedSubjects,
                totalMarks,
                gpa,
                finalGrade,
                status,
            };

            setMarksheetData(processedResult as Result);
            toast({ title: "মার্কশিট পাওয়া গেছে", description: `${student.name_bn}-এর মার্কশিট লোড হয়েছে।` });

        } catch (e) {
            console.error("Error searching for marksheet:", e);
            toast({ variant: 'destructive', title: 'ত্রুটি', description: 'মার্কশিট খোঁজার সময় একটি সমস্যা হয়েছে।' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>মার্কশিট প্রিন্ট করুন</CardTitle>
                <CardDescription>শ্রেণি, পরীক্ষা ও রোল নম্বর দিয়ে নির্দিষ্ট শিক্ষার্থীর মার্কশিট দেখুন ও প্রিন্ট করুন।</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-4 printable-marksheet-footer">
                    <Select onValueChange={setSelectedClass} value={selectedClass}>
                        <SelectTrigger><SelectValue placeholder="শ্রেণি নির্বাচন করুন" /></SelectTrigger>
                        <SelectContent>
                            {classOptions.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <Select onValueChange={setSelectedExam} value={selectedExam}>
                        <SelectTrigger><SelectValue placeholder="পরীক্ষা নির্বাচন করুন" /></SelectTrigger>
                        <SelectContent>
                        {examOptions.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <Input placeholder="রোল নম্বর দিন" value={rollNumber} onChange={e => setRollNumber(e.target.value)} />
                    <Button onClick={handleSearchMarksheet} disabled={isLoading} className="md:col-span-1">
                        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Search className="mr-2"/>} 
                        মার্কশিট খুঁজুন
                    </Button>
                </div>

                {isLoading ? (
                    <div className="flex justify-center items-center h-40"><Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" /></div>
                ) : marksheetData && studentForMarksheet ? (
                    <>
                    <div className="rounded-lg border" id="printable-marksheet">
                        <div className="p-8 space-y-6">
                            <div className="text-center space-y-2">
                                <Image src={schoolConfig.logo} alt="School Logo" width={80} height={80} className="mx-auto rounded-full" data-ai-hint="school logo" />
                                <h2 className="text-3xl font-bold font-headline text-primary">{schoolConfig.name}</h2>
                                <p className="text-sm text-muted-foreground">{schoolConfig.addr}</p>
                                <h3 className="font-bold text-xl border-y-2 border-primary py-2 mt-4 text-primary">একাডেমিক ট্রান্সক্রিপ্ট / মার্কশিট</h3>
                                <p className="font-semibold text-lg">{marksheetData.examType}</p>
                            </div>
                            
                            <Table className="text-sm border">
                            <TableBody>
                                <TableRow>
                                <TableCell className="font-semibold">ছাত্র/ছাত্রীর নাম</TableCell>
                                <TableCell className="font-bold">{marksheetData.studentName}</TableCell>
                                <TableCell className="font-semibold">শ্রেণি</TableCell>
                                <TableCell>{classOptions.find(c => c.value === marksheetData.classId)?.label}</TableCell>
                                </TableRow>
                                <TableRow>
                                <TableCell className="font-semibold">পিতার নাম</TableCell>
                                <TableCell>{studentForMarksheet?.f_name_bn}</TableCell>
                                <TableCell className="font-semibold">রোল নং</TableCell>
                                <TableCell>{marksheetData.roll}</TableCell>
                                </TableRow>
                                <TableRow>
                                <TableCell className="font-semibold">মাতার নাম</TableCell>
                                <TableCell>{studentForMarksheet?.m_name_bn}</TableCell>
                                <TableCell className="font-semibold">শাখা</TableCell>
                                <TableCell>{marksheetData.group}</TableCell>
                                </TableRow>
                            </TableBody>
                            </Table>

                            <div>
                                <Table className="mt-2 text-sm border">
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="font-bold">বিষয় কোড</TableHead>
                                            <TableHead className="font-bold">বিষয়</TableHead>
                                            <TableHead className="font-bold text-center">লিখিত</TableHead>
                                            <TableHead className="font-bold text-center">বহুনির্বাচনী</TableHead>
                                            <TableHead className="font-bold text-center">ব্যবহারিক</TableHead>
                                            <TableHead className="font-bold text-center">মোট নম্বর</TableHead>
                                            <TableHead className="font-bold text-center">লেটার গ্রেড</TableHead>
                                            <TableHead className="font-bold text-center">গ্রেড পয়েন্ট</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {subjectsForTable.map((sub) => {
                                            const subjectData = marksheetData.subjects[sub];
                                            let currentSubjectName = sub;
                                            if (sub === 'ধর্ম শিক্ষা' && studentForMarksheet) {
                                                if (studentForMarksheet.religion === 'ইসলাম') currentSubjectName = 'ইসলাম ধর্ম ও নৈতিক শিক্ষা';
                                                else if (studentForMarksheet.religion === 'হিন্দু') currentSubjectName = 'হিন্দু ধর্ম ও নৈতিক শিক্ষা';
                                                else if (studentForMarksheet.religion === 'খ্রিষ্টান') currentSubjectName = 'খ্রিষ্ট ধর্ম ও নৈতিক শিক্ষা';
                                            }

                                            return subjectData ? (
                                                <TableRow key={sub}>
                                                    <TableCell>{subjectCodes[currentSubjectName] || 'N/A'}</TableCell>
                                                    <TableCell>{currentSubjectName}</TableCell>
                                                    <TableCell className="text-center">{subjectData.written ?? '-'}</TableCell>
                                                    <TableCell className="text-center">{subjectData.mcq ?? '-'}</TableCell>
                                                    <TableCell className="text-center">{subjectData.practical ?? '-'}</TableCell>
                                                    <TableCell className="text-center font-semibold">{subjectData.total}</TableCell>
                                                    <TableCell className="text-center font-semibold">{subjectData.grade}</TableCell>
                                                    <TableCell className="text-center font-semibold">{subjectData.point.toFixed(2)}</TableCell>
                                                </TableRow>
                                            ) : null;
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                            
                            <div className="grid grid-cols-3 gap-4">
                            <Card className="col-span-3 lg:col-span-2">
                                <CardHeader className="p-4"><CardTitle className="text-base">ফলাফলের সারসংক্ষেপ</CardTitle></CardHeader>
                                <CardContent className="p-4">
                                    <Table>
                                    <TableBody>
                                        <TableRow><TableCell>মোট নম্বর:</TableCell><TableCell className="font-bold">{marksheetData.totalMarks}</TableCell></TableRow>
                                        <TableRow><TableCell>গ্রেড পয়েন্ট এভারেজ (GPA):</TableCell><TableCell className="font-bold">{marksheetData.gpa.toFixed(2)}</TableCell></TableRow>
                                        <TableRow><TableCell>ফলাফল:</TableCell><TableCell className="font-bold">{marksheetData.status}</TableCell></TableRow>
                                    </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>
                            <Card className="col-span-3 lg:col-span-1 flex flex-col justify-center items-center bg-muted/50">
                                    <CardContent className="p-4 text-center">
                                        <p className="text-muted-foreground"> চূড়ান্ত গ্রেড</p>
                                        <p className="text-6xl font-bold text-primary">{marksheetData.finalGrade}</p>
                                    </CardContent>
                            </Card>
                            </div>

                            <div className="flex justify-between pt-16 text-sm">
                                <div className="w-48 text-center">
                                    <hr className="border-t border-dashed border-foreground mb-1" />
                                    <p> শ্রেণি শিক্ষকের স্বাক্ষর</p>
                                </div>
                                <div className="w-48 text-center">
                                    <hr className="border-t border-dashed border-foreground mb-1" />
                                    <p>প্রধান শিক্ষকের স্বাক্ষর</p>
                                </div>
                            </div>
                            <p className="text-center text-xs text-muted-foreground pt-4">প্রকাশের তারিখ: {format(new Date(), 'dd/MM/yyyy')}</p>
                        </div>
                    </div>
                     <div className="flex justify-end pt-6 printable-marksheet-footer">
                        <Button onClick={() => window.print()}><Printer className="mr-2" /> প্রিন্ট করুন</Button>
                    </div>
                    </>
                ) : (
                    <div className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">
                        <p>শিক্ষার্থীর মার্কশিট এখানে প্রদর্শিত হবে।</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}



export default function ResultsPage() {
  const { session, isLoading } = useUserSession();

  if (isLoading) {
    return (
        <div className="flex h-full w-full items-center justify-center">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="font-headline text-3xl font-bold text-primary">ফলাফল ম্যানেজমেন্ট</h2>
      <Tabs defaultValue="view-results" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
          <TabsTrigger value="entry-junior" disabled={session?.role !== 'admin'}><PencilLine className="mr-2" />নম্বর ইনপুট (৬ষ্ঠ-৮ম)</TabsTrigger>
          <TabsTrigger value="entry-senior" disabled={session?.role !== 'admin'}><PencilLine className="mr-2" />নম্বর ইনপুট (৯ম-১০ম)</TabsTrigger>
          <TabsTrigger value="view-results"><Award className="mr-2" />ফলাফল দেখুন</TabsTrigger>
          <TabsTrigger value="print-marksheet"><Printer className="mr-2" />মার্কশিট প্রিন্ট</TabsTrigger>
        </TabsList>

        <TabsContent value="entry-junior">
          <MarksEntryJunior />
        </TabsContent>
        
        <TabsContent value="entry-senior">
          <MarksEntrySenior />
        </TabsContent>

        <TabsContent value="view-results">
            <ResultsView />
        </TabsContent>

        <TabsContent value="print-marksheet">
            <MarksheetPrint />
        </TabsContent>
      </Tabs>
    </div>
  );
}
