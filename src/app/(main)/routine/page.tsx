
'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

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
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, Edit, Trash2, Printer, Loader2 } from 'lucide-react';
import type { Routine, Staff } from '@/lib/types';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, query, where, getDocs, writeBatch } from 'firebase/firestore';
import { useUserSession } from '@/context/user-session-context';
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
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Form, FormField } from '@/components/ui/form';
import { cn } from '@/lib/utils';
import { defaultRoutine } from '@/lib/routine-data';
import { getTeacherIdForSubject, allSubjects } from '@/lib/teacher-subject-mapping';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';


// Helper function to convert English numerals to Bengali numerals
const toBengaliNumerals = (numStr: string) => {
  if (!numStr) return '';
  const bengaliNumerals: { [key: string]: string } = {
    '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪', '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯'
  };
  return String(numStr).replace(/[0-9]/g, (match) => bengaliNumerals[match]);
};


// Schema and Constants
const routineSchema = z.object({
  classId: z.string().min(1, 'শ্রেণি নির্বাচন করুন'),
  day: z.string().min(1, 'দিন নির্বাচন করুন'),
  period: z.string().min(1, 'পিরিয়ড নির্বাচন করুন'),
  subject: z.string().min(1, 'বিষয় আবশ্যক'),
  teacherId: z.string().min(1, 'শিক্ষক নির্বাচন করুন'),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "HH:MM format is required"),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "HH:MM format is required"),
  subject2: z.string().optional(),
  teacherId2: z.string().optional(),
}).refine(data => !data.subject2 || (data.subject2 && data.teacherId2), {
    message: "২য় বিষয়ের জন্য শিক্ষক নির্বাচন করুন",
    path: ["teacherId2"],
}).refine(data => !data.teacherId2 || (data.teacherId2 && data.subject2), {
    message: "২য় শিক্ষকের জন্য বিষয় আবশ্যক",
    path: ["subject2"],
});

const classOptions = [
    { value: '6', label: 'ষষ্ঠ' },
    { value: '7', label: 'সপ্তম' },
    { value: '8', label: 'অষ্টম' },
    { value: '9', label: 'নবম' },
    { value: '10', 'label': 'দশম' },
];

const daysOfWeek = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার'];
const periods = ['১ম', '২য়', '৩য়', '৪র্থ', '৫ম', '৬ষ্ঠ'];

