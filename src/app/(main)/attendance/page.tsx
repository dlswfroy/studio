
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format, formatISO, parse } from 'date-fns';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  CheckCircle2,
  Printer,
  Save,
  Send,
  CalendarPlus,
  BarChart,
  UserCheck,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { DatePicker } from '@/components/ui/datepicker';
import type { Student, Attendance } from '@/lib/types';
import { useFirestore, useCollection, useDoc } from '@/firebase';
import { collection, query, where, doc, setDoc, serverTimestamp } from 'firebase/firestore';

const attendanceSchema = z.object({
  students: z.array(
    z.object({
      id: z.string(),
      roll: z.string(),
      name: z.string(),
      status: z.enum(['present', 'absent'], {
        required_error: 'হাজিরা আবশ্যক',
      }),
    })
  ),
});

type AttendanceFormData = z.infer<typeof attendanceSchema>;

const classOptions = [
  { value: '6', label: 'ষষ্ঠ' },
  { value: '7', label: 'সপ্তম' },
  { value: '8', label: 'অষ্টম' },
  { value: '9', label: 'নবম' },
  { value: '10', label: 'দশম' },
];

function AttendanceTaking() {
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>(format(new Date(), 'MM/dd/yyyy'));
  const { toast } = useToast();
  
  const dateObj = useMemo(() => parse(selectedDate, 'MM/dd/yyyy', new Date()), [selectedDate]);
  const isHoliday = !isNaN(dateObj.getTime()) && dateObj.getDay() === 5; // Friday is holiday in Bangladesh

  const firestore = useFirestore();

  // Check for existing attendance record
  const attendanceDocId = useMemo(() => {
    if (!selectedClass || !selectedDate || isNaN(dateObj.getTime())) return null;
    return `${format(dateObj, 'yyyy-MM-dd')}_${selectedClass}`;
  }, [selectedClass, selectedDate, dateObj]);

  const attendanceRef = useMemo(() => {
      if (!firestore || !attendanceDocId) return null;
      return doc(firestore, 'attendance', attendanceDocId);
  }, [firestore, attendanceDocId]);

  const { data: existingAttendance, loading: loadingAttendanceRecord } = useDoc<Attendance>(attendanceRef);


  const studentsQuery = useMemo(() => {
    if (!firestore || !selectedClass) return null;
    return query(collection(firestore, 'students'), where('class', '==', selectedClass));
  }, [firestore, selectedClass]);
  
  const { data: studentList, loading: loadingStudents } = useCollection<Student>(studentsQuery);

  const { control, handleSubmit, setValue, reset, watch } = useForm<AttendanceFormData>({
    resolver: zodResolver(attendanceSchema),
    defaultValues: { students: [] },
  });

  const { fields, replace } = useFieldArray({ control, name: 'students' });
  const studentData = watch('students');
  
  useEffect(() => {
    if (studentList && !existingAttendance) {
        const formattedStudents = studentList.sort((a, b) => parseInt(a.roll) - parseInt(b.roll)).map(s => ({ id: s.id, roll: s.roll, name: s.name_bn, status: 'present' as 'present' | 'absent' }));
        replace(formattedStudents);
    } else {
        replace([]);
    }
  }, [studentList, existingAttendance, replace]);

  const showPlaceholderToast = (featureName: string) => {
    toast({
        title: 'শীঘ্রই আসছে!',
        description: `${featureName} ফিচারটি এখনো নির্মাণাধীন।`,
    });
  };
  
  const markAllPresent = () => {
     const updatedStudents = studentData.map(s => ({ ...s, status: 'present' as 'present' }));
     setValue('students', updatedStudents);
  };

  const onSubmit = async (data: AttendanceFormData) => {
    if (!firestore || !selectedClass || !selectedDate || !attendanceDocId) {
        toast({ variant: 'destructive', title: 'ত্রুটি', description: 'অনুগ্রহ করে শ্রেণি ও তারিখ নির্বাচন করুন।'});
        return;
    }

    const studentStatusMap: { [studentId: string]: 'present' | 'absent' } = {};
    data.students.forEach(student => {
        studentStatusMap[student.id] = student.status;
    });

    try {
        await setDoc(attendanceDocId, {
            date: formatISO(dateObj, { representation: 'date' }), // 'YYYY-MM-DD'
            classId: selectedClass,
            studentStatus: studentStatusMap,
            createdAt: serverTimestamp(),
        }, { merge: true });

        toast({
          title: 'হাজিরা সেভ হয়েছে',
          description: `শ্রেণি ${selectedClass}-এর ${format(dateObj, 'P', { locale: bn })} তারিখের হাজিরা সফলভাবে সেভ করা হয়েছে।`,
        });

    } catch (error: any) {
         toast({ variant: 'destructive', title: 'সেভ করা যায়নি', description: error.message });
    }
  };
  
  return (
     <Card>
      <CardHeader>
        <CardTitle>দৈনিক হাজিরা গ্রহণ</CardTitle>
        <CardDescription>
          শ্রেণি ও তারিখ নির্বাচন করলেই শিক্ষার্থীর তালিকা চলে আসবে।
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select onValueChange={setSelectedClass}>
            <SelectTrigger><SelectValue placeholder="শ্রেণি নির্বাচন করুন" /></SelectTrigger>
            <SelectContent>
              {classOptions.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <DatePicker
            value={selectedDate}
            onChange={setSelectedDate}
          />
        </div>

        {isHoliday && selectedClass && (
            <div className="text-center p-6 bg-yellow-50 border border-yellow-200 rounded-md">
                <p className="font-semibold text-yellow-700">আজ সাপ্তাহিক ছুটির দিন। হাজিরা গ্রহণ বন্ধ রয়েছে।</p>
            </div>
        )}

        {selectedClass && !isHoliday && (
          <>
            {loadingAttendanceRecord ? (
                <div className="flex justify-center items-center h-40"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
            ) : existingAttendance ? (
                <div className="text-center p-6 bg-green-50 border border-green-200 rounded-md flex flex-col items-center gap-2">
                    <ShieldCheck className="w-8 h-8 text-green-600" />
                    <p className="font-semibold text-green-700">এই তারিখের হাজিরা ইতিমধ্যে নেওয়া হয়েছে।</p>
                    <p className="text-sm text-green-600">আপনি রিপোর্ট সেকশন থেকে এই দিনের রিপোর্ট দেখতে পারেন।</p>
                </div>
            ) : (
                <form onSubmit={handleSubmit(onSubmit)}>
                    {fields.length > 0 && !loadingStudents &&
                    <div className="flex justify-end mb-4">
                        <Button type="button" variant="outline" size="sm" onClick={markAllPresent}>
                            <CheckCircle2 className="mr-2 h-4 w-4" /> সকলকে উপস্থিত করুন
                        </Button>
                    </div>
                    }
                    <div className="overflow-x-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                        <TableRow>
                            <TableHead>রোল</TableHead>
                            <TableHead>শিক্ষার্থীর নাম</TableHead>
                            <TableHead className="text-right">হাজিরা</TableHead>
                        </TableRow>
                        </TableHeader>
                        <TableBody>
                        {loadingStudents ? (
                            <TableRow><TableCell colSpan={3} className="h-24 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" /></TableCell></TableRow>
                        ) : fields.length > 0 ? (
                            fields.map((field, index) => (
                            <TableRow key={field.id}>
                                <TableCell className="font-medium">{field.roll}</TableCell>
                                <TableCell>{field.name}</TableCell>
                                <TableCell className="text-right">
                                <Controller
                                    control={control}
                                    name={`students.${index}.status`}
                                    render={({ field: controllerField }) => (
                                    <RadioGroup
                                        onValueChange={controllerField.onChange}
                                        value={controllerField.value}
                                        className="inline-flex items-center gap-4"
                                    >
                                        <Label className="flex items-center gap-2 cursor-pointer text-green-600 font-medium">
                                        <RadioGroupItem value="present" id={`present-${index}`} />
                                        উপস্থিত
                                        </Label>
                                        <Label className="flex items-center gap-2 cursor-pointer text-red-600 font-medium">
                                        <RadioGroupItem value="absent" id={`absent-${index}`} />
                                        অনুপস্থিত
                                        </Label>
                                    </RadioGroup>
                                    )}
                                />
                                </TableCell>
                            </TableRow>
                            ))
                        ) : (
                            <TableRow>
                            <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                                {selectedClass ? 'এই শ্রেণির জন্য কোনো শিক্ষার্থীর তথ্য পাওয়া যায়নি।' : 'অনুগ্রহ করে একটি শ্রেণি নির্বাচন করুন।'}
                            </TableCell>
                            </TableRow>
                        )}
                        </TableBody>
                    </Table>
                    </div>
                    {fields.length > 0 && !loadingStudents && <CardFooter className="flex justify-end gap-2 pt-6">
                        <Button variant="destructive" type="button" onClick={() => showPlaceholderToast('SMS পাঠানো')}>
                        <Send className="mr-2 h-4 w-4" /> অনুপস্থিতদের SMS দিন
                        </Button>
                        <Button type="submit">
                        <Save className="mr-2 h-4 w-4" /> হাজিরা সেভ করুন
                        </Button>
                    </CardFooter>}
                </form>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

function AttendanceReport() {
    const { toast } = useToast();
    const [filterClass, setFilterClass] = useState<string>('');
    const [startDate, setStartDate] = useState<string>('');
    const [endDate, setEndDate] = useState<string>('');

    const showPlaceholderToast = (featureName: string) => {
        toast({
            title: 'শীঘ্রই আসছে!',
            description: `${featureName} ফিচারটি এখনো নির্মাণাধীন।`,
        });
    };
    
    // In a real app, this data would be fetched and calculated based on filters.
    const reportData: { id: string; roll: string; name: string; percentage: number }[] = [];

    return (
        <Card>
            <CardHeader>
                <CardTitle>হাজিরা রিপোর্ট</CardTitle>
                <CardDescription>মাসিক ও তারিখ অনুযায়ী শ্রেণিভিত্তিক উপস্থিতির হার দেখুন এবং প্রিন্ট করুন। ছুটির দিনগুলো মোট কার্যদিবস থেকে বাদ দেওয়া হয়েছে।</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    <Select onValueChange={setFilterClass}>
                        <SelectTrigger><SelectValue placeholder="শ্রেণি ফিল্টার করুন" /></SelectTrigger>
                        <SelectContent>
                            {classOptions.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                        </SelectContent>
                    </Select>
                     <DatePicker 
                        value={startDate}
                        onChange={setStartDate}
                        placeholder="শুরুর তারিখ"
                     />
                     <DatePicker 
                        value={endDate}
                        onChange={setEndDate}
                        placeholder="শেষ তারিখ"
                     />
                      <Button disabled={!filterClass || !startDate || !endDate} onClick={() => showPlaceholderToast('রিপোর্ট প্রিন্ট')}>
                        <Printer className="mr-2 h-4 w-4" /> রিপোর্ট প্রিন্ট করুন
                      </Button>
                </div>
                 <div className="overflow-x-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>রোল</TableHead>
                                <TableHead>নাম</TableHead>
                                <TableHead>মাস</TableHead>
                                <TableHead className="text-right">উপস্থিতির হার</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filterClass && reportData.length > 0 ? (
                                reportData.map(student => (
                                     <TableRow key={student.id}>
                                        <TableCell>{student.roll}</TableCell>
                                        <TableCell>{student.name}</TableCell>
                                        <TableCell>{format(new Date(), 'MMMM', {locale: bn})}</TableCell>
                                        <TableCell className={cn("text-right font-bold", student.percentage < 85 ? "text-red-500" : "text-green-600")}>
                                            {student.percentage}%
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-24 text-center">রিপোর্ট দেখার জন্য শ্রেণি এবং তারিখ নির্বাচন করুন।</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    )
}

function AddHoliday() {
    const { toast } = useToast();
    const [holidayDate, setHolidayDate] = useState<string>('');
    const [holidayReason, setHolidayReason] = useState('');

    const handleAddHoliday = () => {
        if (holidayDate && holidayReason) {
            const dateObj = new Date(holidayDate);
            if (isNaN(dateObj.getTime())) {
                toast({
                    variant: 'destructive',
                    title: "ত্রুটি",
                    description: "অনুগ্রহ করে একটি সঠিক তারিখ ইনপুট করুন (mm/dd/yyyy)।",
                });
                return;
            }
            console.log({ date: dateObj, reason: holidayReason });
            toast({
                title: "ছুটি যোগ হয়েছে",
                description: `${format(dateObj, 'P', {locale: bn})} তারিখটি "${holidayReason}" এর জন্য ছুটির তালিকাভুক্ত করা হয়েছে।`,
            });
            setHolidayDate('');
            setHolidayReason('');
        } else {
             toast({
                variant: 'destructive',
                title: "ত্রুটি",
                description: "অনুগ্রহ করে তারিখ এবং ছুটির কারণ উভয়ই উল্লেখ করুন।",
            });
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>অতিরিক্ত ছুটি যোগ করুন</CardTitle>
                <CardDescription>সরকারি ছুটি ব্যতীত অন্য কোনো বিশেষ প্রয়োজনে ছুটি যোগ করুন।</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <DatePicker 
                        placeholder="mm/dd/yyyy"
                        value={holidayDate}
                        onChange={setHolidayDate}
                    />
                    <Input placeholder="ছুটির কারণ" value={holidayReason} onChange={(e) => setHolidayReason(e.target.value)} />
                 </div>
            </CardContent>
            <CardFooter className="justify-end">
                <Button onClick={handleAddHoliday}><CalendarPlus className="mr-2 h-4 w-4"/> ছুটি যোগ করুন</Button>
            </CardFooter>
        </Card>
    )
}


export default function AttendancePage() {
  return (
    <div className="space-y-6">
      <h2 className="font-headline text-3xl font-bold text-primary">ডিজিটাল হাজিরা ও রিপোর্ট</h2>
      <Tabs defaultValue="attendance" className="w-full">
        <TabsList className="grid w-full grid-cols-1 md:grid-cols-2">
          <TabsTrigger value="attendance"><UserCheck className="mr-2 h-4 w-4" />হাজিরা গ্রহণ</TabsTrigger>
          <TabsTrigger value="report"><BarChart className="mr-2 h-4 w-4" />রিপোর্ট ও ছুটি</TabsTrigger>
        </TabsList>

        <TabsContent value="attendance">
            <AttendanceTaking />
        </TabsContent>
        <TabsContent value="report" className="space-y-6">
            <AttendanceReport />
            <AddHoliday />
        </TabsContent>
      </Tabs>
    </div>
  );
}
