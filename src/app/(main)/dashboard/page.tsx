'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, CartesianGrid, LabelList } from 'recharts';
import { Users, UserCheck, UserX, Banknote, Briefcase, ArrowRight, Loader2, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import type { Student, Staff, Collection, Attendance } from '@/lib/types';
import { useMemo } from 'react';
import { format } from 'date-fns';
import { useUserSession } from '@/context/user-session-context';

export default function DashboardPage() {
    const firestore = useFirestore();
    const { session } = useUserSession();

    const studentsQuery = useMemoFirebase(() => (firestore && session ? collection(firestore, 'students') : null), [firestore, session]);
    const { data: students, loading: loadingStudents } = useCollection<Student>(studentsQuery);

    const staffQuery = useMemoFirebase(() => (firestore && session ? collection(firestore, 'staff') : null), [firestore, session]);
    const { data: staff, loading: loadingStaff } = useCollection<Staff>(staffQuery);
    
    const today = useMemo(() => new Date(), []);
    const startOfTodayISO = useMemo(() => new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString(), [today]);
    const startOfMonthISO = useMemo(() => new Date(today.getFullYear(), today.getMonth(), 1).toISOString(), [today]);

    const monthlyCollectionsQuery = useMemoFirebase(() => (
        firestore && session ? query(collection(firestore, 'collections'), where('date', '>=', startOfMonthISO)) : null
    ), [firestore, session, startOfMonthISO]);
    
    const { data: monthlyCollections, loading: loadingCollections } = useCollection<Collection>(monthlyCollectionsQuery);

    const todayISOForAttendance = useMemo(() => format(today, 'yyyy-MM-dd'), [today]);
    const attendanceQuery = useMemoFirebase(() => (firestore && session ? query(collection(firestore, 'attendance'), where('date', '==', todayISOForAttendance)) : null), [firestore, session, todayISOForAttendance]);
    const { data: todaysAttendance, loading: loadingAttendance } = useCollection<Attendance>(attendanceQuery);


    const { todaysCollection, monthlyCollection } = useMemo(() => {
        if (!monthlyCollections) return { todaysCollection: 0, monthlyCollection: 0 };
        
        let todaysSum = 0;
        const monthlySum = monthlyCollections.reduce((acc, col) => {
            if (new Date(col.date).toISOString() >= startOfTodayISO) {
                todaysSum += col.total;
            }
            return acc + col.total;
        }, 0);

        return { todaysCollection: todaysSum, monthlyCollection: monthlySum };

    }, [monthlyCollections, startOfTodayISO]);

    const { chartData, totalPresent, totalAbsent, attendancePercentage } = useMemo(() => {
        const classNames: {[key: string]: string} = { '6': '৬ষ্ঠ', '7': '৭ম', '8': '৮ম', '9': '৯ম', '10': '১০ম' };
        
        let data = [
          { name: '৬ষ্ঠ', উপস্থিত: 0, অনুপস্থিত: 0, total: 0 },
          { name: '৭ম', উপস্থিত: 0, অনুপস্থিত: 0, total: 0 },
          { name: '৮ম', উপস্থিত: 0, অনুপস্থিত: 0, total: 0 },
          { name: '৯ম', উপস্থিত: 0, অনুপস্থিত: 0, total: 0 },
          { name: '১০ম', উপস্থিত: 0, অনুপস্থিত: 0, total: 0 },
        ];
        let presentCount = 0;
        let absentCount = 0;
        let totalStudentsWithAttendance = 0;

        if (todaysAttendance && students) {
            const studentCountByClass: {[key: string]: number} = {};
            students.forEach(s => {
                studentCountByClass[s.class] = (studentCountByClass[s.class] || 0) + 1;
            });

            todaysAttendance.forEach(record => {
                const classData = data.find(c => c.name === classNames[record.classId]);
                const totalInClass = studentCountByClass[record.classId] || 0;
                
                if (classData) {
                    const presentInClass = Object.values(record.studentStatus).filter(s => s === 'present').length;
                    const absentInClass = totalInClass - presentInClass;
                    
                    classData.উপস্থিত = presentInClass;
                    classData.অনুপস্থিত = absentInClass > 0 ? absentInClass : 0;
                    classData.total = totalInClass;

                    presentCount += classData.উপস্থিত;
                    absentCount += classData.অনুপস্থিত;
                    totalStudentsWithAttendance += totalInClass;
                }
            });
        }
        
        const percentage = totalStudentsWithAttendance > 0 ? (presentCount / totalStudentsWithAttendance) * 100 : 0;
        
        return { chartData: data, totalPresent: presentCount, totalAbsent: absentCount, attendancePercentage: percentage };

    }, [students, todaysAttendance]);

    const renderCustomizedLabel = (props: any, type: 'present' | 'absent') => {
        const { x, y, width, value, payload } = props;
        if (value === 0 || !payload || payload.total === 0) return null;
    
        const percentage = (value / payload.total) * 100;
        const fillColor = type === 'present' ? 'hsl(var(--primary))' : 'hsl(var(--destructive))';
    
        return (
          <text x={x + width / 2} y={y} dy={-4} fill={fillColor} fontSize={11} fontWeight="bold" textAnchor="middle">
            {`${value} (${percentage.toFixed(0)}%)`}
          </text>
        );
    };

  return (
    <div className="space-y-6">
      <h2 className="font-headline text-3xl font-bold text-primary">
        ড্যাসবোর্ড
      </h2>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium uppercase text-primary">
              শিক্ষার্থী উপস্থিতি (লাইভ)
            </CardTitle>
            <Users className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loadingStudents ? <Loader2 className="h-6 w-6 animate-spin" /> : <div className="text-2xl font-bold">{students?.length || 0}</div>}
            <p className="text-xs text-muted-foreground">সর্বমোট শিক্ষার্থী</p>
            <div className="mt-4 grid grid-cols-2 gap-4 border-b pb-4">
                <div className='text-center'>
                    <div className="flex items-center justify-center gap-2">
                        <UserCheck className="h-5 w-5 text-green-500" />
                         {(loadingStudents || loadingAttendance) ? <Loader2 className="h-6 w-6 animate-spin" /> : <span className="text-2xl font-bold">{totalPresent}</span>}
                    </div>
                    <p className="text-xs text-muted-foreground">আজ উপস্থিত</p>
                </div>
                <div className='text-center'>
                    <div className="flex items-center justify-center gap-2">
                        <UserX className="h-5 w-5 text-red-500" />
                        {(loadingStudents || loadingAttendance) ? <Loader2 className="h-6 w-6 animate-spin" /> : <span className="text-2xl font-bold">{totalAbsent}</span>}
                    </div>
                    <p className="text-xs text-muted-foreground">আজ অনুপস্থিত</p>
                </div>
            </div>
            <div className="mt-4">
                <div className="flex items-center justify-center gap-2">
                    <TrendingUp className="h-5 w-5 text-blue-500" />
                    {(loadingStudents || loadingAttendance) ? <Loader2 className="h-6 w-6 animate-spin" /> : <span className="text-2xl font-bold">{attendancePercentage.toFixed(0)}%</span>}
                </div>
                <p className="text-center text-xs text-muted-foreground">আজকের মোট উপস্থিতির হার</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium uppercase text-green-600">
              আদায়ের চিত্র (লাইভ)
            </CardTitle>
            <Banknote className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
             {loadingCollections ? <Loader2 className="h-6 w-6 animate-spin" /> : <div className="text-2xl font-bold">৳ {new Intl.NumberFormat('bn-BD').format(todaysCollection)}</div>}
            <p className="text-xs text-muted-foreground">আজকের আদায়</p>
            <div className="mt-4">
                {loadingCollections ? <Loader2 className="h-6 w-6 animate-spin" /> : <div className="text-2xl font-bold">৳ {new Intl.NumberFormat('bn-BD').format(monthlyCollection)}</div>}
                <p className="text-xs text-muted-foreground">মাসিক মোট আদায়</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium uppercase text-purple-600">
              মোট জনবল
            </CardTitle>
            <Briefcase className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
             {loadingStaff ? <Loader2 className="h-6 w-6 animate-spin" /> : <div className="text-2xl font-bold">{staff?.length || 0}</div>}
            <p className="text-xs text-muted-foreground">শিক্ষক ও কর্মচারী</p>
            <Link href="/staff" className="mt-4 flex items-center text-sm text-primary hover:underline">
                সকল জনবল দেখুন <ArrowRight className="ml-1 h-4 w-4"/>
            </Link>
          </CardContent>
        </Card>
      </div>
      
      <Card>
          <CardHeader>
              <CardTitle>শ্রেণিভিত্তিক উপস্থিতি হার (আজ)</CardTitle>
               <CardDescription>আজকের হাজিরা নেওয়া হয়েছে এমন শ্রেণির লাইভ তথ্য। বারের উপরে মোট সংখ্যা ও শতাংশ দেখানো হয়েছে।</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
            {(loadingStudents || loadingAttendance) ? (
                <div className="flex h-full items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
             ) : (
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 25, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip 
                        contentStyle={{ backgroundColor: 'hsl(var(--background))', borderColor: 'hsl(var(--border))' }}
                        formatter={(value, name, props) => {
                            const total = props.payload.total;
                            const percentage = total > 0 ? (Number(value) / total) * 100 : 0;
                            return `${value} জন (${percentage.toFixed(0)}%)`;
                        }}
                    />
                    <Legend wrapperStyle={{fontSize: "14px"}}/>
                    <Bar dataKey="উপস্থিত" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]}>
                        <LabelList dataKey="উপস্থিত" content={(props) => renderCustomizedLabel(props, 'present')} />
                    </Bar>
                    <Bar dataKey="অনুপস্থিত" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]}>
                         <LabelList dataKey="অনুপস্থিত" content={(props) => renderCustomizedLabel(props, 'absent')} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
            )}
          </CardContent>
      </Card>

    </div>
  );
}
