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
import { collection } from 'firebase/firestore';
import type { Student } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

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

  const studentsQuery = useMemo(() => (firestore ? collection(firestore, 'students') : null), [firestore]);
  const { data: allStudents, loading: isLoading } = useCollection<Student>(studentsQuery);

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
          <TabsTrigger value="fees" disabled><FileText className="mr-2" /> আদায়ে হিসাব</TabsTrigger>
          <TabsTrigger value="results" disabled><BarChart className="mr-2" /> ফলাফল</TabsTrigger>
          <TabsTrigger value="attendance" disabled><CalendarDays className="mr-2" /> উপস্থিতি</TabsTrigger>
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

        {/* Other tabs are placeholders for now */}
        <TabsContent value="fees">
        </TabsContent>
        <TabsContent value="results">
        </TabsContent>
        <TabsContent value="attendance">
        </TabsContent>
      </Tabs>
    </div>
  );
}
