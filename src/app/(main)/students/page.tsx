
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
import { Search, Edit, Trash2, User, FileText, BarChart, CalendarDays, Loader2, Printer } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore';
import type { Student, Collection, Attendance, Result } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { useUserSession } from '@/context/user-session-context';

const classOptions = [
  { value: '6', label: 'ষষ্ঠ' },
  { value: '7', label: 'সপ্তম' },
  { value: '8', label: 'অষ্টম' },
  { value: '9', label: 'নবম' },
  { value: '10', 'label': 'দশম' },
];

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


export default function StudentsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState('all');
  const studentPhotoPlaceholder = PlaceHolderImages.find(p => p.id === 'student_photo_placeholder')?.imageUrl || '';

  const firestore = useFirestore();
  const { toast } = useToast();
  const { session } = useUserSession();
  
  // State for profile popup
  const [profileSearchClass, setProfileSearchClass] = useState('');
  const [profileSearchRoll, setProfileSearchRoll] = useState('');
  const [isSearchingProfile, setIsSearchingProfile] = useState(false);
  const [profileStudent, setProfileStudent] = useState<Student | null>(null);
  const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false);

  const studentsQuery = useMemoFirebase(() => {
    if (!firestore || !session) return null;
    if (selectedClass === 'all') {
      return query(collection(firestore, 'students'), orderBy('class'), orderBy('roll'));
    }
    return query(collection(firestore, 'students'), where('class', '==', selectedClass), orderBy('roll'));
  }, [firestore, session, selectedClass]);
  const { data: studentsData, loading: isLoading } = useCollection<Student>(studentsQuery);
  
  const collectionsQuery = useMemoFirebase(() => {
    if (!firestore || !session || selectedClass === 'all') return null;
    return query(collection(firestore, 'collections'), where('class', '==', selectedClass), orderBy('date', 'desc'));
  }, [firestore, session, selectedClass]);
  const { data: classCollections, loading: loadingCollections } = useCollection<Collection>(collectionsQuery);
  
  const attendanceQuery = useMemoFirebase(() => {
    if (!firestore || !session || selectedClass === 'all') return null;
    return query(collection(firestore, 'attendance'), where('classId', '==', selectedClass));
  }, [firestore, session, selectedClass]);
  const { data: classAttendance, loading: loadingAttendance } = useCollection<Attendance>(attendanceQuery);

  const resultsQuery = useMemoFirebase(() => {
    if (!firestore || !session || selectedClass === 'all') return null;
    return query(collection(firestore, 'results'), where('classId', '==', selectedClass));
  }, [firestore, session, selectedClass]);
  const { data: classResults, loading: loadingResults } = useCollection<Result>(resultsQuery);


  const filteredStudents = useMemo(() => {
    if (!studentsData) return [];
    if (!searchQuery) return studentsData;
    
    return studentsData.filter(student => {
      const searchMatch = !searchQuery || 
                           student.roll.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           student.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           student.name_bn.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           student.mobile.toLowerCase().includes(searchQuery.toLowerCase());
      return searchMatch;
    });
  }, [studentsData, searchQuery]);

  
  const [attendanceReport, setAttendanceReport] = useState<any[]>([]);
  const [isAttendanceLoading, setIsAttendanceLoading] = useState(true);

    const getOverallGrade = (gpa: number) => {
        if (gpa === 5) return 'A+';
        if (gpa >= 4) return 'A';
        if (gpa >= 3.5) return 'A-';
        if (gpa >= 3) return 'B';
        if (gpa >= 2) return 'C';
        if (gpa >= 1) return 'D';
        return 'F';
    };

    const processedResults = useMemo(() => {
        if (!classResults) return [];

        return classResults.map(res => {
            const subjects = res.subjects || {};
            let totalMarks = 0;
            let totalPoints = 0;
            let subjectCount = 0;
            let isFail = false;

            for (const subName in subjects) {
                const subjectMark = subjects[subName];
                if (subjectMark) {
                    const { grade, point } = getGradeAndPoint(subjectMark.total, subName);
                    totalMarks += subjectMark.total;
                    totalPoints += point;
                    if (grade === 'F') {
                        isFail = true;
                    }
                    subjectCount++;
                }
            }
            
            const gpa = isFail || subjectCount === 0 ? 0.0 : totalPoints / subjectCount;
            const finalGrade = getOverallGrade(gpa);
            const status = isFail ? 'ফেল' : 'পাস';

            return {
                ...res,
                totalMarks,
                gpa,
                finalGrade,
                status,
            };
        }).sort((a,b) => a.roll.localeCompare(b.roll) || a.examType.localeCompare(b.examType));

    }, [classResults]);

  useEffect(() => {
    if (loadingAttendance || isLoading) {
        setIsAttendanceLoading(true);
        return;
    }
    if (!filteredStudents || !classAttendance || selectedClass === 'all') {
        setAttendanceReport([]);
        setIsAttendanceLoading(false);
        return;
    }

    setIsAttendanceLoading(true);

    const totalWorkingDays = classAttendance.length;

    const report = filteredStudents
      .filter(student => student.class === selectedClass)
      .map(student => {
        const presentDays = classAttendance.reduce((count, record) => {
            return count + (record.studentStatus[student.id] === 'present' ? 1 : 0);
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
  }, [filteredStudents, classAttendance, isLoading, loadingAttendance, selectedClass]);


  const showPlaceholderToast = (featureName: string) => {
    toast({
        title: 'শীঘ্রই আসছে!',
        description: `${featureName} ফিচারটি এখনো নির্মাণাধীন। সম্পাদনা বা মুছে ফেলার জন্য 'নতুন শিক্ষার্থী যোগ' পাতায় যান।`,
    });
  };

  const handleProfileSearch = () => {
    if (!profileSearchClass || !profileSearchRoll) {
      toast({
        variant: 'destructive',
        title: 'ত্রুটি',
        description: 'শিক্ষার্থী খুঁজতে অনুগ্রহ করে শ্রেণি ও রোল নম্বর দিন।',
      });
      return;
    }
    if (!studentsData) {
      toast({ variant: 'destructive', title: 'ডেটা লোড হয়নি', description: 'শিক্ষার্থীদের তথ্য এখনো লোড হচ্ছে। অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন।'});
      return;
    }

    setIsSearchingProfile(true);
    const foundStudent = studentsData.find(
      (student) => student.class === profileSearchClass && student.roll === profileSearchRoll
    );

    if (foundStudent) {
      setProfileStudent(foundStudent);
      setIsProfileDialogOpen(true);
      toast({
        title: 'শিক্ষার্থী পাওয়া গেছে',
        description: `নাম: ${foundStudent.name_bn}`,
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'শিক্ষার্থী পাওয়া যায়নি',
        description: 'এই রোল নম্বরের কোনো শিক্ষার্থী এই শ্রেণিতে নেই।',
      });
    }
    setIsSearchingProfile(false);
  };

  return (
    <div className="space-y-6">
      <h2 className="font-headline text-3xl font-bold text-primary">শিক্ষার্থীর তথ্য</h2>
      
      {/* New Quick Profile Search Card */}
      <Card>
        <CardHeader>
          <CardTitle>দ্রুত শিক্ষার্থী প্রোফাইল দেখুন</CardTitle>
          <CardDescription>
            শ্রেণি ও রোল নম্বর দিয়ে নির্দিষ্ট শিক্ষার্থীর সম্পূর্ণ প্রোফাইল দেখুন।
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
             <Select value={profileSearchClass} onValueChange={setProfileSearchClass}>
              <SelectTrigger>
                <SelectValue placeholder="শ্রেণি নির্বাচন করুন" />
              </SelectTrigger>
              <SelectContent>
                {classOptions.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              placeholder="রোল নম্বর দিন..."
              value={profileSearchRoll}
              onChange={(e) => setProfileSearchRoll(e.target.value)}
            />
            <Button onClick={handleProfileSearch} disabled={isSearchingProfile}>
                {isSearchingProfile ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
                প্রোফাইল দেখুন
            </Button>
          </div>
        </CardContent>
      </Card>
      
      {/* Profile Dialog */}
      <Dialog open={isProfileDialogOpen} onOpenChange={setIsProfileDialogOpen}>
        <DialogContent className="sm:max-w-3xl" id="printable-profile">
          <DialogHeader>
            <DialogTitle className="font-headline text-2xl text-primary">শিক্ষার্থী প্রোফাইল</DialogTitle>
            <DialogDescription>
              {profileStudent?.name_bn} ({profileStudent?.name_en})
            </DialogDescription>
          </DialogHeader>
          {profileStudent && (
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-4 max-h-[70vh] overflow-y-auto pr-6 pl-2">
                <div className="md:col-span-1 flex flex-col items-center">
                    <Image
                        src={profileStudent.photo || studentPhotoPlaceholder}
                        alt={profileStudent.name_bn}
                        width={150}
                        height={150}
                        className="rounded-lg object-cover border-4 border-primary/20 shadow-md"
                        data-ai-hint="student portrait"
                    />
                    <div className="mt-4 text-center">
                        <p className="font-bold text-lg">{profileStudent.name_bn}</p>
                        <p className="text-sm text-muted-foreground">ID: {profileStudent.id}</p>
                    </div>
                </div>

                <div className="md:col-span-2 space-y-6 text-sm">
                   <div>
                        <h4 className="font-semibold text-primary border-b mb-2 pb-1">প্রাতিষ্ঠানিক তথ্য</h4>
                        <div className="grid grid-cols-2 gap-2">
                            <p><strong>শ্রেণি:</strong> {classOptions.find(c => c.value === profileStudent.class)?.label}</p>
                            <p><strong>রোল:</strong> {profileStudent.roll}</p>
                            <p><strong>গ্রুপ:</strong> {profileStudent.group}</p>
                        </div>
                   </div>
                   
                   <div>
                        <h4 className="font-semibold text-primary border-b mb-2 pb-1">ব্যক্তিগত তথ্য</h4>
                        <div className="grid grid-cols-2 gap-2">
                            <p><strong>জন্ম তারিখ:</strong> {profileStudent.dob}</p>
                            <p><strong>লিঙ্গ:</strong> {profileStudent.gender}</p>
                            <p><strong>ধর্ম:</strong> {profileStudent.religion}</p>
                            <p><strong>জন্ম নিবন্ধন:</strong> {profileStudent.brn || 'N/A'}</p>
                        </div>
                   </div>

                   <div>
                        <h4 className="font-semibold text-primary border-b mb-2 pb-1">অভিভাবকের তথ্য</h4>
                        <div className="grid grid-cols-1 gap-2">
                            <p><strong>পিতার নাম:</strong> {profileStudent.f_name_bn} ({profileStudent.f_name_en})</p>
                            <p><strong>মাতার নাম:</strong> {profileStudent.m_name_bn} ({profileStudent.m_name_en})</p>
                            <p><strong>অভিভাবকের মোবাইল:</strong> {profileStudent.mobile}</p>
                            <p><strong>শিক্ষার্থীর মোবাইল:</strong> {profileStudent.s_mobile || 'N/A'}</p>
                            <p><strong>পিতার NID:</strong> {profileStudent.f_nid || 'N/A'}</p>
                            <p><strong>মাতার NID:</strong> {profileStudent.m_nid || 'N/A'}</p>
                        </div>
                   </div>

                    <div>
                        <h4 className="font-semibold text-primary border-b mb-2 pb-1">বর্তমান ঠিকানা</h4>
                        <p>{profileStudent.cur_addr.vill}, {profileStudent.cur_addr.uni}, {profileStudent.cur_addr.post}, {profileStudent.cur_addr.upz}, {profileStudent.cur_addr.dist}</p>
                    </div>
                    
                     <div>
                        <h4 className="font-semibold text-primary border-b mb-2 pb-1">স্থায়ী ঠিকানা</h4>
                        <p>{profileStudent.per_addr.vill}, {profileStudent.per_addr.uni}, {profileStudent.per_addr.post}, {profileStudent.per_addr.upz}, {profileStudent.per_addr.dist}</p>
                    </div>
                </div>
             </div>
          )}
          <DialogFooter className="printable-profile-footer pt-4">
            <Button variant="outline" onClick={() => setIsProfileDialogOpen(false)}>বন্ধ করুন</Button>
            <Button onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" />প্রোফাইল প্রিন্ট করুন</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Search and Filter Bar for table */}
      <Card>
        <CardHeader>
          <CardTitle>শিক্ষার্থী তালিকা ফিল্টার করুন</CardTitle>
          <CardDescription>
            নিচের টেবিলের জন্য শিক্ষার্থীর রোল, আইডি, নাম বা মোবাইল নম্বর দিয়ে এবং শ্রেণি অনুযায়ী তথ্য খুঁজে বের করুন।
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
                ফিল্টারকৃত শিক্ষার্থী: {isLoading ? <Loader2 className="inline-block h-4 w-4 animate-spin" /> : filteredStudents.length}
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
                      <TableHead>অভিভাবকের মোবাইল</TableHead>
                      <TableHead>শিক্ষার্থীর মোবাইল</TableHead>
                      <TableHead className="text-right">অ্যাকশন</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                        <TableRow><TableCell colSpan={9} className="h-24 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" /></TableCell></TableRow>
                    ) : filteredStudents.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9} className="h-24 text-center text-muted-foreground">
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
                           <TableCell>{student.s_mobile}</TableCell>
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
                    ) : selectedClass === 'all' ? (
                       <TableRow><TableCell colSpan={7} className="h-24 text-center text-muted-foreground">অনুগ্রহ করে একটি শ্রেণি নির্বাচন করে ফি-এর হিসাব দেখুন।</TableCell></TableRow>
                    ) : !classCollections || classCollections.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                          এই শ্রেণির জন্য কোনো আদায়ের তথ্য পাওয়া যায়নি।
                        </TableCell>
                      </TableRow>
                    ) : (
                      classCollections.map((item) => {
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
                    <CardDescription>অনুসন্ধানকৃত শিক্ষার্থীদের পরীক্ষার ফলাফল।</CardDescription>
                </CardHeader>
                <CardContent>
                <div className="overflow-x-auto">
                    <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead>নাম</TableHead>
                        <TableHead>রোল</TableHead>
                        <TableHead>শ্রেণি</TableHead>
                        <TableHead>পরীক্ষা</TableHead>
                        <TableHead className="text-right">মোট নম্বর</TableHead>
                        <TableHead className="text-right">GPA</TableHead>
                        <TableHead>গ্রেড</TableHead>
                        <TableHead>ফলাফল</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {(isLoading || loadingResults) ? (
                            <TableRow><TableCell colSpan={8} className="h-24 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" /></TableCell></TableRow>
                        ) : selectedClass === 'all' ? (
                            <TableRow><TableCell colSpan={8} className="h-24 text-center text-muted-foreground">অনুগ্রহ করে একটি শ্রেণি নির্বাচন করে ফলাফল দেখুন।</TableCell></TableRow>
                        ) : processedResults.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                            এই শ্রেণির জন্য কোনো ফলাফল পাওয়া যায়নি।
                            </TableCell>
                        </TableRow>
                        ) : (
                        processedResults.map((result) => (
                            <TableRow key={result.id}>
                            <TableCell>{result.studentName}</TableCell>
                            <TableCell>{result.roll}</TableCell>
                            <TableCell>{classOptions.find(c => c.value === result.classId)?.label}</TableCell>
                            <TableCell>{result.examType}</TableCell>
                            <TableCell className="text-right font-medium">{result.totalMarks}</TableCell>
                            <TableCell className="text-right font-medium">{result.gpa?.toFixed(2)}</TableCell>
                            <TableCell className={cn("font-bold", result.status === 'ফেল' ? 'text-red-500' : 'text-green-600')}>{result.finalGrade}</TableCell>
                            <TableCell className={cn("font-bold", result.status === 'ফেল' ? 'text-red-500' : 'text-green-600')}>{result.status}</TableCell>
                            </TableRow>
                        ))
                        )}
                    </TableBody>
                    </Table>
                </div>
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
                                ) : selectedClass === 'all' ? (
                                     <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground">অনুগ্রহ করে একটি শ্রেণি নির্বাচন করে উপস্থিতি দেখুন।</TableCell></TableRow>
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
