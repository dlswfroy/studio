'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Edit, Trash2, User, FileText, BarChart, CalendarDays, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { Student, Collection, Attendance } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const classOptions = [
  { value: '6', label: 'ষষ্ঠ' },
  { value: '7', label: 'সপ্তম' },
  { value: '8', label: 'অষ্টম' },
  { value: '9', label: 'নবম' },
  { value: '10', 'label': 'দশম' },
];

export default function StudentsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState('all');
  const studentPhotoPlaceholder = PlaceHolderImages.find(p => p.id === 'student_photo_placeholder')?.imageUrl || '';

  const firestore = useFirestore();
  const { toast } = useToast();

  const studentsQuery = useMemo(() => (firestore ? query(collection(firestore, 'students'), orderBy('roll')) : null), [firestore]);
  const { data: allStudents, loading: isLoading } = useCollection<Student>(studentsQuery);
  
  const collectionsQuery = useMemo(() => (firestore ? query(collection(firestore, 'collections'), orderBy('date', 'desc')) : null), [firestore]);
  const { data: allCollections, loading: loadingCollections } = useCollection<Collection>(collectionsQuery);
  
  const attendanceQuery = useMemo(() => (firestore ? collection(firestore, 'attendance') : null), [firestore]);
  const { data: allAttendance, loading: loadingAttendance } = useCollection<Attendance>(attendanceQuery);


  const filteredStudents = useMemo(() => {
    if (!allStudents) return [];
    
    return allStudents.filter(student => {
      const classMatch = selectedClass === 'all' || student.class === selectedClass;
      const searchMatch = !searchQuery || 
                           student.roll.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           student.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           student.name_bn.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           student.mobile.toLowerCase().includes(searchQuery.toLowerCase());
      return classMatch && searchMatch;
    });
  }, [allStudents, selectedClass, searchQuery]);

  const filteredCollections = useMemo(() => {
    if (!allCollections || !filteredStudents) return [];
    const studentIds = filteredStudents.map(s => s.id);
    return allCollections.filter(c => studentIds.includes(c.studentId));
  }, [allCollections, filteredStudents]);
  
  const [attendanceReport, setAttendanceReport] = useState<any[]>([]);
  const [isAttendanceLoading, setIsAttendanceLoading] = useState(true);

  useEffect(() => {
    if (loadingAttendance || isLoading) {
        setIsAttendanceLoading(true);
        return;
    }
    if (!filteredStudents || !allAttendance) {
        setAttendanceReport([]);
        setIsAttendanceLoading(false);
        return;
    }

    setIsAttendanceLoading(true);

    const attendanceByClass = allAttendance.reduce((acc, record) => {
        if (!acc[record.classId]) {
            acc[record.classId] = [];
        }
        acc[record.classId].push(record);
        return acc;
    }, {} as { [key: string]: Attendance[] });

    const report = filteredStudents.map(student => {
        const classAttendanceRecords = attendanceByClass[student.class] || [];
        const totalWorkingDays = classAttendanceRecords.length;

        const presentDays = classAttendanceRecords.reduce((count, record) => {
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
    });

    setAttendanceReport(report);
    setIsAttendanceLoading(false);
  }, [filteredStudents, allAttendance, isLoading, loadingAttendance]);


  const showPlaceholderToast = (featureName: string) => {
    toast({
        title: 'শীঘ্রই আসছে!',
        description: `${featureName} ফিচারটি এখনো নির্মাণাধীন। সম্পাদনা বা মুছে ফেলার জন্য 'নতুন শিক্ষার্থী যোগ' পাতায় যান।`,
    });
  };

  return (
    <div className="space-y-6">
      <h2 className="font-headline text-3xl font-bold text-primary">শিক্ষার্থীর তথ্য</h2>
      
      {/* Search and Filter Bar */}
      <Card>
        <CardHeader>
          <CardTitle>শিক্ষার্থী অনুসন্ধান</CardTitle>
          <CardDescription>
            শিক্ষার্থীর রোল, আইডি, নাম বা মোবাইল নম্বর দিয়ে এবং শ্রেণি অনুযায়ী তথ্য খুঁজে বের করুন।
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Input
              placeholder="রোল, আইডি, নাম বা মোবাইল দিয়ে খুঁজুন..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Select value={selectedClass} onValueChange={setSelectedClass}>
              <SelectTrigger>
                <SelectValue placeholder="শ্রেণি নির্বাচন করুন" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">সকল শ্রেণি</SelectItem>
                {classOptions.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className='text-sm text-center p-2 bg-muted rounded-md'>
                মোট শিক্ষার্থী: {isLoading ? <Loader2 className="inline-block h-4 w-4 animate-spin" /> : filteredStudents.length}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs for different information types */}
      <Tabs defaultValue="info" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
          <TabsTrigger value="info"><User className="mr-2" /> শিক্ষার্থীর তথ্য</TabsTrigger>
          <TabsTrigger value="fees"><FileText className="mr-2" /> আদায়ে হিসাব</TabsTrigger>
          <TabsTrigger value="results"><BarChart className="mr-2" /> ফলাফল</TabsTrigger>
          <TabsTrigger value="attendance"><CalendarDays className="mr-2" /> উপস্থিতি</TabsTrigger>
        </TabsList>

        {/* Tab 1: Student Information */}
        <TabsContent value="info">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
                <div>
                    <CardTitle>সকল শিক্ষার্থীর সাধারণ তথ্য</CardTitle>
                    <CardDescription>এখান থেকে শিক্ষার্থীর সাধারণ তথ্য দেখুন। সম্পাদনা বা মুছে ফেলার জন্য 'নতুন শিক্ষার্থী যোগ' পাতায় যান।</CardDescription>
                </div>
                <Button asChild><Link href="/add-student">নতুন শিক্ষার্থী যোগ করুন</Link></Button>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ছবি</TableHead>
                      <TableHead>ছাত্র আইডি</TableHead>
                      <TableHead>রোল</TableHead>
                      <TableHead>শ্রেণি</TableHead>
                      <TableHead>নাম</TableHead>
                      <TableHead>পিতার নাম</TableHead>
                      <TableHead>মোবাইল</TableHead>
                      <TableHead className="text-right">অ্যাকশন</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                        <TableRow><TableCell colSpan={8} className="h-24 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" /></TableCell></TableRow>
                    ) : filteredStudents.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                          কোনো শিক্ষার্থীর তথ্য পাওয়া যায়নি।
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredStudents.map((student) => (
                        <TableRow key={student.id}>
                           <TableCell>
                             <Image src={student.photo || studentPhotoPlaceholder} alt={student.name_bn} width={40} height={40} className="rounded-md object-cover" data-ai-hint="student portrait" />
                           </TableCell>
                           <TableCell>{student.id}</TableCell>
                           <TableCell>{student.roll}</TableCell>
                           <TableCell>{student.class}</TableCell>
                           <TableCell>{student.name_bn}</TableCell>
                           <TableCell>{student.f_name_bn}</TableCell>
                           <TableCell>{student.mobile}</TableCell>
                           <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                                <Button variant="ghost" size="icon" onClick={() => showPlaceholderToast('এডিট')}><Edit className="h-4 w-4" /></Button>
                                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => showPlaceholderToast('ডিলিট')}><Trash2 className="h-4 w-4" /></Button>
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
        </TabsContent>

        <TabsContent value="fees">
           <Card>
            <CardHeader>
              <CardTitle>আদায়ের হিসাব</CardTitle>
              <CardDescription>অনুসন্ধানকৃত শিক্ষার্থীদের ফি আদায়ের তালিকা।</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>নাম</TableHead>
                      <TableHead>শ্রেণি</TableHead>
                      <TableHead>রোল</TableHead>
                      <TableHead>তারিখ</TableHead>
                      <TableHead>বিবরণ</TableHead>
                      <TableHead>আদায়কারী</TableHead>
                      <TableHead className="text-right">মোট</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loadingCollections ? (
                      <TableRow><TableCell colSpan={7} className="h-24 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" /></TableCell></TableRow>
                    ) : filteredCollections.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                          এই শিক্ষার্থীদের জন্য কোনো আদায়ের তথ্য পাওয়া যায়নি।
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredCollections.map((item) => {
                        const descriptions = [
                            item.monthly_fee > 0 && `মাসিক বেতন (${item.monthly_fee_month}): ৳${item.monthly_fee}`,
                            item.exam_fee > 0 && `পরীক্ষার ফি (${item.exam_fee_type}): ৳${item.exam_fee}`,
                            item.admission_fee > 0 && `ভর্তি ফি: ৳${item.admission_fee}`,
                            item.session_charge > 0 && `সেশন চার্জ: ৳${item.session_charge}`,
                            item.others_fee > 0 && `অন্যান্য: ৳${item.others_fee}`,
                        ].filter(Boolean).join(', ');

                        return (
                        <TableRow key={item.id}>
                            <TableCell>{item.studentName}</TableCell>
                            <TableCell>{item.class}</TableCell>
                            <TableCell>{item.roll}</TableCell>
                            <TableCell>{format(new Date(item.date), 'dd/MM/yyyy')}</TableCell>
                            <TableCell>{descriptions}</TableCell>
                            <TableCell>{item.collectorName}</TableCell>
                            <TableCell className="font-bold text-right">৳{new Intl.NumberFormat('bn-BD').format(item.total)}</TableCell>
                        </TableRow>
                      )})
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="results">
           <Card>
                <CardHeader>
                    <CardTitle>ফলাফল</CardTitle>
                    <CardDescription>শিক্ষার্থীদের পরীক্ষার ফলাফল এখানে দেখানো হবে।</CardDescription>
                </CardHeader>
                <CardContent className="p-10 text-center">
                    <BarChart className="mx-auto h-16 w-16 text-muted-foreground/50" />
                    <h3 className="mt-4 text-lg font-semibold">ফিচারটি নির্মাণাধীন</h3>
                    <p className="mt-2 text-muted-foreground">
                        ফলাফল ম্যানেজমেন্ট সিস্টেমটি শীঘ্রই আসছে।
                    </p>
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="attendance">
            <Card>
                <CardHeader>
                    <CardTitle>উপস্থিতির বিস্তারিত রিপোর্ট</CardTitle>
                    <CardDescription>অনুসন্ধানকৃত শিক্ষার্থীদের মোট উপস্থিতির হার ও অন্যান্য তথ্য।</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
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
                                {isAttendanceLoading ? (
                                    <TableRow><TableCell colSpan={5} className="h-24 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" /></TableCell></TableRow>
                                ) : attendanceReport.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                            কোনো উপস্থিতির তথ্য পাওয়া যায়নি।
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    attendanceReport.map((student) => (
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
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
