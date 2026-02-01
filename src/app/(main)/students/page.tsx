'use client';

import { useState } from 'react';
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
import { Search, Edit, Trash2, Printer, User, FileText, BarChart, CalendarDays } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

// This is a placeholder for where the data would be fetched from a database.
// In a real app, these would be populated via API calls based on filters.
const studentList: any[] = [];
const feeRecords: any[] = [];
const resultRecords: any[] = [];
const attendanceRecords: any[] = [];

const classOptions = [
  { value: '6', label: 'ষষ্ঠ' },
  { value: '7', label: 'সপ্তম' },
  { value: '8', label: 'অষ্টম' },
  { value: '9', label: 'নবম' },
  { value: '10', label: 'দশম' },
];

export default function StudentsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const studentPhotoPlaceholder = PlaceHolderImages.find(p => p.id === 'student_photo_placeholder')?.imageUrl || '';

  const handleSearch = () => {
    // In a real app, this would trigger a data fetch based on searchQuery and selectedClass
    console.log(`Searching for: ${searchQuery} in class: ${selectedClass}`);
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
            <Button onClick={handleSearch}>
              <Search className="mr-2 h-4 w-4" /> তালিকা দেখুন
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
                    {studentList.length === 0 ? (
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
                                <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                                <Button variant="ghost" size="icon" className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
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

        {/* Tab 2: Fee Records */}
        <TabsContent value="fees">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
                <div>
                    <CardTitle>শিক্ষার্থীর আদায় সংক্রান্ত তথ্য</CardTitle>
                    <CardDescription>প্রতিটি শিক্ষার্থীর আলাদা আলাদাভাবে তার আদায় সংক্রান্ত হিসাব দেখুন।</CardDescription>
                </div>
                <Button variant="outline"><Printer className="mr-2" /> সকল রসিদ প্রিন্ট</Button>
            </CardHeader>
            <CardContent>
               <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                        <TableHead>রোল</TableHead>
                        <TableHead>নাম</TableHead>
                        <TableHead>আদায়ের তারিখ</TableHead>
                        <TableHead>বিবরণ</TableHead>
                        <TableHead>মোট টাকা</TableHead>
                        <TableHead>আদায়কারী</TableHead>
                        <TableHead className="text-right">অ্যাকশন</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {feeRecords.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                           অনুসন্ধানের পর শিক্ষার্থীর আদায়ের হিসাব এখানে দেখানো হবে।
                        </TableCell>
                      </TableRow>
                    ) : (
                      feeRecords.map((record) => (
                        <TableRow key={record.txId}>
                           <TableCell>{record.roll}</TableCell>
                           <TableCell>{record.name}</TableCell>
                           <TableCell>{record.date}</TableCell>
                           <TableCell>{record.description}</TableCell>
                           <TableCell>৳{record.total}</TableCell>
                           <TableCell>{record.collector}</TableCell>
                           <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                                <Button variant="outline" size="sm"><Printer className="mr-1 h-3 w-3" />রসিদ</Button>
                                <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                                <Button variant="ghost" size="icon" className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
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

        {/* Tab 3: Results */}
        <TabsContent value="results">
           <Card>
            <CardHeader className="flex-row items-center justify-between">
                <div>
                    <CardTitle>শিক্ষার্থীর ফলাফল</CardTitle>
                    <CardDescription>প্রতিটি শিক্ষার্থীর আলাদা আলাদাভাবে তার ফলাফল দেখুন।</CardDescription>
                </div>
                <Button variant="outline"><Printer className="mr-2" /> সকল মার্কশিট প্রিন্ট</Button>
            </CardHeader>
            <CardContent>
               <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                        <TableHead>রোল</TableHead>
                        <TableHead>নাম</TableHead>
                        <TableHead>পরীক্ষা</TableHead>
                        <TableHead>মোট নম্বর</TableHead>
                        <TableHead>GPA</TableHead>
                        <TableHead>ফলাফল</TableHead>
                        <TableHead className="text-right">অ্যাকশন</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {resultRecords.length === 0 ? (
                       <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                           অনুসন্ধানের পর শিক্ষার্থীর ফলাফল এখানে দেখানো হবে।
                        </TableCell>
                      </TableRow>
                    ) : (
                      resultRecords.map((record) => (
                         <TableRow key={record.id}>
                           <TableCell>{record.roll}</TableCell>
                           <TableCell>{record.name}</TableCell>
                           <TableCell>{record.examName}</TableCell>
                           <TableCell>{record.totalMarks}</TableCell>
                           <TableCell>{record.gpa}</TableCell>
                           <TableCell>{record.status}</TableCell>
                           <TableCell className="text-right">
                             <div className="flex justify-end gap-2">
                                <Button variant="outline" size="sm"><Printer className="mr-1 h-3 w-3" />মার্কশিট</Button>
                                <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
                                <Button variant="ghost" size="icon" className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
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

        {/* Tab 4: Attendance */}
        <TabsContent value="attendance">
           <Card>
            <CardHeader>
                <CardTitle>শিক্ষার্থীর উপস্থিতি ও অনুপস্থিতির হিসাব</CardTitle>
                <CardDescription>প্রতিটি শিক্ষার্থীর দৈনিক ও মাসিক উপস্থিতি/অনুপস্থিতির হার দেখুন।</CardDescription>
            </CardHeader>
            <CardContent>
               <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                        <TableHead>রোল</TableHead>
                        <TableHead>নাম</TableHead>
                        <TableHead>মোট কার্যদিবস</TableHead>
                        <TableHead>উপস্থিত</TableHead>
                        <TableHead>অনুপস্থিত</TableHead>
                        <TableHead>উপস্থিতির হার (%)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {attendanceRecords.length === 0 ? (
                       <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                           অনুসন্ধানের পর শিক্ষার্থীর উপস্থিতির হিসাব এখানে দেখানো হবে।
                        </TableCell>
                      </TableRow>
                    ) : (
                      attendanceRecords.map((record) => (
                         <TableRow key={record.id}>
                           <TableCell>{record.roll}</TableCell>
                           <TableCell>{record.name}</TableCell>
                           <TableCell>{record.totalDays}</TableCell>
                           <TableCell>{record.presentDays}</TableCell>
                           <TableCell>{record.absentDays}</TableCell>
                           <TableCell>{record.attendanceRate}%</TableCell>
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