// Analysis Component
function RoutineAnalysis({ routines, staffList, teacherColorMap }: { routines: Routine[], staffList: Staff[], teacherColorMap: Map<string, string> }) {
  const classAnalysis = useMemo(() => {
    if (!routines) return {};
    const analysis: { [classId: string]: { [subject: string]: number } } = {};
    
    routines.forEach(routine => {
      if (!analysis[routine.classId]) {
        analysis[routine.classId] = {};
      }
      if (!analysis[routine.classId][routine.subject]) {
        analysis[routine.classId][routine.subject] = 0;
      }
      analysis[routine.classId][routine.subject]++;

      if (routine.subject2) {
        if (!analysis[routine.classId][routine.subject2]) {
          analysis[routine.classId][routine.subject2] = 0;
        }
        analysis[routine.classId][routine.subject2]++;
      }
    });
    return analysis;
  }, [routines]);

  const teacherAnalysis = useMemo(() => {
    if (!routines || !staffList) return {};
    const analysis: { [teacherId: string]: { name: string, totalClasses: number, breakdown: { [classId: string]: { [subject: string]: number } } } } = {};
    
    staffList.forEach(teacher => {
        analysis[teacher.id] = { name: teacher.name, totalClasses: 0, breakdown: {} };
    });

    routines.forEach(routine => {
        const processTeacher = (teacherId: string, subject: string) => {
            if(analysis[teacherId]) {
                if (!analysis[teacherId].breakdown[routine.classId]) {
                    analysis[teacherId].breakdown[routine.classId] = {};
                }
                if (!analysis[teacherId].breakdown[routine.classId][subject]) {
                    analysis[teacherId].breakdown[routine.classId][subject] = 0;
                }
                analysis[teacherId].breakdown[routine.classId][subject]++;
                analysis[teacherId].totalClasses++;
            }
        };
        
        processTeacher(routine.teacherId, routine.subject);
        if (routine.teacherId2 && routine.subject2) {
            processTeacher(routine.teacherId2, routine.subject2);
        }
    });

    // Filter out teachers with no classes
    Object.keys(analysis).forEach(teacherId => {
        if(analysis[teacherId].totalClasses === 0) {
            delete analysis[teacherId];
        }
    });

    return analysis;
  }, [routines, staffList]);

  const teacherDailyAnalysis = useMemo(() => {
    if (!routines || !staffList) return {};
    
    const analysis: { [teacherId: string]: { name: string, dailyCounts: { [day: string]: { before: number, after: number } }, total: number } } = {};

    staffList.forEach(teacher => {
        analysis[teacher.id] = { 
            name: teacher.name, 
            dailyCounts: {
                'রবিবার': { before: 0, after: 0 },
                'সোমবার': { before: 0, after: 0 },
                'মঙ্গলবার': { before: 0, after: 0 },
                'বুধবার': { before: 0, after: 0 },
                'বৃহস্পতিবার': { before: 0, after: 0 },
            },
            total: 0
        };
    });
    
    const beforeBreakPeriods = ['১ম', '২য়', '৩য়'];

    routines.forEach(routine => {
        const isBeforeBreak = beforeBreakPeriods.includes(routine.period);
        
        const processTeacher = (teacherId: string) => {
            if(analysis[teacherId] && routine.day && analysis[teacherId].dailyCounts[routine.day]) {
                if(isBeforeBreak) {
                    analysis[teacherId].dailyCounts[routine.day].before++;
                } else {
                    analysis[teacherId].dailyCounts[routine.day].after++;
                }
                analysis[teacherId].total++;
            }
        };
        
        if (routine.teacherId) processTeacher(routine.teacherId);
        if (routine.teacherId2) processTeacher(routine.teacherId2);
    });

    // Filter out teachers with no classes
    Object.keys(analysis).forEach(teacherId => {
        if(analysis[teacherId].total === 0) {
            delete analysis[teacherId];
        }
    });

    return analysis;
  }, [routines, staffList]);

    const sixthPeriodAnalysis = useMemo(() => {
    if (!routines || !staffList) return [];
    
    const analysis: { [teacherName: string]: number } = {};

    const sixthPeriodRoutines = routines.filter(r => r.period === '৬ষ্ঠ');

    sixthPeriodRoutines.forEach(routine => {
        if (routine.teacherName) {
            analysis[routine.teacherName] = (analysis[routine.teacherName] || 0) + 1;
        }
        if (routine.teacherName2) {
            analysis[routine.teacherName2] = (analysis[routine.teacherName2] || 0) + 1;
        }
    });

    return Object.entries(analysis)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count);

  }, [routines, staffList]);

  const getClassName = (classId: string) => classOptions.find(c => c.value === classId)?.label || classId;

  if (!routines || routines.length === 0) return null;

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="font-headline text-3xl font-bold text-primary">রুটিন বিশ্লেষণ</CardTitle>
        <CardDescription>সাপ্তাহিক ক্লাস ও বিষয় বণ্টনের সারসংক্ষেপ।</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-lg text-primary mb-2 border-b pb-2">শ্রেণিভিত্তিক বিষয় সংখ্যা</h3>
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>শ্রেণি</TableHead>
                      <TableHead>বিষয়</TableHead>
                      <TableHead className="text-right">সপ্তাহে মোট ক্লাস</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Object.keys(classAnalysis).sort((a,b) => parseInt(a) - parseInt(b)).map(classId => {
                      const subjects = classAnalysis[classId];
                      const subjectEntries = Object.entries(subjects);
                      return subjectEntries.map(([subject, count], index) => (
                        <TableRow key={`${classId}-${subject}`}>
                          {index === 0 && <TableCell rowSpan={subjectEntries.length} className="font-semibold align-top border-r">{getClassName(classId)}</TableCell>}
                          <TableCell>{subject}</TableCell>
                          <TableCell className="text-right font-mono">{toBengaliNumerals(String(count))}</TableCell>
                        </TableRow>
                      ));
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-lg text-primary mb-2 border-b pb-2">শিক্ষকভিত্তিক ক্লাস সংখ্যা</h3>
              <div className="border rounded-lg overflow-y-auto max-h-[500px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>শিক্ষকের নাম</TableHead>
                      <TableHead>শ্রেণি</TableHead>
                      <TableHead>বিষয়</TableHead>
                      <TableHead className="text-right">ক্লাস সংখ্যা</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Object.entries(teacherAnalysis).sort((a, b) => b[1].totalClasses - a[1].totalClasses).map(([teacherId, teacherData]) => {
                        const { name, breakdown, totalClasses } = teacherData;
                        const totalRowsForTeacher = Object.values(breakdown).reduce((acc, subjects) => acc + Object.keys(subjects).length, 0);
                        let isFirstRowForTeacher = true;
                        const colorClass = teacherColorMap.get(teacherId) || 'text-foreground';

                        return Object.entries(breakdown).map(([classId, subjects]) => 
                            Object.entries(subjects).map(([subject, count]) => {
                                const row = (
                                    <TableRow key={`${name}-${classId}-${subject}`}>
                                        {isFirstRowForTeacher && (
                                            <TableCell rowSpan={totalRowsForTeacher} className={cn("font-bold align-top border-r", colorClass)}>
                                                {name} <span className="font-mono font-normal text-muted-foreground">({toBengaliNumerals(String(totalClasses))})</span>
                                            </TableCell>
                                        )}
                                        <TableCell>{getClassName(classId)}</TableCell>
                                        <TableCell>{subject}</TableCell>
                                        <TableCell className="text-right font-mono">{toBengaliNumerals(String(count))}</TableCell>
                                    </TableRow>
                                );
                                isFirstRowForTeacher = false;
                                return row;
                            })
                        );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
        </div>
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
                <h3 className="font-semibold text-lg text-primary mb-2 border-b pb-2">শিক্ষক ও বার ভিত্তিক ক্লাস সংখ্যা</h3>
                <div className="border rounded-lg overflow-hidden">
                    <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead rowSpan={2} className="align-middle border-r">শিক্ষকের নাম</TableHead>
                        {daysOfWeek.map(day => <TableHead key={day} colSpan={2} className="text-center border-b border-x">{day}</TableHead>)}
                        <TableHead rowSpan={2} className="align-middle border-l text-right font-bold">মোট</TableHead>
                        </TableRow>
                        <TableRow>
                        {daysOfWeek.map(day => (
                            <React.Fragment key={day}>
                            <TableHead className="text-center border-x">আগে</TableHead>
                            <TableHead className="text-center border-r">পরে</TableHead>
                            </React.Fragment>
                        ))}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {Object.entries(teacherDailyAnalysis).sort((a,b) => b[1].total - a[1].total).map(([teacherId, teacherData]) => {
                            const colorClass = teacherColorMap.get(teacherId) || 'text-foreground';
                            return (
                                <TableRow key={teacherData.name}>
                                    <TableCell className={cn("font-bold border-r", colorClass)}>{teacherData.name}</TableCell>
                                    {daysOfWeek.map(day => (
                                        <React.Fragment key={day}>
                                            <TableCell className="text-center font-mono border-x">
                                                {teacherData.dailyCounts[day].before > 0 ? toBengaliNumerals(String(teacherData.dailyCounts[day].before)) : '-'}
                                            </TableCell>
                                            <TableCell className="text-center font-mono border-r">
                                                {teacherData.dailyCounts[day].after > 0 ? toBengaliNumerals(String(teacherData.dailyCounts[day].after)) : '-'}
                                            </TableCell>
                                        </React.Fragment>
                                    ))}
                                    <TableCell className="text-right font-bold font-mono border-l">{toBengaliNumerals(String(teacherData.total))}</TableCell>
                                </TableRow>
                            )
                        })}
                    </TableBody>
                    </Table>
                </div>
            </div>
            <div>
              <h3 className="font-semibold text-lg text-primary mb-2 border-b pb-2">ষষ্ঠ পিরিয়ডে শিক্ষকভিত্তিক ক্লাস সংখ্যা</h3>
              <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>শিক্ষকের নাম</TableHead>
                        <TableHead className="text-right">সপ্তাহে মোট ক্লাস</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sixthPeriodAnalysis.map(teacher => (
                        <TableRow key={teacher.name}>
                          <TableCell className={cn("font-bold", teacherColorMap.get(staffList.find(s => s.name === teacher.name)?.id || '') || 'text-foreground')}>{teacher.name}</TableCell>
                          <TableCell className="text-right font-mono">{toBengaliNumerals(String(teacher.count))}</TableCell>
                        </TableRow>
                      ))}
                      {sixthPeriodAnalysis.length === 0 && (
                          <TableRow>
                              <TableCell colSpan={2} className="text-center text-muted-foreground">ষষ্ঠ পিরিয়ডে কোনো ক্লাস নেই।</TableCell>
                          </TableRow>
                      )}
                    </TableBody>
                  </Table>
              </div>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Main Component
export default function RoutinePage() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { session } = useUserSession();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRoutine, setEditingRoutine] = useState<Routine | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);
  const [showSecondSubject, setShowSecondSubject] = useState(false);


  const routinesQuery = useMemoFirebase(() => (firestore ? query(collection(firestore, 'routines')) : null), [firestore]);
  const { data: routines, loading: loadingRoutines } = useCollection<Routine>(routinesQuery);

  const staffQuery = useMemoFirebase(() => (firestore ? query(collection(firestore, 'staff'), where('isVerified', '==', true)) : null), [firestore]);
  const { data: staffList, loading: loadingStaff } = useCollection<Staff>(staffQuery);

  const teacherColorMap = useMemo(() => {
    if (!staffList) return new Map<string, string>();
    const colors = [
        'text-chart-1', 'text-chart-2', 'text-chart-3', 'text-chart-4', 'text-chart-5',
        'text-chart-6', 'text-chart-7', 'text-chart-8', 'text-chart-9', 'text-chart-10'
    ];
    const mapping = new Map<string, string>();
    staffList.forEach((teacher, index) => {
        mapping.set(teacher.id, colors[index % colors.length]);
    });
    return mapping;
  }, [staffList]);

  const form = useForm<z.infer<typeof routineSchema>>({
    resolver: zodResolver(routineSchema),
    defaultValues: {
      classId: '',
      day: '',
      period: '',
      subject: '',
      teacherId: '',
      startTime: '',
      endTime: '',
      subject2: '',
      teacherId2: '',
    },
  });

  const watchClassId = form.watch('classId');
  const watchSubject = form.watch('subject');
  const watchSubject2 = form.watch('subject2');

  useEffect(() => {
      if (watchClassId && watchSubject && staffList && staffList.length > 0) {
          const teacherId = getTeacherIdForSubject(watchSubject, watchClassId, staffList);
          if (teacherId) {
              form.setValue('teacherId', teacherId);
          }
      }
  }, [watchClassId, watchSubject, staffList, form]);
  
  useEffect(() => {
      if (watchClassId && watchSubject2 && staffList && staffList.length > 0) {
          const teacherId = getTeacherIdForSubject(watchSubject2, watchClassId, staffList);
          if (teacherId) {
              form.setValue('teacherId2', teacherId);
          }
      }
  }, [watchClassId, watchSubject2, staffList, form]);

  const masterRoutineTable = useMemo(() => {
    if (!routines) return {};
    const tableData: { [key: string]: { [key: string]: { [key: string]: Routine } } } = {};
    
    daysOfWeek.forEach(day => {
        tableData[day] = {};
        classOptions.forEach(c => {
            tableData[day][c.value] = {};
            const dayClassRoutines = routines.filter(r => r.day === day && r.classId === c.value);
            dayClassRoutines.forEach(entry => {
                tableData[day][c.value][entry.period] = entry;
            });
        });
    });
    
    return tableData;
  }, [routines]);
  
  const periodTimes = useMemo(() => {
    return {
        '১ম': { startTime: '10:30', endTime: '11:20' },
        '২য়': { startTime: '11:20', endTime: '12:10' },
        '৩য়': { startTime: '12:10', endTime: '13:00' },
        '৪র্থ': { startTime: '13:50', endTime: '14:40' },
        '৫ম': { startTime: '14:40', endTime: '15:30' },
        '৬ষ্ঠ': { startTime: '15:30', endTime: '16:20' },
    }
  }, []);

  const conflictIds = useMemo(() => {
    const conflictSet = new Set<string>();
    if (!routines) return conflictSet;

    // --- Conflict 1: Same teacher in multiple places at the same time ---
    const periodAssignments = new Map<string, {teacherId: string, routineId: string}[]>();
    routines.forEach(routine => {
        const key = `${routine.day}-${routine.period}`;
        if(!periodAssignments.has(key)) periodAssignments.set(key, []);
        
        if (routine.teacherId) periodAssignments.get(key)!.push({ teacherId: routine.teacherId, routineId: routine.id });
        if (routine.teacherId2) periodAssignments.get(key)!.push({ teacherId: routine.teacherId2, routineId: routine.id });
    });

    for (const assignments of periodAssignments.values()) {
        const teacherCounts = new Map<string, string[]>();
        assignments.forEach(assignment => {
            if(!teacherCounts.has(assignment.teacherId)) teacherCounts.set(assignment.teacherId, []);
            teacherCounts.get(assignment.teacherId)!.push(assignment.routineId);
        });

        for (const routineIds of teacherCounts.values()) {
            if(routineIds.length > 1) {
                routineIds.forEach(id => conflictSet.add(id));
            }
        }
    }

    // --- Prepare data for next conflicts ---
    const scheduleByDayAndClass = new Map<string, Routine[]>(); // key: 'day-classId'
    routines.forEach(routine => {
        const key = `${routine.day}-${routine.classId}`;
        if (!scheduleByDayAndClass.has(key)) {
            scheduleByDayAndClass.set(key, []);
        }
        scheduleByDayAndClass.get(key)!.push(routine);
    });

    // --- Conflict 2: Same teacher has consecutive periods in the same class ---
    for (const classRoutines of scheduleByDayAndClass.values()) {
        const sortedRoutines = classRoutines.sort((a, b) => periods.indexOf(a.period) - periods.indexOf(b.period));

        for (let i = 0; i < sortedRoutines.length - 1; i++) {
            const current = sortedRoutines[i];
            const next = sortedRoutines[i+1];

            const currentPeriodIndex = periods.indexOf(current.period);
            const nextPeriodIndex = periods.indexOf(next.period);

            if (nextPeriodIndex === currentPeriodIndex + 1) {
                const currentTeachers = [current.teacherId, current.teacherId2].filter(Boolean);
                const nextTeachers = [next.teacherId, next.teacherId2].filter(Boolean);

                for (const t1 of currentTeachers) {
                    if (t1 && nextTeachers.includes(t1)) {
                         conflictSet.add(current.id);
                         conflictSet.add(next.id);
                    }
                }
            }
        }
    }

    // --- Conflict 3: Same subject taught more than once per day in the same class ---
    for (const classRoutines of scheduleByDayAndClass.values()) {
        const subjectCounts = new Map<string, string[]>(); // Map of subject -> array of routine IDs

        classRoutines.forEach(routine => {
            // Count first subject
            if (routine.subject) {
                if (!subjectCounts.has(routine.subject)) {
                    subjectCounts.set(routine.subject, []);
                }
                subjectCounts.get(routine.subject)!.push(routine.id);
            }

            // Count second subject if it exists
            if (routine.subject2) {
                if (!subjectCounts.has(routine.subject2)) {
                    subjectCounts.set(routine.subject2, []);
                }
                subjectCounts.get(routine.subject2)!.push(routine.id);
            }
        });

        for (const routineIds of subjectCounts.values()) {
            if (routineIds.length > 1) {
                routineIds.forEach(id => conflictSet.add(id));
            }
        }
    }

    return conflictSet;
  }, [routines]);

  const handleOpenDialog = (routine?: Routine | null, day?: string, period?: string, classId?: string) => {
    const defaultStartTime = period ? periodTimes[period as keyof typeof periodTimes]?.startTime || '' : '';
    const defaultEndTime = period ? periodTimes[period as keyof typeof periodTimes]?.endTime || '' : '';

    if (routine) {
        setEditingRoutine(routine);
        form.reset({
            classId: routine.classId,
            day: routine.day,
            period: routine.period,
            subject: routine.subject,
            teacherId: routine.teacherId,
            startTime: routine.startTime || defaultStartTime,
            endTime: routine.endTime || defaultEndTime,
            subject2: routine.subject2 || '',
            teacherId2: routine.teacherId2 || '',
        });
        setShowSecondSubject(!!routine.subject2);
    } else {
        setEditingRoutine(null);
        form.reset({
            classId: classId || '',
            day: day || '',
            period: period || '',
            subject: '',
            teacherId: '',
            startTime: defaultStartTime,
            endTime: defaultEndTime,
            subject2: '',
            teacherId2: '',
        });
        setShowSecondSubject(false);
    }
    setIsDialogOpen(true);
  };
  
  const handleDelete = (routineId: string) => {
    if (!firestore) return;
    const docRef = doc(firestore, 'routines', routineId);
    deleteDoc(docRef)
      .then(() => {
        toast({ title: "সফল", description: "রুটিন এন্ট্রি মুছে ফেলা হয়েছে।" });
      })
      .catch((serverError) => {
        const permissionError = new FirestorePermissionError({
          path: docRef.path,
          operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
        toast({ variant: 'destructive', title: "ব্যর্থ", description: "মুছে ফেলতে সমস্যা হয়েছে।" });
      });
  };

  const onSubmit = (data: z.infer<typeof routineSchema>) => {
    if (!firestore) return;
    const teacher = staffList?.find(s => s.id === data.teacherId);
    if (!teacher) {
        toast({ variant: 'destructive', title: "শিক্ষক পাওয়া যায়নি" });
        return;
    }
    
    let teacher2;
    if (data.subject2 && data.teacherId2) {
      teacher2 = staffList?.find(s => s.id === data.teacherId2);
      if (!teacher2) {
        toast({ variant: 'destructive', title: "২য় শিক্ষক পাওয়া যায়নি" });
        return;
      }
    }
    
    const routineData = {
        classId: data.classId,
        day: data.day,
        period: data.period,
        startTime: data.startTime,
        endTime: data.endTime,
        subject: data.subject,
        teacherId: data.teacherId,
        teacherName: teacher.name,
        subject2: data.subject2 || '',
        teacherId2: data.teacherId2 || '',
        teacherName2: teacher2 ? teacher2.name : '',
    };

    if (editingRoutine) {
        const docRef = doc(firestore, 'routines', editingRoutine.id);
        updateDoc(docRef, routineData)
          .then(() => {
            toast({ title: "সফল", description: "রুটিন আপডেট করা হয়েছে।" });
            setIsDialogOpen(false);
          })
          .catch((serverError) => {
            const permissionError = new FirestorePermissionError({
              path: docRef.path,
              operation: 'update',
              requestResourceData: routineData,
            });
            errorEmitter.emit('permission-error', permissionError);
            toast({ variant: 'destructive', title: "ব্যর্থ", description: "তথ্য সেভ করতে সমস্যা হয়েছে।" });
          });
    } else {
        const routinesCollection = collection(firestore, 'routines');
        const routineDataWithTimestamp = { ...routineData, createdAt: serverTimestamp() };
        addDoc(routinesCollection, routineDataWithTimestamp)
          .then(() => {
            toast({ title: "সফল", description: "নতুন রুটিন এন্ট্রি যোগ করা হয়েছে।" });
            setIsDialogOpen(false);
          })
          .catch((serverError) => {
            const permissionError = new FirestorePermissionError({
              path: routinesCollection.path,
              operation: 'create',
              requestResourceData: routineDataWithTimestamp,
            });
            errorEmitter.emit('permission-error', permissionError);
            toast({ variant: 'destructive', title: "ব্যর্থ", description: "তথ্য সেভ করতে সমস্যা হয়েছে।" });
          });
    }
  };

  const handleGenerateDefaultRoutine = async () => {
    if (!firestore || !staffList) {
        toast({ variant: 'destructive', title: "ব্যর্থ", description: "ডাটাবেজ বা স্টাফ তালিকা লোড হয়নি।" });
        return;
    }
    setIsSeeding(true);

    try {
        const batch = writeBatch(firestore);
        
        const existingRoutinesQuery = query(collection(firestore, 'routines'));
        const existingRoutinesSnapshot = await getDocs(existingRoutinesQuery);
        existingRoutinesSnapshot.forEach(doc => batch.delete(doc.ref));

        const teacherNameToIdMap = new Map(staffList.map(staff => [staff.name, staff.id]));

        defaultRoutine.forEach(entry => {
            const teacherId = teacherNameToIdMap.get(entry.teacherName);
            let teacherId2;
            if(entry.teacherName2) {
                teacherId2 = teacherNameToIdMap.get(entry.teacherName2);
            }

            if (teacherId) {
                const docRef = doc(collection(firestore, 'routines'));
                const newEntry: Omit<Routine, 'id'|'createdAt'> = {
                    classId: entry.classId,
                    day: entry.day,
                    period: entry.period,
                    subject: entry.subject,
                    teacherId: teacherId,
                    teacherName: entry.teacherName,
                    startTime: entry.startTime,
                    endTime: entry.endTime,
                    subject2: entry.subject2 || '',
                    teacherId2: teacherId2 || '',
                    teacherName2: entry.teacherName2 || '',
                };
                batch.set(docRef, {...newEntry, createdAt: serverTimestamp()});
            } else {
                console.warn(`Teacher "${entry.teacherName}" not found in staff list. Skipping entry.`);
            }
        });

        batch.commit()
            .then(() => {
                toast({ title: "সফল", description: "ডিফল্ট রুটিন সফলভাবে ডাটাবেসে সেট করা হয়েছে।" });
            })
            .catch((serverError) => {
                const permissionError = new FirestorePermissionError({
                    path: '/routines', // A representative path
                    operation: 'write', // Batch write
                    requestResourceData: { note: "Batch write for default routine" },
                });
                errorEmitter.emit('permission-error', permissionError);
                toast({ variant: 'destructive', title: "ব্যর্থ", description: "রুটিন তৈরি করতে সমস্যা হয়েছে।" });
            })
            .finally(() => {
                setIsSeeding(false);
            });

    } catch (e: any) {
        console.error("Error reading existing routines for deletion:", e);
        toast({ variant: 'destructive', title: "ব্যর্থ", description: `রুটিন তৈরির প্রস্তুতিতে সমস্যা হয়েছে: ${e.message}` });
        setIsSeeding(false);
    }
  };
  
  const printRoutine = () => {
    window.print();
  };

  const dayBgColors = [
    "bg-background",
    "bg-muted/30",
    "bg-background",
    "bg-muted/30",
    "bg-background",
  ];

  return (
    <div className="space-y-6">
      <Card id="printable-routine">
        <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between printable-routine-footer">
          <div>
            <CardTitle className="font-headline text-3xl font-bold text-primary">ক্লাস রুটিন</CardTitle>
            <CardDescription>সকল শ্রেণির রুটিন একসাথে দেখুন ও ম্যানেজ করুন।</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={printRoutine} variant="outline"><Printer className="mr-2"/> প্রিন্ট</Button>
            {session?.role === 'admin' && (
              <>
                 <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive" disabled={isSeeding}>
                           {isSeeding ? <Loader2 className="mr-2 animate-spin"/> : null} 
                           ডিফল্ট রুটিন সেট করুন
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                        <AlertDialogTitle>আপনি কি নিশ্চিত?</AlertDialogTitle>
                        <AlertDialogDescription>
                            এই কাজটি বর্তমান সকল রুটিন মুছে ফেলে আপনার দেওয়া নিয়ম অনুযায়ী একটি নতুন রুটিন তৈরি করবে। এই কাজটি ফিরিয়ে আনা যাবে না।
                        </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                        <AlertDialogCancel>বাতিল</AlertDialogCancel>
                        <AlertDialogAction onClick={handleGenerateDefaultRoutine}>চালিয়ে যান</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>

                <Button onClick={() => handleOpenDialog()}><PlusCircle className="mr-2"/> নতুন এন্ট্রি</Button>
              </>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {(loadingRoutines || loadingStaff) ? (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="overflow-x-auto border rounded-lg">
              <Table className='text-center border-collapse'>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[100px] text-center border-r border-destructive font-bold align-middle">দিন</TableHead>
                    <TableHead className="w-[100px] text-center border-r border-destructive font-bold align-middle">শ্রেণি</TableHead>
                    {periods.slice(0, 3).map(period => {
                      const time = periodTimes[period as keyof typeof periodTimes];
                      return (
                        <TableHead key={period} className="text-center border-b border-destructive font-bold p-1 align-top">
                          <div>{period}</div>
                          {time && <div className="text-xs font-normal text-muted-foreground">{`${toBengaliNumerals(time.startTime)} - ${toBengaliNumerals(time.endTime)}`}</div>}
                        </TableHead>
                      );
                    })}
                    <TableHead className="text-center border-x border-destructive font-bold align-middle bg-muted/50 text-muted-foreground p-1">
                        <div>বিরতি</div>
                        <div className="text-xs font-normal">({toBengaliNumerals('13:00')} - {toBengaliNumerals('13:50')})</div>
                    </TableHead>
                    {periods.slice(3).map(period => {
                      const time = periodTimes[period as keyof typeof periodTimes];
                      return (
                        <TableHead key={period} className="text-center border-b border-destructive font-bold p-1 align-top">
                          <div>{period}</div>
                          {time && <div className="text-xs font-normal text-muted-foreground">{`${toBengaliNumerals(time.startTime)} - ${toBengaliNumerals(time.endTime)}`}</div>}
                        </TableHead>
                      );
                    })}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {daysOfWeek.map((day, dayIndex) => (
                    classOptions.map((cls, classIndex) => (
                      <TableRow key={`${day}-${cls.value}`} className={cn("border-b", dayBgColors[dayIndex], "border-destructive")}>
                        {classIndex === 0 && <TableCell rowSpan={classOptions.length} className="font-bold border-r border-destructive align-middle">{day}</TableCell>}
                        <TableCell className="font-semibold border-r border-destructive">{cls.label}</TableCell>
                        {periods.slice(0,3).map(period => {
                          const entry = masterRoutineTable[day]?.[cls.value]?.[period];
                          const isConflict = entry && conflictIds.has(entry.id);
                          const teacher1Color = entry?.teacherId ? teacherColorMap.get(entry.teacherId) : undefined;
                          const teacher2Color = entry?.teacherId2 ? teacherColorMap.get(entry.teacherId2) : undefined;
                          return (
                            <TableCell key={`${period}-pre`} className={cn("border-b border-r border-destructive p-1 align-top h-24 w-32 group relative", isConflict && "bg-destructive/20 border-destructive")}>
                              {entry ? (
                                <div className='h-full w-full p-1'>
                                  <div>
                                    <p className='font-semibold text-sm'>{entry.subject}</p>
                                    <p className={cn('text-xs font-bold', isConflict ? 'text-destructive-foreground' : teacher1Color)}>{entry.teacherName}</p>
                                  </div>
                                  {entry.subject2 && (
                                      <div className="mt-1 border-t border-dashed pt-1">
                                          <p className='font-semibold text-sm'>{entry.subject2}</p>
                                          <p className={cn('text-xs font-bold', isConflict ? 'text-destructive-foreground' : teacher2Color)}>{entry.teacherName2}</p>
                                      </div>
                                  )}
                                  {session?.role === 'admin' && (
                                      <div className='absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 printable-routine-footer'>
                                          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleOpenDialog(entry)}><Edit className="h-3 w-3"/></Button>
                                          <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => handleDelete(entry.id)}><Trash2 className="h-3 w-3"/></Button>
                                      </div>
                                  )}
                                </div>
                              ) : (
                                  session?.role === 'admin' && (
                                    <div className="h-full w-full flex items-center justify-center">
                                      <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 printable-routine-footer" onClick={() => handleOpenDialog(null, day, period, cls.value)}>
                                        <PlusCircle className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  )
                              )}
                            </TableCell>
                          )
                        })}
                        <TableCell className="border-x border-destructive p-1 align-middle bg-muted/50 font-semibold text-muted-foreground text-xs">
                          <div className="[writing-mode:vertical-rl] rotate-180 whitespace-nowrap">বিরতি (৫০ মি.)</div>
                        </TableCell>
                        {periods.slice(3).map(period => {
                          const entry = masterRoutineTable[day]?.[cls.value]?.[period];
                          const isConflict = entry && conflictIds.has(entry.id);
                          const teacher1Color = entry?.teacherId ? teacherColorMap.get(entry.teacherId) : undefined;
                          const teacher2Color = entry?.teacherId2 ? teacherColorMap.get(entry.teacherId2) : undefined;
                          return (
                            <TableCell key={`${period}-post`} className={cn("border-b border-r border-destructive p-1 align-top h-24 w-32 group relative", isConflict && "bg-destructive/20 border-destructive")}>
                              {entry ? (
                                <div className='h-full w-full p-1'>
                                   <div>
                                    <p className='font-semibold text-sm'>{entry.subject}</p>
                                    <p className={cn('text-xs font-bold', isConflict ? 'text-destructive-foreground' : teacher1Color)}>{entry.teacherName}</p>
                                  </div>
                                  {entry.subject2 && (
                                      <div className="mt-1 border-t border-dashed pt-1">
                                          <p className='font-semibold text-sm'>{entry.subject2}</p>
                                          <p className={cn('text-xs font-bold', isConflict ? 'text-destructive-foreground' : teacher2Color)}>{entry.teacherName2}</p>
                                      </div>
                                  )}
                                  {session?.role === 'admin' && (
                                      <div className='absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 printable-routine-footer'>
                                          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleOpenDialog(entry)}><Edit className="h-3 w-3"/></Button>
                                          <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => handleDelete(entry.id)}><Trash2 className="h-3 w-3"/></Button>
                                      </div>
                                  )}
                                </div>
                              ) : (
                                  session?.role === 'admin' && (
                                    <div className="h-full w-full flex items-center justify-center">
                                      <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 printable-routine-footer" onClick={() => handleOpenDialog(null, day, period, cls.value)}>
                                        <PlusCircle className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  )
                              )}
                            </TableCell>
                          )
                        })}
                      </TableRow>
                    ))
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
      
      {session?.role === 'admin' && (!loadingRoutines && !loadingStaff && routines && staffList) && (
        <RoutineAnalysis routines={routines} staffList={staffList} teacherColorMap={teacherColorMap} />
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingRoutine ? 'রুটিন এন্ট্রি সম্পাদনা' : 'নতুন রুটিন এন্ট্রি'}</DialogTitle>
            <DialogDescription>
              ক্লাস রুটিনের জন্য একটি পিরিয়ড যোগ বা সম্পাদনা করুন।
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="max-h-[70vh] overflow-y-auto space-y-4 p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField control={form.control} name="classId" render={({ field }) => ( <div><Label>শ্রেণি</Label> <Select onValueChange={field.onChange} value={field.value}><SelectTrigger><SelectValue placeholder="শ্রেণি নির্বাচন" /></SelectTrigger><SelectContent>{classOptions.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent></Select>{form.formState.errors.classId && <p className="text-sm text-destructive mt-1">{form.formState.errors.classId.message}</p>}</div> )} />
                  <FormField control={form.control} name="day" render={({ field }) => ( <div><Label>দিন</Label> <Select onValueChange={field.onChange} value={field.value}><SelectTrigger><SelectValue placeholder="দিন নির্বাচন" /></SelectTrigger><SelectContent>{daysOfWeek.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent></Select>{form.formState.errors.day && <p className="text-sm text-destructive mt-1">{form.formState.errors.day.message}</p>}</div> )} />
                   <FormField control={form.control} name="period" render={({ field }) => ( <div><Label>পিরিয়ড</Label> <Select onValueChange={field.onChange} value={field.value}><SelectTrigger><SelectValue placeholder="পিরিয়ড নির্বাচন" /></SelectTrigger><SelectContent>{periods.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent></Select>{form.formState.errors.period && <p className="text-sm text-destructive mt-1">{form.formState.errors.period.message}</p>}</div> )} />
                   <div />
                   <FormField control={form.control} name="startTime" render={({ field }) => (<div><Label>শুরুর সময়</Label><Input type="time" {...field} />{form.formState.errors.startTime && <p className="text-sm text-destructive mt-1">{form.formState.errors.startTime.message}</p>}</div>)} />
                   <FormField control={form.control} name="endTime" render={({ field }) => (<div><Label>শেষ সময়</Label><Input type="time" {...field} />{form.formState.errors.endTime && <p className="text-sm text-destructive mt-1">{form.formState.errors.endTime.message}</p>}</div>)} />
                </div>
                
                <div className="space-y-4 rounded-md border p-4">
                    <h4 className="font-medium">১ম বিষয়</h4>
                     <FormField control={form.control} name="subject" render={({ field }) => (
                      <div>
                        <Label>বিষয়</Label>
                        <Input placeholder="বিষয় লিখুন..." {...field} />
                        {form.formState.errors.subject && <p className="text-sm text-destructive mt-1">{form.formState.errors.subject.message}</p>}
                      </div>
                    )} />
                    <FormField control={form.control} name="teacherId" render={({ field }) => ( <div><Label>শিক্ষক</Label> <Select onValueChange={field.onChange} value={field.value}><SelectTrigger><SelectValue placeholder="শিক্ষক নির্বাচন করুন" /></SelectTrigger><SelectContent>{loadingStaff ? <SelectItem value="loading" disabled>লোড হচ্ছে...</SelectItem> : staffList?.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent></Select>{form.formState.errors.teacherId && <p className="text-sm text-destructive mt-1">{form.formState.errors.teacherId.message}</p>}</div> )} />
                </div>

                <div className="space-y-2">
                    {showSecondSubject && (
                         <div className="space-y-4 rounded-md border p-4">
                            <h4 className="font-medium">২য় বিষয়</h4>
                             <FormField control={form.control} name="subject2" render={({ field }) => (
                                <div>
                                  <Label>বিষয়</Label>
                                  <Input placeholder="২য় বিষয় (ঐচ্ছিক)" {...field} />
                                  {form.formState.errors.subject2 && <p className="text-sm text-destructive mt-1">{form.formState.errors.subject2.message}</p>}
                                </div>
                              )} />
                            <FormField control={form.control} name="teacherId2" render={({ field }) => ( <div><Label>শিক্ষক</Label> <Select onValueChange={field.onChange} value={field.value}><SelectTrigger><SelectValue placeholder="২য় শিক্ষক নির্বাচন করুন" /></SelectTrigger><SelectContent>{loadingStaff ? <SelectItem value="loading" disabled>লোড হচ্ছে...</SelectItem> : staffList?.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent></Select>{form.formState.errors.teacherId2 && <p className="text-sm text-destructive mt-1">{form.formState.errors.teacherId2.message}</p>}</div> )} />
                        </div>
                    )}
                    <Button type="button" variant="outline" size="sm" onClick={() => setShowSecondSubject(prev => !prev)}>
                      <PlusCircle className="mr-2 h-4 w-4" /> {showSecondSubject ? '২য় বিষয় বাদ দিন' : '+ দ্বিতীয় বিষয় যোগ করুন'}
                    </Button>
                </div>


                <DialogFooter className="pt-4">
                  <DialogClose asChild><Button variant="outline">বাতিল</Button></DialogClose>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                     {form.formState.isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : 'সেভ করুন'}
                  </Button>
                </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
