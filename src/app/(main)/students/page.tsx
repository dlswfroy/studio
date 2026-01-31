'use client'

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search } from 'lucide-react';
import { mockStudents } from '@/lib/data';
import type { Student } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { FilePenLine, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

function getClassName(cls: string) {
    const classes = {"06":"ষষ্ঠ", "07":"সপ্তম", "08":"অষ্টম", "09":"নবম", "10":"দশম"};
    // @ts-ignore
    return (classes[cls] || cls) + " শ্রেণি";
}

function StudentCard({ student, category }: { student: Student; category: string }) {
    let content;
    const attendanceRate = student.present + student.absent > 0 ? Math.round((student.present / (student.present + student.absent)) * 100) : 0;

    switch (category) {
        case 'accounts':
            content = (
                <>
                    <h4 className="font-headline font-bold text-slate-800">{student.name_bn}</h4>
                    <div className="mt-2 rounded-lg bg-blue-50 p-3 dark:bg-blue-900/50">
                        <p className="text-[10px] font-bold text-blue-500 dark:text-blue-300">মোট আদায়</p>
                        <p className="text-xl font-black text-blue-700 dark:text-blue-200">৳ {student.totalPaid.toLocaleString('bn-BD')}</p>
                    </div>
                </>
            );
            break;
        case 'attendance':
             content = (
                <>
                    <h4 className="font-headline font-bold text-slate-800">{student.name_bn}</h4>
                    <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                        <div className="rounded-lg bg-green-100 p-2 dark:bg-green-900/50">
                            <p className="text-[10px] font-bold text-green-600 dark:text-green-400">উপস্থিত</p>
                            <p className="text-lg font-black">{student.present}</p>
                        </div>
                        <div className="rounded-lg bg-red-100 p-2 dark:bg-red-900/50">
                            <p className="text-[10px] font-bold text-red-600 dark:text-red-400">অনুপস্থিত</p>
                            <p className="text-lg font-black">{student.absent}</p>
                        </div>
                         <div className="rounded-lg bg-indigo-100 p-2 dark:bg-indigo-900/50">
                            <p className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">হার</p>
                            <p className="text-lg font-black">{attendanceRate}%</p>
                        </div>
                    </div>
                </>
            );
            break;
        default: // profile
            content = (
                <div className="flex gap-4">
                    <Image src={student.photo} alt={student.name_en} width={80} height={80} className="h-20 w-20 rounded-lg border-2 border-white object-cover shadow-md" data-ai-hint="student portrait" />
                    <div className="flex-1">
                        <h4 className="font-headline text-base font-bold text-primary">{student.name_bn}</h4>
                        <p className="text-xs text-muted-foreground">আইডি: {student.id} | রোল: {student.roll}</p>
                        <Badge variant="secondary" className="mt-1">{getClassName(student.class)}</Badge>
                    </div>
                </div>
            );
    }

    return (
        <Card>
            <CardContent className="p-4">
                {content}
                 <div className="mt-3 flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1 text-xs">
                        <FilePenLine className="mr-1 h-3 w-3" /> এডিট
                    </Button>
                    <Button size="sm" variant="destructive" className="flex-1 text-xs">
                        <Trash2 className="mr-1 h-3 w-3" /> ডিলিট
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}

export default function StudentsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [infoCategory, setInfoCategory] = useState('profile');

  const filteredStudents = mockStudents.filter(student => {
    const matchesSearch = searchTerm === '' ||
      student.name_bn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.name_en.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.id.includes(searchTerm) ||
      student.roll.toString().includes(searchTerm);
    const matchesClass = classFilter === 'all' || student.class === classFilter;
    return matchesSearch && matchesClass;
  });

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="relative w-full md:flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="রোল, আইডি বা নাম লিখুন..."
                        className="pl-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex flex-wrap gap-2">
                    <Select value={classFilter} onValueChange={setClassFilter}>
                        <SelectTrigger className="w-full md:w-[180px]">
                            <SelectValue placeholder="সকল শ্রেণি" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">সকল শ্রেণি</SelectItem>
                            <SelectItem value="06">ষষ্ঠ শ্রেণি</SelectItem>
                            <SelectItem value="07">সপ্তম শ্রেণি</SelectItem>
                            <SelectItem value="08">অষ্টম শ্রেণি</SelectItem>
                            <SelectItem value="09">নবম শ্রেণি</SelectItem>
                            <SelectItem value="10">দশম শ্রেণি</SelectItem>
                        </SelectContent>
                    </Select>
                    <Select value={infoCategory} onValueChange={setInfoCategory}>
                        <SelectTrigger className="w-full md:w-[180px]">
                            <SelectValue placeholder="তথ্য দেখুন" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="profile">শিক্ষার্থীর তথ্য</SelectItem>
                            <SelectItem value="accounts">আদায়ের হিসাব</SelectItem>
                            <SelectItem value="attendance">উপস্থিতি রিপোর্ট</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredStudents.length > 0 ? (
          filteredStudents.map(student => (
            <StudentCard key={student.id} student={student} category={infoCategory} />
          ))
        ) : (
          <div className="col-span-full py-20 text-center">
            <p className="text-muted-foreground">কোনো শিক্ষার্থী পাওয়া যায়নি।</p>
          </div>
        )}
      </div>
    </div>
  );
}
