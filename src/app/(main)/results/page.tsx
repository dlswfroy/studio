'use client';

import { useState, useMemo } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format } from 'date-fns';
import { bn } from 'date-fns/locale';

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
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Save, Edit, Trash2, Printer, FileDown, Search, Award, PencilLine, ChevronDown, Loader2 } from 'lucide-react';
import type { Student } from '@/lib/types';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useFirestore } from '@/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';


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

type MarksEntryFormData = z.infer<typeof marksEntrySchema>;

const classOptions = [
    { value: '6', label: 'ষষ্ঠ' },
    { value: '7', label: 'সপ্তম' },
    { value: '8', label: 'অষ্টম' },
    { value: '9', label: 'নবম' },
    { value: '10', label: 'দশম' },
];
  
const juniorClasses = ['6', '7', '8'];
const seniorClasses = ['9', '10'];

const subjects = {
  junior: [
    'বাংলা প্রথম',
    'বাংলা দ্বিতীয়',
    'ইংরেজি প্রথম',
    'ইংরেজি দ্বিতীয়',
    'গণিত',
    'বাংলাদেশ ও বিশ্ব পরিচয়',
    'বিজ্ঞান',
    'ধর্ম শিক্ষা (ইসলাম ধর্ম শিক্ষা/ হিন্দু ধর্ম শিক্ষা/ খ্রিষ্টান ধর্ম শিক্ষা)',
    'কৃষি শিক্ষা',
    'তথ্য ও যোগাযোগ প্রযুক্তি'
  ],
  commonSenior: [
    'বাংলা প্রথম',
    'বাংলা দ্বিতীয়',
    'ইংরেজি প্রথম',
    'ইংরেজি দ্বিতীয়',
    'গণিত',
    'ধর্ম শিক্ষা (ইসলাম ধর্ম শিক্ষা/ হিন্দু ধর্ম শিক্ষা/ খ্রিষ্টান ধর্ম শিক্ষা)',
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
    'বিজ্ঞান',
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

const showPlaceholderToast = (featureName: string, toast: Function) => {
    toast({
        title: 'শীঘ্রই আসছে!',
        description: `${featureName} ফিচারটি এখনো নির্মাণাধীন।`,
    });
};

// Sub-components for each tab

function MarksEntryJunior() {
  const { toast } = useToast();
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const firestore = useFirestore();

  const { control, handleSubmit, reset } = useForm<MarksEntryFormData>({
    resolver: zodResolver(marksEntrySchema),
    defaultValues: { students: [] },
  });
  const { fields, replace } = useFieldArray({ control, name: 'students' });

  const handleLoadStudents = async () => {
    if (!selectedClass || !selectedSubject) {
      toast({ variant: 'destructive', title: 'ত্রুটি', description: 'অনুগ্রহ করে শ্রেণি ও বিষয় নির্বাচন করুন।' });
      return;
    }
    if (!firestore) return;
    setIsLoading(true);
    replace([]);
    try {
        const q = query(collection(firestore, 'students'), where('class', '==', selectedClass));
        const querySnapshot = await getDocs(q);
        const students = querySnapshot.docs.map(doc => ({ ...doc.data() as Student, id: doc.id })).sort((a, b) => parseInt(a.roll) - parseInt(b.roll));
        
        const studentsForForm = students.map(s => ({ id: s.id, roll: s.roll, name: s.name_bn, written: undefined, mcq: undefined }));
        replace(studentsForForm);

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
    console.log({ class: selectedClass, subject: selectedSubject, marks: data.students });
    showPlaceholderToast('ফলাফল সেভ', toast);
    toast({ title: 'ফলাফল সেভ হয়েছে (সিমুলেশন)', description: `${selectedClass} শ্রেণির ${selectedSubject} বিষয়ের নম্বর সফলভাবে সেভ করা হয়েছে।` });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>নম্বর ইনপুট (ষষ্ঠ - অষ্টম)</CardTitle>
        <CardDescription>শ্রেণি ও বিষয় নির্বাচন করে শিক্ষার্থীদের নম্বর ইনপুট দিন।</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Select onValueChange={setSelectedClass} value={selectedClass}>
            <SelectTrigger><SelectValue placeholder="শ্রেণি নির্বাচন করুন" /></SelectTrigger>
            <SelectContent>
              {juniorClasses.map(c => <SelectItem key={c} value={c}>{classOptions.find(o => o.value === c)?.label}</SelectItem>)}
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
  const [isLoading, setIsLoading] = useState(false);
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
        return [...commonSubjects, ...subjects.science, 'কৃষি শিক্ষা'];
    }
    if (selectedGroup === 'মানবিক') {
        return [...commonSubjects, ...subjects.humanities, 'বাংলাদেশ ও বিশ্ব পরিচয়'];
    }
    
    return [];
  }, [selectedGroup]);

  const handleLoadStudents = async () => {
    if (!selectedClass || !selectedGroup || !selectedSubject) {
      toast({ variant: 'destructive', title: 'ত্রুটি', description: 'অনুগ্রহ করে শ্রেণি, শাখা ও বিষয় নির্বাচন করুন।' });
      return;
    }
     if (!firestore) return;
    setIsLoading(true);
    replace([]);
    try {
        const q = query(collection(firestore, 'students'), where('class', '==', selectedClass), where('group', '==', selectedGroup));
        const querySnapshot = await getDocs(q);
        const students = querySnapshot.docs.map(doc => ({ ...doc.data() as Student, id: doc.id })).sort((a,b) => parseInt(a.roll) - parseInt(b.roll));
        
        const studentsForForm = students.map(s => ({ id: s.id, roll: s.roll, name: s.name_bn, written: undefined, mcq: undefined, practical: undefined }));
        replace(studentsForForm);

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
    console.log({ class: selectedClass, group: selectedGroup, subject: selectedSubject, marks: data.students });
    showPlaceholderToast('ফলাফল সেভ', toast);
    toast({ title: 'ফলাফল সেভ হয়েছে (সিমুলেশন)', description: `${selectedClass} শ্রেণির ${selectedGroup} শাখার ${selectedSubject} বিষয়ের নম্বর সফলভাবে সেভ করা হয়েছে।` });
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>নম্বর ইনপুট (নবম - দশম)</CardTitle>
        <CardDescription>শ্রেণি, শাখা ও বিষয় নির্বাচন করে শিক্ষার্থীদের নম্বর ইনপুট দিন।</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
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
    const [selectedClass, setSelectedClass] = useState('');
    const { toast } = useToast();
    // REAL APP: this would be fetched from the database
    const results: any[] = []; 

    return (
        <Card>
            <CardHeader>
                <CardTitle>সবার ফলাফল দেখুন</CardTitle>
                <CardDescription>শ্রেণি নির্বাচন করে সকল শিক্ষার্থীর চূড়ান্ত ফলাফল দেখুন। ফলাফল বাংলাদেশের সর্বশেষ শিক্ষা কারিকুলাম অনুযায়ী তৈরি হয়েছে।</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                   <div className="md:col-span-1">
                     <Select onValueChange={setSelectedClass} value={selectedClass}>
                        <SelectTrigger><SelectValue placeholder="শ্রেণি নির্বাচন করুন" /></SelectTrigger>
                        <SelectContent>
                        {classOptions.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                        </SelectContent>
                    </Select>
                   </div>
                </div>

                <div className="overflow-x-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>রোল</TableHead>
                                <TableHead>নাম</TableHead>
                                {/* Subjects would be dynamically added here */}
                                <TableHead>মোট নম্বর</TableHead>
                                <TableHead>মোট পয়েন্ট (GPA)</TableHead>
                                <TableHead>গ্রেড</TableHead>
                                <TableHead>ফলাফল</TableHead>
                                <TableHead>মেধাক্রম</TableHead>
                                <TableHead className="text-right">অ্যাকশন</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                             {results.length > 0 ? (
                                results.map(res => (
                                    <TableRow key={res.id}>
                                        <TableCell>{res.roll}</TableCell>
                                        <TableCell>{res.name}</TableCell>
                                        {/* Dynamic subject cells */}
                                        <TableCell>{res.totalMarks}</TableCell>
                                        <TableCell>{res.gpa}</TableCell>
                                        <TableCell>{res.grade}</TableCell>
                                        <TableCell className={cn(res.status === 'পাস' ? 'text-green-600' : 'text-red-600 font-bold')}>
                                            {res.status}
                                            {res.status === 'ফেল' && ` (${res.failedSubjects}টি)`}
                                        </TableCell>
                                        <TableCell>{res.meritPosition}</TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button variant="ghost" size="icon" onClick={() => showPlaceholderToast('এডিট', toast)}><Edit className="h-4 w-4" /></Button>
                                                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => showPlaceholderToast('ডিলিট', toast)}><Trash2 className="h-4 w-4" /></Button>
                                                <Button variant="outline" size="sm" onClick={() => showPlaceholderToast('PDF ডাউনলোড', toast)}><FileDown className="mr-1 h-3 w-3"/>PDF</Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                             ) : (
                                <TableRow>
                                    <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                                        ফলাফল দেখার জন্য শ্রেণি নির্বাচন করুন।
                                    </TableCell>
                                </TableRow>
                             )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
}

function MarksheetPrint() {
    const { toast } = useToast();
    const [selectedClass, setSelectedClass] = useState('');
    const [rollNumber, setRollNumber] = useState('');
    const [marksheetData, setMarksheetData] = useState<any>(null);

    const handleSearchMarksheet = () => {
        if (!selectedClass || !rollNumber) {
            toast({ variant: 'destructive', title: 'ত্রুটি', description: 'অনুগ্রহ করে শ্রেণি ও রোল নম্বর দিন।' });
            return;
        }
        // REAL APP: Fetch marksheet data for the student
        // setMarksheetData(fetchedData);
        showPlaceholderToast('মার্কশিট অনুসন্ধান', toast);
        toast({ title: 'মার্কশিট পাওয়া যায়নি (সিমুলেশন)', description: 'এই শিক্ষার্থীর জন্য কোনো ডেটা নেই।', variant: 'destructive' });
    }

    return (
         <Card>
            <CardHeader>
                <CardTitle>মার্কশিট প্রিন্ট করুন</CardTitle>
                <CardDescription>শ্রেণি ও রোল নম্বর দিয়ে নির্দিষ্ট শিক্ষার্থীর মার্কশিট দেখুন ও প্রিন্ট করুন।</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                     <Select onValueChange={setSelectedClass} value={selectedClass}>
                        <SelectTrigger><SelectValue placeholder="শ্রেণি নির্বাচন করুন" /></SelectTrigger>
                        <SelectContent>
                            {classOptions.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <Input placeholder="রোল নম্বর দিন" value={rollNumber} onChange={e => setRollNumber(e.target.value)} />
                    <Button onClick={handleSearchMarksheet} className="md:col-span-1"><Search className="mr-2"/> মার্কশিট খুঁজুন</Button>
                </div>
                
                {marksheetData ? (
                    <div className="rounded-lg border p-6 space-y-6">
                        {/* Marksheet design will go here, styled like a board marksheet */}
                        <div className="text-center">
                            <h3 className="font-bold text-lg">মার্কশিট</h3>
                        </div>
                        {/* Student Details */}
                        {/* Results Table */}
                        <div className="flex justify-end">
                            <Button onClick={() => showPlaceholderToast('প্রিন্ট', toast)}><Printer className="mr-2" /> প্রিন্ট করুন</Button>
                        </div>
                    </div>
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
  return (
    <div className="space-y-6">
      <h2 className="font-headline text-3xl font-bold text-primary">ফলাফল ম্যানেজমেন্ট</h2>
      <Tabs defaultValue="entry-junior" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
          <TabsTrigger value="entry-junior"><PencilLine className="mr-2" />নম্বর ইনপুট (৬ষ্ঠ-৮ম)</TabsTrigger>
          <TabsTrigger value="entry-senior"><PencilLine className="mr-2" />নম্বর ইনপুট (৯ম-১০ম)</TabsTrigger>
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
