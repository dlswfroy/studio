
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format, formatISO, parse, eachDayOfInterval } from 'date-fns';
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
  Trash2,
  CalendarX,
  UserX,
} from 'lucide-react';
import { DatePicker } from '@/components/ui/datepicker';
import type { Student, Attendance, Holiday } from '@/lib/types';
import { useFirestore, useCollection, useDoc, useMemoFirebase } from '@/firebase';
import { collection, query, where, doc, setDoc, serverTimestamp, getDocs, addDoc, deleteDoc, orderBy } from 'firebase/firestore';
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
import { sendSmsToGuardians, type SendSmsInput } from '@/ai/flows/send-sms-flow';
import { useUserSession } from '@/context/user-session-context';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';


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
  const [isSendingSms, setIsSendingSms] = useState(false);
  const { session } = useUserSession();
  
  const firestore = useFirestore();

  const holidaysQuery = useMemoFirebase(() => (firestore && session ? collection(firestore, 'holidays') : null), [firestore, session]);
  const { data: holidays, loading: loadingHolidays } = useCollection<Holiday>(holidaysQuery);

  const dateObj = useMemo(() => parse(selectedDate, 'MM/dd/yyyy', new Date()), [selectedDate]);
  const isWeekend = !isNaN(dateObj.getTime()) && (dateObj.getDay() === 5 || dateObj.getDay() === 6); // Friday & Saturday are weekend
  
  const holidayRecord = useMemo(() => {
    if (loadingHolidays || !holidays || isNaN(dateObj.getTime())) return null;
    const formattedDate = format(dateObj, 'yyyy-MM-dd');
    return holidays.find(h => h.date === formattedDate);
  }, [holidays, dateObj, loadingHolidays]);

  const isHoliday = isWeekend || !!holidayRecord;

  // Check for existing attendance record
  const attendanceDocId = useMemo(() => {
    if (!selectedClass || !selectedDate || isNaN(dateObj.getTime())) return null;
    return `${format(dateObj, 'yyyy-MM-dd')}_${selectedClass}`;
  }, [selectedClass, selectedDate, dateObj]);

  const attendanceRef = useMemoFirebase(() => {
      if (!firestore || !attendanceDocId || !session) return null;
      return doc(firestore, 'attendance', attendanceDocId);
  }, [firestore, attendanceDocId, session]);

  const { data: existingAttendance, loading: loadingAttendanceRecord } = useDoc<Attendance>(attendanceRef);


  const studentsQuery = useMemoFirebase(() => {
    if (!firestore || !selectedClass || !session) return null;
    return query(collection(firestore, 'students'), where('class', '==', selectedClass));
  }, [firestore, selectedClass, session]);
  
  const { data: studentList, loading: loadingStudents } = useCollection<Student>(studentsQuery);

  const { control, handleSubmit, setValue, reset, watch } = useForm<AttendanceFormData>({
    resolver: zodResolver(attendanceSchema),
    defaultValues: { students: [] },
  });

  const { fields, replace } = useFieldArray({ control, name: 'students' });
  const studentData = watch('students');

  type ViewState = 'initial' | 'loading' | 'holiday' | 'taken' | 'form';
  const [view, setView] = useState<ViewState>('initial');

  useEffect(() => {
    if (!selectedClass) {
        setView('initial');
        return;
    }
    if (loadingHolidays || loadingAttendanceRecord || loadingStudents) {
        setView('loading');
        return;
    }
    if (isHoliday) {
        setView('holiday');
        return;
    }
    if (existingAttendance) {
        setView('taken');
        return;
    }
    if (studentList) { 
        setView('form');
    }
  }, [selectedClass, loadingHolidays, loadingAttendanceRecord, loadingStudents, isHoliday, existingAttendance, studentList]);

  const absentStudents = studentData?.filter(s => s.status === 'absent') ?? [];
  const presentStudents = studentData?.filter(s => s.status === 'present') ?? [];
  
  useEffect(() => {
    if (view === 'form' && studentList) {
        const formattedStudents = studentList.sort((a, b) => parseInt(a.roll) - parseInt(b.roll)).map(s => ({ id: s.id, roll: s.roll, name: s.name_bn, status: 'present' as 'present' | 'absent' }));
        replace(formattedStudents);
    } else {
        replace([]);
    }
  }, [view, studentList, replace]);

  const handleSendSms = async () => {
    const absentStudentsWithDetails = absentStudents.map(absentee => {
        const fullDetail = studentList?.find(s => s.id === absentee.id);
        return {
            studentName: absentee.name,
            roll: absentee.roll,
            mobile: fullDetail?.mobile || '',
        }
    }).filter(s => s.mobile); // Filter out students with no mobile number

    if (absentStudentsWithDetails.length === 0) {
        toast({
            variant: 'destructive',
            title: 'কোনো মোবাইল নম্বর পাওয়া যায়নি',
            description: 'অনুপস্থিত শিক্ষার্থীদের অভিভাবকদের মোবাইল নম্বর পাওয়া যায়নি।',
        });
        return;
    }
    setIsSendingSms(true);
    try {
        const result = await sendSmsToGuardians(absentStudentsWithDetails);
        if (result.success) {
            toast({
                title: 'SMS পাঠানো হয়েছে',
                description: result.message,
            });
        } else {
            throw new Error(result.message);
        }
    } catch (e: any) {
        toast({
            variant: 'destructive',
            title: 'SMS পাঠানো ব্যর্থ হয়েছে',
            description: e.message || 'একটি অপ্রত্যাশিত ত্রুটি ঘটেছে।',
        });
    } finally {
        setIsSendingSms(false);
    }
  };

  const markAllPresent = () => {
     const updatedStudents = studentData.map(s => ({ ...s, status: 'present' as 'present' }));
     setValue('students', updatedStudents);
  };

  const onSubmit = (data: AttendanceFormData) => {
    if (!firestore || !selectedClass || !selectedDate || !attendanceDocId) {
        toast({ variant: 'destructive', title: 'ত্রুটি', description: 'অনুগ্রহ করে শ্রেণি ও তারিখ নির্বাচন করুন।'});
        return;
    }

    if (!session) {
        toast({ variant: 'destructive', title: 'ত্রুটি', description: 'ব্যবহারকারীর সেশন খুঁজে পাওয়া যায়নি। অনুগ্রহ করে আবার লগইন করুন।'});
        return;
    }

    const studentStatusMap: { [studentId: string]: 'present' | 'absent' } = {};
    data.students.forEach(student => {
        studentStatusMap[student.id] = student.status;
    });

    const docRef = doc(firestore, "attendance", attendanceDocId);
    const dataToSet = {
        id: attendanceDocId,
        date: format(dateObj, 'yyyy-MM-dd'),
        classId: selectedClass,
        studentStatus: studentStatusMap,
        createdAt: serverTimestamp(),
        takenById: session.id,
        takenByName: session.name,
    };

    setDoc(docRef, dataToSet, { merge: true })
      .then(() => {
          toast({
            title: 'হাজিরা সেভ হয়েছে',
            description: `শ্রেণি ${selectedClass}-এর ${format(dateObj, 'P', { locale: bn })} তারিখের হাজিরা সফলভাবে সেভ করা হয়েছে।`,
          });
      })
      .catch((serverError) => {
          const permissionError = new FirestorePermissionError({
            path: docRef.path,
            operation: 'write',
            requestResourceData: dataToSet,
          });
          errorEmitter.emit('permission-error', permissionError);
      });
  };
  
  const renderContent = () => {
    switch(view) {
        case 'loading':
            return <div className="flex justify-center items-center h-40"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
        
        case 'holiday':
            return (
                <div className="text-center p-6 bg-yellow-50 border border-yellow-200 rounded-md flex flex-col items-center gap-2">
                     <CalendarX className="w-8 h-8 text-yellow-600" />
                    <p className="font-semibold text-yellow-700">আজ ছুটির দিন।</p>
                    <p className="text-sm text-yellow-600">কারণ: {isWeekend ? 'সাপ্তাহিক ছুটি' : holidayRecord?.reason}</p>
                </div>
            );
        
        case 'taken':
            return (
                <div className="text-center p-6 bg-green-50 border border-green-200 rounded-md flex flex-col items-center gap-2">
                    <ShieldCheck className="w-8 h-8 text-green-600" />
                    <p className="font-semibold text-green-700">এই তারিখের হাজিরা ইতিমধ্যে নেওয়া হয়েছে।</p>
                    <p className="text-sm text-green-600">
                        হাজিরা নিয়েছেন: <span className="font-bold">{existingAttendance?.takenByName || '(পূর্বের রেকর্ড)'}</span>
                    </p>
                    <p className="text-sm text-green-600">আপনি রিপোর্ট সেকশন থেকে এই দিনের রিপোর্ট দেখতে পারেন।</p>
                </div>
            );
        
        case 'form':
            return (
                <form onSubmit={handleSubmit(onSubmit)}>
                    {fields.length > 0 ? (
                        <>
                         <div className="flex justify-between items-center mb-4 border-b pb-4">
                             <h3 className="text-lg font-semibold text-primary">শিক্ষার্থীর তালিকা ({fields.length} জন)</h3>
                             <div className="flex items-center gap-6">
                                 <div className="flex items-center gap-4 text-base font-bold">
                                     <span className="text-green-600 flex items-center gap-2" title="উপস্থিত"><UserCheck /> {presentStudents.length}</span>
                                     <span className="text-red-600 flex items-center gap-2" title="অনুপস্থিত"><UserX /> {absentStudents.length}</span>
                                 </div>
                                 <Button type="button" variant="outline" size="sm" onClick={markAllPresent}>
                                     <CheckCircle2 className="mr-2 h-4 w-4" /> সকলকে উপস্থিত করুন
                                 </Button>
                             </div>
                         </div>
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
                              {fields.map((field, index) => (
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
                              ))}
                              </TableBody>
                          </Table>
                        </div>
                        </>
                    ) : (
                        <div className="h-40 flex items-center justify-center text-center text-muted-foreground rounded-lg border border-dashed">
                          {selectedClass ? 'এই শ্রেণির জন্য কোনো শিক্ষার্থীর তথ্য পাওয়া যায়নি।\nপ্রথমে "নতুন শিক্ষার্থী যোগ" পাতা থেকে শিক্ষার্থী যোগ করুন।' : 'অনুগ্রহ করে একটি শ্রেণি নির্বাচন করুন।'}
                        </div>
                    )}

                    {fields.length > 0 && (
                        <div className="mt-8">
                            {absentStudents.length > 0 && (
                            <Card className="bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800/30">
                                <CardHeader>
                                <CardTitle className="text-lg text-red-700 dark:text-red-400">
                                    অনুপস্থিত শিক্ষার্থীর তালিকা ({absentStudents.length} জন)
                                </CardTitle>
                                <CardDescription className="text-red-600 dark:text-red-400/80">
                                    নিচের তালিকাটি বর্তমানে অনুপস্থিত হিসেবে চিহ্নিত শিক্ষার্থীদের দেখাচ্ছে।
                                </CardDescription>
                                </CardHeader>
                                <CardContent>
                                <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-2">
                                    {absentStudents.map((student) => (
                                    <li key={student.id} className="text-sm font-medium text-red-900 dark:text-red-200">
                                        <span className="font-bold">রোল: {student.roll}</span> - {student.name}
                                    </li>
                                    ))}
                                </ul>
                                </CardContent>
                                <CardFooter>
                                <Button variant="destructive" type="button" onClick={handleSendSms} disabled={isSendingSms}>
                                    {isSendingSms ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                                    {absentStudents.length} জন অনুপস্থিতকে SMS পাঠান
                                </Button>
                                </CardFooter>
                            </Card>
                            )}
                        </div>
                    )}
                    
                    {fields.length > 0 && <CardFooter className="flex justify-end gap-2 pt-6 px-0">
                        <Button type="submit">
                        <Save className="mr-2 h-4 w-4" /> হাজিরা সেভ করুন
                        </Button>
                    </CardFooter>}
                </form>
            );
        case 'initial':
        default:
            return (
                <div className="h-40 flex items-center justify-center text-center text-muted-foreground rounded-lg border border-dashed">
                    অনুগ্রহ করে একটি শ্রেণি নির্বাচন করুন।
                </div>
            );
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
          <Select onValueChange={setSelectedClass} value={selectedClass}>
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

        {renderContent()}
        
      </CardContent>
    </Card>
  );
}

function DailyAbsenteeList() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { session } = useUserSession();
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [absentStudents, setAbsentStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sendingSmsId, setSendingSmsId] = useState<string | null>(null);

  const studentsQuery = useMemoFirebase(() => (firestore && session ? collection(firestore, 'students') : null), [firestore, session]);
  const { data: allStudents, loading: loadingStudents } = useCollection<Student>(studentsQuery);

  const today = useMemo(() => format(new Date(), 'yyyy-MM-dd'), []);
  const attendanceQuery = useMemoFirebase(() => (
    firestore && session ? query(collection(firestore, 'attendance'), where('date', '==', today)) : null
  ), [firestore, session, today]);
  const { data: todaysAttendance, loading: loadingAttendance } = useCollection<Attendance>(todaysAttendance);

  useEffect(() => {
    if (!selectedClass) {
      setAbsentStudents([]);
      return;
    }
    if (loadingStudents || loadingAttendance) {
      setIsLoading(true);
      return;
    }

    setIsLoading(true);
    
    const studentsInClass = allStudents?.filter(s => s.class === selectedClass) || [];
    const attendanceRecord = todaysAttendance?.find(a => a.classId === selectedClass);

    if (attendanceRecord) {
      const absentIds = Object.keys(attendanceRecord.studentStatus).filter(
        studentId => attendanceRecord.studentStatus[studentId] === 'absent'
      );
      const absentees = studentsInClass.filter(student => absentIds.includes(student.id))
        .sort((a,b) => parseInt(a.roll) - parseInt(b.roll));
      setAbsentStudents(absentees);
    } else {
      setAbsentStudents([]); // No attendance record for this class today
    }
    
    setIsLoading(false);
  }, [selectedClass, allStudents, todaysAttendance, loadingStudents, loadingAttendance]);

  const executeSmsSend = async (students: SendSmsInput, studentId: string) => {
      setSendingSmsId(studentId);
      try {
          const result = await sendSmsToGuardians(students);
          if (result.success) {
              toast({
                  title: 'SMS পাঠানো হয়েছে',
                  description: result.message,
              });
          } else {
              throw new Error(result.message);
          }
      } catch (e: any) {
          toast({
              variant: 'destructive',
              title: 'SMS পাঠানো ব্যর্থ হয়েছে',
              description: e.message || 'একটি অপ্রত্যাশিত ত্রুটি ঘটেছে।',
          });
      } finally {
          setSendingSmsId(null);
      }
  }

  const handleSendSingleSms = async (student: Student) => {
    if (!student.mobile) {
        toast({
            variant: 'destructive',
            title: 'মোবাইল নম্বর নেই',
            description: `${student.name_bn}-এর অভিভাবকের মোবাইল নম্বর পাওয়া যায়নি।`,
        });
        return;
    }
    const studentToSend: SendSmsInput = [{
        studentName: student.name_bn,
        roll: student.roll,
        mobile: student.mobile,
    }];
    await executeSmsSend(studentToSend, student.id);
  };

  const handleSendAllSms = async () => {
    const absentStudentsWithDetails: SendSmsInput = absentStudents.map(student => ({
        studentName: student.name_bn,
        roll: student.roll,
        mobile: student.mobile,
    })).filter(s => s.mobile);

    if (absentStudentsWithDetails.length === 0) {
        toast({
            variant: 'destructive',
            title: 'কোনো মোবাইল নম্বর পাওয়া যায়নি',
            description: 'অনুপস্থিত শিক্ষার্থীদের অভিভাবকদের মোবাইল নম্বর পাওয়া যায়নি।',
        });
        return;
    }
    await executeSmsSend(absentStudentsWithDetails, 'all');
  };


  return (
    <Card>
      <CardHeader>
        <CardTitle>শ্রেণিভিত্তিক আজকের অনুপস্থিত তালিকা</CardTitle>
        <CardDescription>যেকোনো শ্রেণির আজকের অনুপস্থিত শিক্ষার্থীদের তালিকা দেখুন এবং তাদের অভিভাবকদের মেসেজ পাঠান।</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Select onValueChange={setSelectedClass} value={selectedClass}>
          <SelectTrigger className="md:w-1/4">
            <SelectValue placeholder="একটি শ্রেণি নির্বাচন করুন" />
          </SelectTrigger>
          <SelectContent>
            {classOptions.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
          </SelectContent>
        </Select>
        
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>রোল</TableHead>
                <TableHead>শিক্ষার্থীর নাম</TableHead>
                <TableHead>অভিভাবকের মোবাইল</TableHead>
                <TableHead className="text-right">অ্যাকশন</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={4} className="h-24 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" /></TableCell></TableRow>
              ) : absentStudents.length > 0 ? (
                absentStudents.map(student => (
                  <TableRow key={student.id}>
                    <TableCell>{student.roll}</TableCell>
                    <TableCell>{student.name_bn}</TableCell>
                    <TableCell>{student.mobile}</TableCell>
                    <TableCell className="text-right">
                       <Button size="sm" variant="outline" onClick={() => handleSendSingleSms(student)} disabled={!!sendingSmsId}>
                          {sendingSmsId === student.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Send className="mr-2 h-4 w-4"/>}
                          SMS পাঠান
                       </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                    {selectedClass ? 'আজ এই শ্রেণির হাজিরা নেওয়া হয়নি অথবা সবাই উপস্থিত।' : 'অনুগ্রহ করে একটি শ্রেণি নির্বাচন করুন।'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      {selectedClass && absentStudents.length > 0 && (
        <CardFooter>
          <Button variant="destructive" onClick={handleSendAllSms} disabled={!!sendingSmsId}>
             {sendingSmsId === 'all' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
             সবাইকে SMS পাঠান ({absentStudents.length} জন)
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}


interface ReportData {
    id: string;
    roll: string;
    name: string;
    totalWorkingDays: number;
    presentDays: number;
    percentage: number;
}

function AttendanceReport() {
    const { toast } = useToast();
    const firestore = useFirestore();
    const [filterClass, setFilterClass] = useState<string>('');
    const [startDate, setStartDate] = useState<string>('');
    const [endDate, setEndDate] = useState<string>('');
    const [reportData, setReportData] = useState<ReportData[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const handleGenerateReport = async () => {
        if (!filterClass || !startDate || !endDate || !firestore) {
            toast({ variant: "destructive", title: "ত্রুটি", description: "রিপোর্ট তৈরি করতে শ্রেণি এবং তারিখের ব্যপ্তি নির্বাচন করুন।" });
            return;
        }
        setIsLoading(true);
        setReportData([]);

        try {
            const formattedStartDate = format(new Date(startDate), 'yyyy-MM-dd');
            const formattedEndDate = format(new Date(endDate), 'yyyy-MM-dd');

            // 1. Fetch students of the class
            const studentQuery = query(collection(firestore, 'students'), where('class', '==', filterClass));
            const studentSnapshot = await getDocs(studentQuery);
            const students = studentSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student));

            if (students.length === 0) {
                toast({ title: "তথ্য নেই", description: "এই শ্রেণিতে কোনো শিক্ষার্থী পাওয়া যায়নি।" });
                setIsLoading(false);
                return;
            }

            // 2. Fetch all attendance records for the class
            const attendanceQuery = query(
                collection(firestore, 'attendance'),
                where('classId', '==', filterClass)
            );
            const attendanceSnapshot = await getDocs(attendanceQuery);
            const allAttendanceForClass = attendanceSnapshot.docs.map(doc => doc.data() as Attendance);

            // 3. Filter by date on the client
            const attendanceRecords = allAttendanceForClass.filter(record => {
                return record.date >= formattedStartDate && record.date <= formattedEndDate;
            });


            const totalWorkingDays = attendanceRecords.length;

            if (totalWorkingDays === 0) {
                toast({ title: "তথ্য নেই", description: "এই তারিখের মধ্যে কোনো কার্যদিবস পাওয়া যায়নি।" });
                setIsLoading(false);
                return;
            }

            // 4. Calculate stats for each student
            const newReportData = students.map(student => {
                const presentDays = attendanceRecords.reduce((count, record) => {
                    if (record.studentStatus[student.id] === 'present') {
                        return count + 1;
                    }
                    return count;
                }, 0);
                const percentage = totalWorkingDays > 0 ? Math.round((presentDays / totalWorkingDays) * 100) : 0;
                return {
                    id: student.id,
                    roll: student.roll,
                    name: student.name_bn,
                    totalWorkingDays,
                    presentDays,
                    percentage,
                };
            }).sort((a,b) => parseInt(a.roll) - parseInt(b.roll));

            setReportData(newReportData);
            toast({ title: "রিপোর্ট প্রস্তুত", description: `${students.length} জন শিক্ষার্থীর রিপোর্ট তৈরি হয়েছে।` });

        } catch (error: any) {
            console.error(error);
            // Firebase usually gives a helpful error message with a link to create the index
            toast({ variant: "destructive", title: "রিপোর্ট তৈরিতে ত্রুটি", description: "একটি সমস্যা হয়েছে। ডাটাবেজ ইন্ডেক্স তৈরি করতে হতে পারে। কনসোল দেখুন।" });
        } finally {
            setIsLoading(false);
        }
    };

    const showPlaceholderToast = (featureName: string) => {
        toast({
            title: 'শীঘ্রই আসছে!',
            description: `${featureName} ফিচারটি এখনো নির্মাণাধীন।`,
        });
    };
    

    return (
        <Card>
            <CardHeader>
                <CardTitle>হাজিরা রিপোর্ট</CardTitle>
                <CardDescription>মাসিক ও তারিখ অনুযায়ী শ্রেণিভিত্তিক উপস্থিতির হার দেখুন এবং প্রিন্ট করুন।</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    <Select onValueChange={setFilterClass} value={filterClass}>
                        <SelectTrigger><SelectValue placeholder="শ্রেণি ফিল্টার করুন" /></SelectTrigger>
                        <SelectContent>
                            {classOptions.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                        </SelectContent>
                    </Select>
                     <DatePicker 
                        value={startDate}
                        onChange={setStartDate}
                        placeholder="შুরুর তারিখ"
                     />
                     <DatePicker 
                        value={endDate}
                        onChange={setEndDate}
                        placeholder="শেষ তারিখ"
                     />
                      <div className="flex gap-2">
                        <Button onClick={handleGenerateReport} disabled={isLoading} className="flex-1">
                          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <BarChart className="mr-2 h-4 w-4"/>}
                          রিপোর্ট তৈরি করুন
                        </Button>
                        <Button disabled={reportData.length === 0} onClick={() => showPlaceholderToast('রিপোর্ট প্রিন্ট')}>
                          <Printer className="h-4 w-4" />
                        </Button>
                      </div>
                </div>
                 <div className="overflow-x-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>রোল</TableHead>
                                <TableHead>নাম</TableHead>
                                <TableHead className="text-center">মোট কার্যদিবস</TableHead>
                                <TableHead className="text-center">মোট উপস্থিত</TableHead>
                                <TableHead className="text-right">উপস্থিতির হার</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" /></TableCell>
                                </TableRow>
                            ) : reportData.length > 0 ? (
                                reportData.map(student => (
                                     <TableRow key={student.id}>
                                        <TableCell>{student.roll}</TableCell>
                                        <TableCell>{student.name}</TableCell>
                                        <TableCell className="text-center">{student.totalWorkingDays}</TableCell>
                                        <TableCell className="text-center">{student.presentDays}</TableCell>
                                        <TableCell className={cn("text-right font-bold", student.percentage < 80 ? "text-red-500" : "text-green-600")}>
                                            {student.percentage}%
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">রিপোর্ট দেখার জন্য শ্রেণি এবং তারিখ নির্বাচন করুন।</TableCell>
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
    const firestore = useFirestore();
    const { session } = useUserSession();
    const [holidayDate, setHolidayDate] = useState<string>('');
    const [holidayReason, setHolidayReason] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const holidaysQuery = useMemoFirebase(() => (firestore && session ? query(collection(firestore, 'holidays'), orderBy('date', 'desc')) : null), [firestore, session]);
    const { data: holidays, loading: loadingHolidays } = useCollection<Holiday>(holidaysQuery);

    const handleAddHoliday = () => {
        if (!holidayDate || !holidayReason) {
            toast({ variant: "destructive", title: "ত্রুটি", description: "অনুগ্রহ করে তারিখ এবং ছুটির কারণ উভয়ই উল্লেখ করুন।" });
            return;
        }
        if (!firestore) return;
        
        setIsSubmitting(true);
        const dateObj = new Date(holidayDate);
        if (isNaN(dateObj.getTime())) {
            toast({ variant: 'destructive', title: "ত্রুটি", description: "অনুগ্রহ করে একটি সঠিক তারিখ ইনপুট করুন (mm/dd/yyyy)।" });
            setIsSubmitting(false);
            return;
        }
        const formattedDate = format(dateObj, 'yyyy-MM-dd');
        
        const holidaysCollection = collection(firestore, 'holidays');
        const dataToAdd = {
            date: formattedDate,
            reason: holidayReason,
            createdAt: serverTimestamp(),
        };

        addDoc(holidaysCollection, dataToAdd)
            .then(() => {
                toast({
                    title: "ছুটি যোগ হয়েছে",
                    description: `${format(dateObj, 'P', {locale: bn})} তারিখটি "${holidayReason}" এর জন্য ছুটির তালিকাভুক্ত করা হয়েছে।`,
                });
                setHolidayDate('');
                setHolidayReason('');
            })
            .catch((serverError) => {
                const permissionError = new FirestorePermissionError({
                  path: holidaysCollection.path,
                  operation: 'create',
                  requestResourceData: dataToAdd,
                });
                errorEmitter.emit('permission-error', permissionError);
            })
            .finally(() => {
                setIsSubmitting(false);
            });
    };

    const handleDeleteHoliday = (id: string) => {
        if (!firestore) return;
        const docRef = doc(firestore, 'holidays', id);
        deleteDoc(docRef)
            .then(() => {
                toast({ title: "ছুটি মুছে ফেলা হয়েছে", variant: "destructive" });
            })
            .catch((serverError) => {
                const permissionError = new FirestorePermissionError({
                  path: docRef.path,
                  operation: 'delete',
                });
                errorEmitter.emit('permission-error', permissionError);
            });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>অতিরিক্ত ছুটি যোগ করুন</CardTitle>
                <CardDescription>সরকারি ছুটি ব্যতীত অন্য কোনো বিশেষ প্রয়োজনে ছুটি যোগ করুন। যোগ করা তারিখে হাজিরা গ্রহণ বন্ধ থাকবে।</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 {session?.role === 'admin' && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <DatePicker 
                            placeholder="mm/dd/yyyy"
                            value={holidayDate}
                            onChange={setHolidayDate}
                        />
                        <Input placeholder="ছুটির কারণ" value={holidayReason} onChange={(e) => setHolidayReason(e.target.value)} />
                        <Button onClick={handleAddHoliday} disabled={isSubmitting}>
                            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CalendarPlus className="mr-2 h-4 w-4"/>}
                            ছুটি যোগ করুন
                        </Button>
                    </div>
                 )}
                 <div className="mt-6">
                    <h4 className="font-semibold mb-2">যোগ করা ছুটির তালিকা</h4>
                     <div className="overflow-x-auto rounded-lg border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>তারিখ</TableHead>
                                    <TableHead>কারণ</TableHead>
                                    <TableHead className="text-right">অ্যাকশন</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loadingHolidays ? (
                                     <TableRow><TableCell colSpan={3} className="h-24 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" /></TableCell></TableRow>
                                ) : holidays && holidays.length > 0 ? (
                                    holidays.map(h => (
                                        <TableRow key={h.id}>
                                            <TableCell>{format(new Date(h.date), 'dd MMMM, yyyy', {locale: bn})}</TableCell>
                                            <TableCell>{h.reason}</TableCell>
                                            <TableCell className="text-right">
                                                {session?.role === 'admin' && (
                                                    <AlertDialog>
                                                        <AlertDialogTrigger asChild>
                                                            <Button variant="ghost" size="icon" className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                                                        </AlertDialogTrigger>
                                                        <AlertDialogContent>
                                                            <AlertDialogHeader>
                                                            <AlertDialogTitle>আপনি কি নিশ্চিত?</AlertDialogTitle>
                                                            <AlertDialogDescription>এই ছুটির রেকর্ডটি স্থায়ীভাবে মুছে যাবে।</AlertDialogDescription>
                                                            </AlertDialogHeader>
                                                            <AlertDialogFooter>
                                                            <AlertDialogCancel>বাতিল</AlertDialogCancel>
                                                            <AlertDialogAction onClick={() => handleDeleteHoliday(h.id)}>মুছে ফেলুন</AlertDialogAction>
                                                            </AlertDialogFooter>
                                                        </AlertDialogContent>
                                                    </AlertDialog>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow><TableCell colSpan={3} className="h-24 text-center text-muted-foreground">কোনো ছুটি যোগ করা হয়নি।</TableCell></TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                 </div>
            </CardContent>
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
            <DailyAbsenteeList />
            <AttendanceReport />
            <AddHoliday />
        </TabsContent>
      </Tabs>
    </div>
  );
}
