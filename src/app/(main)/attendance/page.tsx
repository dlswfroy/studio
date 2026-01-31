'use client'

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { mockStudents } from '@/lib/data';
import type { Student } from '@/lib/types';
import { CalendarCheck, Save, Send, Coffee, Umbrella } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Label } from '@/components/ui/label';

const govtHolidays = ["2024-12-16", "2025-02-21", "2025-03-26", "2025-05-01"];

export default function AttendancePage() {
    const [selectedClass, setSelectedClass] = useState('06');
    const [selectedDate, setSelectedDate] = useState('');
    const [isHoliday, setIsHoliday] = useState(false);
    const [students, setStudents] = useState<Student[]>([]);

    useEffect(() => {
        const today = new Date().toISOString().split('T')[0];
        setSelectedDate(today);
    }, []);

    useEffect(() => {
        if(selectedDate) {
            const day = new Date(selectedDate).getDay();
            setIsHoliday(day === 5 || govtHolidays.includes(selectedDate));
            setStudents(mockStudents.filter(s => s.class === selectedClass));
        }
    }, [selectedClass, selectedDate]);
    
    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <h2 className="font-headline text-3xl font-bold text-primary">ডিজিটাল হাজিরা মডিউল</h2>
                <p className="text-muted-foreground">শ্রেণি এবং তারিখ নির্বাচন করে হাজিরা নিন।</p>
            </div>
            
            <Card>
                <CardContent className="p-4">
                    <div className="flex flex-col gap-4 md:flex-row">
                        <div className="flex-1">
                            <Label>শ্রেণি নির্বাচন করুন</Label>
                            <Select value={selectedClass} onValueChange={setSelectedClass}>
                                <SelectTrigger><SelectValue/></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="06">ষষ্ঠ শ্রেণি</SelectItem>
                                    <SelectItem value="07">সপ্তম শ্রেণি</SelectItem>
                                    <SelectItem value="08">অষ্টম শ্রেণি</SelectItem>
                                    <SelectItem value="09">নবম শ্রেণি</SelectItem>
                                    <SelectItem value="10">দশম শ্রেণি</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex-1">
                            <Label>হাজিরা তারিখ</Label>
                            <Input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
                        </div>
                    </div>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
                <div className="lg:col-span-3">
                    <Card className="relative">
                        <CardHeader>
                            <CardTitle>হাজিরা তালিকা - {selectedClass} শ্রেণি</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {isHoliday ? (
                                <Alert variant="default" className="border-accent bg-accent/10">
                                    <Coffee className="h-5 w-5 text-accent" />
                                    <AlertTitle className="font-headline text-lg text-accent">আজ শিক্ষা প্রতিষ্ঠান বন্ধ!</AlertTitle>
                                    <AlertDescription>
                                        ছুটির দিনে হাজিরা গ্রহণ ও সংশোধন স্বয়ংক্রিয়ভাবে বন্ধ থাকে।
                                    </AlertDescription>
                                </Alert>
                            ) : (
                                <>
                                <div className="overflow-auto">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>রোল</TableHead>
                                                <TableHead>শিক্ষার্থীর নাম</TableHead>
                                                <TableHead className="text-center">উপস্থিতি (টিক দিন)</TableHead>
                                                <TableHead className="text-right">উপস্থিতি হার</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {students.length > 0 ? (
                                                students.map(student => (
                                                    <TableRow key={student.id}>
                                                        <TableCell className="font-medium">{student.roll}</TableCell>
                                                        <TableCell className="font-semibold">{student.name_bn}</TableCell>
                                                        <TableCell className="text-center">
                                                            <Checkbox defaultChecked className="h-5 w-5" />
                                                        </TableCell>
                                                        <TableCell className="text-right font-mono font-semibold">
                                                           N/A
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                                                        এই শ্রেণিতে কোনো শিক্ষার্থী নেই।
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                    </div>
                                    <div className="mt-6 flex flex-col gap-4 md:flex-row">
                                        <Button className="flex-1" size="lg"><Save className="mr-2 h-4 w-4" /> হাজিরা ফাইনাল সেভ করুন</Button>
                                        <Button variant="destructive" className="flex-1" size="lg"><Send className="mr-2 h-4 w-4" /> SEND ABSENT SMS</Button>
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>
                </div>
                <div className="space-y-6 lg:col-span-1">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base"><Umbrella className="h-4 w-4 text-purple-600"/>এক্সট্রা ছুটি যোগ</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                             <Input type="date"/>
                             <Button variant="secondary" className="w-full">ছুটি নিশ্চিত করুন</Button>
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base"><CalendarCheck className="h-4 w-4 text-green-600"/>রিপোর্ট প্রিন্ট</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                             <Label>শুরুর তারিখ</Label>
                             <Input type="date"/>
                             <Label>শেষ তারিখ</Label>
                             <Input type="date"/>
                             <Button className="w-full">রিপোর্ট ডাউনলোড</Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
