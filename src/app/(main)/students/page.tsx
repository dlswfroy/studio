'use client';

import { useState, useMemo } from 'react';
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
import { Search, Edit, Trash2, Printer, User, FileText, BarChart, CalendarDays, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useFirestore, useCollection } from '@/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import type { Student } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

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
  const [isSearching, setIsSearching] = useState(false);
  const [studentList, setStudentList] = useState<Student[]>([]);
  const studentPhotoPlaceholder = PlaceHolderImages.find(p => p.id === 'student_photo_placeholder')?.imageUrl || '';

  const firestore = useFirestore();
  const { toast } = useToast();

  const handleSearch = async () => {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'ত্রুটি', description: 'ডাটাবেজ সংযোগ স্থাপন করা যায়নি।' });
      return;
    }
    setIsSearching(true);
    setStudentList([]);
    try {
      const studentsRef = collection(firestore, 'students');
      let q;

      if (selectedClass === 'all' && !searchQuery) {
         q = studentsRef;
      } else if (selectedClass === 'all' && searchQuery) {
        // This requires a composite index on roll and id. For simplicity, we query separately.
        // A more robust solution might use a search service like Algolia.
        const rollQuery = query(studentsRef, where("roll", "==", searchQuery));
        const idQuery = query(studentsRef, where("id", "==", searchQuery));
        const [rollSnapshot, idSnapshot] = await Promise.all([getDocs(rollQuery), getDocs(idQuery)]);
        const students = new Map<string, Student>();
        rollSnapshot.forEach(doc => students.set(doc.id, { id: doc.id, ...doc.data() } as Student));
        idSnapshot.forEach(doc => students.set(doc.id, { id: doc.id, ...doc.data() } as Student));
        setStudentList(Array.from(students.values()));
        setIsSearching(false);
        return;
      } else {
        const constraints = [];
        if(selectedClass !== 'all') constraints.push(where("class", "==", selectedClass));
        if(searchQuery) constraints.push(where("roll", "==", searchQuery));
        q = query(studentsRef, ...constraints);
      }
      
      const querySnapshot = await getDocs(q);
      const students = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student));
      setStudentList(students);

      if (students.length === 0) {
        toast({ title: 'কোনো শিক্ষার্থী পাওয়া যায়নি', variant: 'destructive' });
      }

    } catch (error: any) {
      toast({ variant: 'destructive', title: 'অনুসন্ধানে ত্রুটি', description: error.message });
    } finally {
      setIsSearching(false);
    }
  };

  const showPlaceholderToast = (featureName: string) => {
    toast({
        title: 'শীঘ্রই আসছে!',
        description: `${featureName} ফিচারটি এখনো নির্মাণাধীন।`,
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
            শিক্ষার্থীর রোল বা আইডি ও শ্রেণি লিখে দ্রুত তথ্য খুঁজে বের করুন।
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Input
              placeholder="রোল বা আইডি দিয়ে খুঁজুন..."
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
            <Button onClick={handleSearch} disabled={isSearching}>
              {isSearching ? <Loader2 className="animate-spin" /> : <Search />}
               তালিকা দেখুন
            </Button>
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
            <CardHeader>
                <CardTitle>সকল শিক্ষার্থীর সাধারণ তথ্য</CardTitle>
                <CardDescription>এখান থেকে শিক্ষার্থীর সাধারণ তথ্য দেখা, পরিবর্তন বা মুছে ফেলা যাবে।</CardDescription>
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
                    {isSearching ? (
                        <TableRow><TableCell colSpan={8} className="h-24 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" /></TableCell></TableRow>
                    ) : studentList.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                          অনুসন্ধানের পর শিক্ষার্থীর তথ্য এখানে দেখানো হবে।
                        </TableCell>
                      </TableRow>
                    ) : (
                      studentList.map((student) => (
                        <TableRow key={student.id}>
                           <TableCell>
                             <Image src={student.photo || studentPhotoPlaceholder} alt={student.name_bn} width={40} height={40} className="rounded-md object-cover" />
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
            <CardHeader className="flex-row items-center justify-between">
                <div>
                    <CardTitle>শিক্ষার্থীর আদায় সংক্রান্ত তথ্য</CardTitle>
                    <CardDescription>অনুসন্ধানকৃত শিক্ষার্থীদের আদায় সংক্রান্ত হিসাব এখানে দেখানো হবে।</CardDescription>
                </div>
                <Button variant="outline" onClick={() => showPlaceholderToast('প্রিন্ট')}><Printer className="mr-2" /> সকল রসিদ প্রিন্ট</Button>
            </CardHeader>
            <CardContent>
               <div className="h-48 flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-lg">
                   অনুসন্ধানের পর আদায়ের হিসাব এখানে দেখানো হবে।
               </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="results">
           <Card>
            <CardHeader className="flex-row items-center justify-between">
                <div>
                    <CardTitle>শিক্ষার্থীর ফলাফল</CardTitle>
                    <CardDescription>অনুসন্ধানকৃত শিক্ষার্থীদের ফলাফল এখানে দেখানো হবে।</CardDescription>
                </div>
                <Button variant="outline" onClick={() => showPlaceholderToast('প্রিন্ট')}><Printer className="mr-2" /> সকল মার্কশিট প্রিন্ট</Button>
            </CardHeader>
            <CardContent>
                <div className="h-48 flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-lg">
                   অনুসন্ধানের পর ফলাফল এখানে দেখানো হবে।
                </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="attendance">
           <Card>
            <CardHeader>
                <CardTitle>শিক্ষার্থীর উপস্থিতি ও অনুপস্থিতির হিসাব</CardTitle>
                <CardDescription>অনুসন্ধানকৃত শিক্ষার্থীদের উপস্থিতি/অনুপস্থিতির হার এখানে দেখানো হবে।</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="h-48 flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-lg">
                   অনুসন্ধানের পর উপস্থিতির হিসাব এখানে দেখানো হবে।
                </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
