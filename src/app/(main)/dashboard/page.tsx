'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts';
import { Users, UserCheck, UserX, Banknote, Briefcase, ArrowRight, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useCollection, useFirestore } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import type { Student, Staff, Collection } from '@/lib/types';
import { useMemo } from 'react';

const initialChartData = [
  { name: '৬ষ্ঠ', উপস্থিত: 0, অনুপস্থিত: 0 },
  { name: '৭ম', উপস্থিত: 0, অনুপস্থিত: 0 },
  { name: '৮ম', উপস্থিত: 0, অনুপস্থিত: 0 },
  { name: '৯ম', উপস্থিত: 0, অনুপস্থিত: 0 },
  { name: '১০ম', উপস্থিত: 0, অনুপস্থিত: 0 },
];

export default function DashboardPage() {
    const firestore = useFirestore();

    const studentsQuery = useMemo(() => (firestore ? collection(firestore, 'students') : null), [firestore]);
    const { data: students, loading: loadingStudents } = useCollection<Student>(studentsQuery);

    const staffQuery = useMemo(() => (firestore ? collection(firestore, 'staff') : null), [firestore]);
    const { data: staff, loading: loadingStaff } = useCollection<Staff>(staffQuery);

    const collectionsQuery = useMemo(() => (firestore ? collection(firestore, 'collections') : null), [firestore]);
    const { data: collections, loading: loadingCollections } = useCollection<Collection>(collectionsQuery);

    const { todaysCollection, monthlyCollection } = useMemo(() => {
        if (!collections) return { todaysCollection: 0, monthlyCollection: 0 };
        
        const today = new Date();
        const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString();
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).toISOString();

        let todaysCollection = 0;
        let monthlyCollection = 0;

        collections.forEach(col => {
            const collectionDate = new Date(col.date);
            if (collectionDate.toISOString() >= startOfToday) {
                todaysCollection += col.total;
            }
            if (collectionDate.toISOString() >= startOfMonth) {
                monthlyCollection += col.total;
            }
        });

        return { todaysCollection, monthlyCollection };

    }, [collections]);

    // Attendance data is not yet available, so chart will remain static for now.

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
            <div className="mt-4 grid grid-cols-2 gap-4">
                <div className='text-center'>
                    <div className="flex items-center justify-center gap-2">
                        <UserCheck className="h-5 w-5 text-green-500" />
                        <span className="text-2xl font-bold">0</span>
                    </div>
                    <p className="text-xs text-muted-foreground">আজ উপস্থিত (শীঘ্রই আসছে)</p>
                </div>
                <div className='text-center'>
                    <div className="flex items-center justify-center gap-2">
                        <UserX className="h-5 w-5 text-red-500" />
                        <span className="text-2xl font-bold">0</span>
                    </div>
                    <p className="text-xs text-muted-foreground">আজ অনুপস্থিত (শীঘ্রই আসছে)</p>
                </div>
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
              <CardTitle>শ্রেণিভিত্তিক উপস্থিতি হার (লাইভ)</CardTitle>
               <CardDescription>এই ফিচারটি খুব শীঘ্রই আসছে।</CardDescription>
          </CardHeader>
          <CardContent className="h-80">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={initialChartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--background))', borderColor: 'hsl(var(--border))' }}/>
                    <Legend wrapperStyle={{fontSize: "14px"}}/>
                    <Bar dataKey="উপস্থিত" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="অনুপস্থিত" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
          </CardContent>
      </Card>

    </div>
  );
}
