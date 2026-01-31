'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { Fingerprint, Users, Banknote, UserCheck, UserX } from 'lucide-react';
import { mockStudents, mockStaff } from '@/lib/data';

// Helper function to get class name
function getClassName(classCode: string): string {
    const classMap: { [key: string]: string } = {
        "06": "৬ষ্ঠ", "07": "৭ম", "08": "৮ম", "09": "৯ম", "10": "১০ম"
    };
    // @ts-ignore
    return classMap[classCode] || classCode;
}

export default function DashboardPage() {
  const totalStudents = mockStudents.length;
  const totalStaff = mockStaff.length;
  const liveAttendance = { present: 0, absent: 0 };
  const cash = { daily: 0, monthly: 0 };
  const attendanceData: { name: string; 'উপস্থিত': number }[] = [];

  return (
    <div className="space-y-6">
      <h2 className="font-headline text-3xl font-bold text-primary">
        প্রশাসনিক ড্যাসবোর্ড
      </h2>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Attendance Card */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium uppercase text-primary">
              হাজিরা (লাইভ)
            </CardTitle>
            <Fingerprint className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-1">
                <p className="text-sm font-bold text-muted-foreground">মোট শিক্ষার্থী: <span className="text-foreground">{totalStudents}</span></p>
                <div className="mt-2 grid grid-cols-2 gap-2 text-center">
                    <div className="rounded-lg bg-green-100 p-2 dark:bg-green-900/50">
                        <p className="flex items-center justify-center gap-1 text-[10px] font-bold text-green-600 dark:text-green-400"><UserCheck className="h-3 w-3" />উপস্থিত</p>
                        <p className="text-xl font-black">{liveAttendance.present}</p>
                    </div>
                    <div className="rounded-lg bg-red-100 p-2 dark:bg-red-900/50">
                        <p className="flex items-center justify-center gap-1 text-[10px] font-bold text-red-600 dark:text-red-400"><UserX className="h-3 w-3"/>অনুপস্থিত</p>
                        <p className="text-xl font-black">{liveAttendance.absent}</p>
                    </div>
                </div>
              </div>
              <div className="h-40 sm:col-span-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={attendanceData}>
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
                    />
                    <Bar dataKey="উপস্থিত" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Cash Collection Card */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium uppercase text-green-600">
              আদায়ের চিত্র (লাইভ)
            </CardTitle>
            <Banknote className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-4">
              <div className="rounded-lg bg-muted p-3">
                <p className="text-[10px] font-bold text-muted-foreground">আজকের আদায়</p>
                <p className="font-headline text-2xl font-bold text-foreground">৳ {cash.daily.toLocaleString('bn-BD')}</p>
              </div>
              <div className="rounded-lg bg-green-600 p-3 text-white dark:bg-green-700">
                <p className="text-[10px] font-bold opacity-80">মাসিক মোট আদায়</p>
                <p className="font-headline text-2xl font-bold">৳ {cash.monthly.toLocaleString('bn-BD')}</p>
              </div>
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
          <CardContent className="flex h-full flex-col items-center justify-center text-center">
            <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900/50">
                <Users className="h-8 w-8 text-purple-600 dark:text-purple-400" />
            </div>
            <p className="font-headline text-5xl font-bold text-foreground">{totalStaff}</p>
            <p className="mt-1 rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-600 dark:bg-purple-900/50 dark:text-purple-400">শিক্ষক ও কর্মচারী</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
