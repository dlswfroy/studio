'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Fingerprint, Users, Banknote, UserCheck, UserX, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { mockStudents, mockStaff, mockCollections, mockAttendance } from '@/lib/data';
import type { Student } from '@/lib/types';


const initialAttendanceData: { name: string; 'উপস্থিত': number, 'মোট': number }[] = [
    { name: '৬ষ্ঠ', 'উপস্থিত': 0, 'মোট': 0 },
    { name: '৭ম', 'উপস্থিত': 0, 'মোট': 0 },
    { name: '৮ম', 'উপস্থিত': 0, 'মোট': 0 },
    { name: '৯ম', 'উপস্থিত': 0, 'মোট': 0 },
    { name: '১০ম', 'উপস্থিত': 0, 'মোট': 0 },
];

function getClassName(classCode: string): string {
    const classMap: { [key: string]: string } = { '06': '৬ষ্ঠ', '07': '৭ম', '08': '৮ম', '09': 'নবম', '10': '১০ম' };
    return classMap[classCode] || '';
}

export default function DashboardPage() {
  const [totalStudents, setTotalStudents] = useState(0);
  const [presentStudents, setPresentStudents] = useState(0);
  const [absentStudents, setAbsentStudents] = useState(0);
  const [attendanceByClass, setAttendanceByClass] = useState(initialAttendanceData);
  
  const [dailyCollection, setDailyCollection] = useState(0);
  const [monthlyCollection, setMonthlyCollection] = useState(0);

  const [totalStaff, setTotalStaff] = useState(0);

  useEffect(() => {
    // Student and Attendance data processing
    const todayStr = new Date().toISOString().split('T')[0];
    const studentCount = mockStudents.length;
    setTotalStudents(studentCount);

    const todayAttendanceKeys = Object.keys(mockAttendance).filter(key => key.startsWith(todayStr));
    let presentCount = 0;
    
    const newAttendanceByClass = initialAttendanceData.map(classData => ({...classData, 'উপস্থিত': 0, 'মোট': 0}));

    mockStudents.forEach(student => {
        const studentClass = getClassName(student.class);
        const classIndex = newAttendanceByClass.findIndex(c => c.name === studentClass);
        if(classIndex !== -1) {
            newAttendanceByClass[classIndex]['মোট']++;
        }
    });

    todayAttendanceKeys.forEach(key => {
        const log = mockAttendance[key];
        const classCode = key.split('_')[1];
        const studentClass = getClassName(classCode);
        const classIndex = newAttendanceByClass.findIndex(c => c.name === studentClass);

        Object.values(log).forEach(status => {
            if (status === 'P') {
                presentCount++;
                if(classIndex !== -1) {
                   newAttendanceByClass[classIndex]['উপস্থিত']++;
                }
            }
        });
    });

    setPresentStudents(presentCount);
    setAbsentStudents(studentCount > 0 ? studentCount - presentCount : 0);
    setAttendanceByClass(newAttendanceByClass);

    // Collection data processing
    const today = new Date();
    const todayDateStr = today.toISOString().split('T')[0];
    const currentMonth = today.getMonth() + 1;
    const currentYear = today.getFullYear();

    const daily = mockCollections
        .filter(c => c.date === todayDateStr)
        .reduce((sum, c) => sum + c.total, 0);
    setDailyCollection(daily);

    const monthly = mockCollections
        .filter(c => {
            const [year, month] = c.date.split('-').map(Number);
            return year === currentYear && month === currentMonth;
        })
        .reduce((sum, c) => sum + c.total, 0);
    setMonthlyCollection(monthly);

    // Staff data processing
    setTotalStaff(mockStaff.length);

  }, []);

  return (
    <div className="space-y-6">
      <h2 className="font-headline text-3xl font-bold text-primary">
        প্রশাসনিক ড্যাসবোর্ড
      </h2>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-5">
        
        {/* Attendance Card */}
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium uppercase text-primary">
              হাজিরা (লাইভ ট্র্যাকিং)
            </CardTitle>
            <Fingerprint className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-1 space-y-3">
                 <div className="rounded-lg bg-muted p-3">
                    <p className="text-[10px] font-bold text-muted-foreground">সর্বমোট শিক্ষার্থী</p>
                    <p className="font-headline text-3xl font-bold text-foreground">{totalStudents}</p>
                  </div>
                <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="rounded-lg bg-green-100 p-2 dark:bg-green-900/50">
                        <p className="flex items-center justify-center gap-1 text-[10px] font-bold text-green-600 dark:text-green-400"><UserCheck className="h-3 w-3" />উপস্থিত</p>
                        <p className="text-xl font-black">{presentStudents}</p>
                    </div>
                    <div className="rounded-lg bg-red-100 p-2 dark:bg-red-900/50">
                        <p className="flex items-center justify-center gap-1 text-[10px] font-bold text-red-600 dark:text-red-400"><UserX className="h-3 w-3"/>অনুপস্থিত</p>
                        <p className="text-xl font-black">{absentStudents}</p>
                    </div>
                </div>
                <Button variant="outline" size="sm" className="w-full" asChild>
                    <Link href="/attendance">হাজিরা নিন <ArrowRight className="ml-2 h-4 w-4"/></Link>
                </Button>
              </div>
              <div className="h-48 sm:col-span-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={attendanceByClass} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <XAxis
                      dataKey="name"
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      allowDecimals={false}
                      domain={[0, 'dataMax']}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'hsl(var(--background))',
                            borderColor: 'hsl(var(--border))'
                        }}
                    />
                    <Legend wrapperStyle={{fontSize: "12px"}}/>
                    <Bar dataKey="উপস্থিত" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Cash & Staff Cards */}
        <div className="lg:col-span-2 space-y-6">
            {/* Cash Collection Card */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium uppercase text-green-600">
                  আদায়ের চিত্র (লাইভ)
                </CardTitle>
                <Banknote className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent className="space-y-3">
                  <div className="rounded-lg bg-muted p-3">
                    <p className="text-[10px] font-bold text-muted-foreground">আজকের আদায়</p>
                    <p className="font-headline text-2xl font-bold text-foreground">৳ {dailyCollection.toLocaleString('bn-BD')}</p>
                  </div>
                  <div className="rounded-lg bg-green-600 p-3 text-white dark:bg-green-700">
                    <p className="text-[10px] font-bold opacity-80">মাসিক মোট আদায়</p>
                    <p className="font-headline text-2xl font-bold">৳ {monthlyCollection.toLocaleString('bn-BD')}</p>
                  </div>
                  <Button variant="outline" size="sm" className="w-full" asChild>
                    <Link href="/accounts">হিসাব দেখুন <ArrowRight className="ml-2 h-4 w-4"/></Link>
                </Button>
              </CardContent>
            </Card>
            
            {/* Total Staff Card */}
            <Card>
               <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium uppercase text-purple-600">
                  মোট জনবল
                </CardTitle>
                <Users className="h-5 w-5 text-muted-foreground" />
              </CardHeader>
              <CardContent className="space-y-3">
                 <div className="text-center">
                    <p className="font-headline text-5xl font-bold text-foreground">{totalStaff}</p>
                    <p className="mt-1 text-xs font-medium text-muted-foreground">শিক্ষক ও কর্মচারী</p>
                 </div>
                 <Button variant="outline" size="sm" className="w-full" asChild>
                    <Link href="/staff">জনবল দেখুন <ArrowRight className="ml-2 h-4 w-4"/></Link>
                </Button>
              </CardContent>
            </Card>
        </div>

      </div>
    </div>
  );
}
