'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts';
import { Users, UserCheck, UserX, Banknote, Briefcase, ArrowRight } from 'lucide-react';
import Link from 'next/link';

// This data is for structure and will be replaced by live data.
const chartData = [
  { name: '৬ষ্ঠ', উপস্থিত: 0, অনুপস্থিত: 0 },
  { name: '৭ম', উপস্থিত: 0, অনুপস্থিত: 0 },
  { name: '৮ম', উপস্থিত: 0, অনুপস্থিত: 0 },
  { name: '৯ম', উপস্থিত: 0, অনুপস্থিত: 0 },
  { name: '১০ম', উপস্থিত: 0, অনুপস্থিত: 0 },
];

export default function DashboardPage() {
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
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">সর্বমোট শিক্ষার্থী</p>
            <div className="mt-4 grid grid-cols-2 gap-4">
                <div className='text-center'>
                    <div className="flex items-center justify-center gap-2">
                        <UserCheck className="h-5 w-5 text-green-500" />
                        <span className="text-2xl font-bold">0</span>
                    </div>
                    <p className="text-xs text-muted-foreground">উপস্থিত</p>
                </div>
                <div className='text-center'>
                    <div className="flex items-center justify-center gap-2">
                        <UserX className="h-5 w-5 text-red-500" />
                        <span className="text-2xl font-bold">0</span>
                    </div>
                    <p className="text-xs text-muted-foreground">অনুপস্থিত</p>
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
             <div className="text-2xl font-bold">৳ 0</div>
            <p className="text-xs text-muted-foreground">আজকের আদায়</p>
            <div className="mt-4">
                <div className="text-2xl font-bold">৳ 0</div>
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
             <div className="text-2xl font-bold">0</div>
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
          </CardHeader>
          <CardContent className="h-80">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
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
