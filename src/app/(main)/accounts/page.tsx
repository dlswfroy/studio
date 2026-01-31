'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { mockStudents, mockStaff, mockCollections } from '@/lib/data';
import type { Student, Collection } from '@/lib/types';
import { Save, User, Printer, Trash2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Label } from '@/components/ui/label';
import Link from 'next/link';

export default function AccountsPage() {
    if (mockStudents.length === 0 || mockStaff.length === 0) {
        return (
            <div className="space-y-6">
                <h2 className="font-headline text-3xl font-bold text-primary">ফিস ও অ্যাকাউন্টস ম্যানেজমেন্ট</h2>
                <Card>
                    <CardContent className="p-6 text-center space-y-4">
                        <Alert variant="destructive">
                            <AlertTitle>প্রয়োজনীয় ডেটা নেই!</AlertTitle>
                            <AlertDescription>
                                অ্যাকাউন্টস পরিচালনা করার জন্য সিস্টেমে শিক্ষার্থী এবং স্টাফ উভয়ের তথ্য থাকা আবশ্যক।
                            </AlertDescription>
                        </Alert>
                        <div className="flex gap-4 justify-center">
                            {mockStudents.length === 0 && (
                                <Link href="/add-student" passHref>
                                    <Button>শিক্ষার্থী যোগ করুন</Button>
                                </Link>
                            )}
                            {mockStaff.length === 0 && (
                                 <Link href="/staff" passHref>
                                    <Button>স্টাফ যোগ করুন</Button>
                                </Link>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        )
    }

    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
    const [total, setTotal] = useState(0);

    const findStudent = (roll: string, cls: string) => {
        const student = mockStudents.find(s => s.roll === roll && s.class === cls);
        setSelectedStudent(student || null);
    };

    const sumTotal = () => {
        let currentTotal = 0;
        document.querySelectorAll('.acc-calc').forEach(el => {
            currentTotal += Number((el as HTMLInputElement).value) || 0;
        });
        setTotal(currentTotal);
    }

    return (
        <div className="space-y-6">
            <h2 className="font-headline text-3xl font-bold text-primary">ফিস ও অ্যাকাউন্টস ম্যানেজমেন্ট</h2>
            
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>নতুন আদায়</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <Label>শ্রেণি নির্বাচন</Label>
                                    <Select onValueChange={(cls) => findStudent((document.getElementById('acc_roll') as HTMLInputElement)?.value, cls)}>
                                        <SelectTrigger><SelectValue placeholder="শ্রেণি..." /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="06">৬ষ্ঠ</SelectItem>
                                            <SelectItem value="07">৭ম</SelectItem>
                                            <SelectItem value="08">৮ম</SelectItem>
                                            <SelectItem value="09">৯ম</SelectItem>
                                            <SelectItem value="10">১০ম</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label>রোল নং (সার্চ)</Label>
                                    <Input id="acc_roll" type="number" placeholder="রোল লিখুন" onInput={(e) => findStudent((e.target as HTMLInputElement).value, (document.querySelector('[role=combobox]')?.textContent?.startsWith('শ্রেণি') ? '' : document.querySelector('[role=combobox]')?.textContent?.slice(0, 2) || ''))}/>
                                </div>
                            </div>

                            {selectedStudent && (
                                <Alert variant="default" className="bg-primary/5 border-primary/20">
                                    <User className="h-5 w-5 text-primary" />
                                    <AlertTitle className="font-headline text-lg text-primary">{selectedStudent.name_bn}</AlertTitle>
                                    <AlertDescription>
                                        রোল: {selectedStudent.roll} | শ্রেণি: {selectedStudent.class}
                                    </AlertDescription>
                                </Alert>
                            )}
                            
                            <div className="space-y-4">
                                 <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div><Label>আদায়ের তারিখ</Label><Input type="date" defaultValue={new Date().toISOString().split('T')[0]} /></div>
                                    <div><Label>মাস নির্বাচন</Label><Select><SelectTrigger><SelectValue placeholder="মাস..." /></SelectTrigger><SelectContent>
                                        {['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'].map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                                    </SelectContent></Select></div>
                                 </div>

                                 <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <Input type="number" placeholder="বেতন টাকা" className="acc-calc" onChange={sumTotal} />
                                    <Input type="number" placeholder="পরীক্ষা ফি" className="acc-calc" onChange={sumTotal}/>
                                 </div>
                                 <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                    <Input type="number" placeholder="ভর্তি ফি" className="acc-calc" onChange={sumTotal}/>
                                    <Input type="number" placeholder="সেশন চার্জ" className="acc-calc" onChange={sumTotal}/>
                                    <Input type="number" placeholder="অন্যান্য" className="acc-calc" onChange={sumTotal}/>
                                 </div>

                                 <div className="rounded-lg bg-primary p-4 text-primary-foreground">
                                    <div className="flex items-center justify-between">
                                        <span className="font-semibold">মোট আদায়:</span>
                                        <span className="font-headline text-3xl font-bold">৳ {total.toLocaleString('bn-BD')}</span>
                                    </div>
                                 </div>

                                 <div>
                                    <Label>আদায়কারী</Label>
                                    <Select><SelectTrigger><SelectValue placeholder="আদায়কারী নির্বাচন করুন" /></SelectTrigger><SelectContent>
                                        {mockStaff.map(s => <SelectItem key={s.id} value={s.name}>{s.name} ({s.desig})</SelectItem>)}
                                    </SelectContent></Select>
                                 </div>

                                 <Button size="lg" className="w-full" disabled={!selectedStudent}><Save className="mr-2 h-5 w-5"/>আদায় সেভ করুন</Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
                <div className="lg:col-span-1">
                    <Card>
                         <CardHeader>
                            <CardTitle>আদায় সংক্রান্ত তথ্য</CardTitle>
                        </CardHeader>
                        <CardContent>
                             <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>রোল</TableHead>
                                            <TableHead>নাম</TableHead>
                                            <TableHead className="text-right">টাকা</TableHead>
                                            <TableHead className="text-right">অ্যাকশন</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {mockCollections.length > 0 ? (
                                            mockCollections.map(col => {
                                                const student = mockStudents.find(s => s.id === col.stdId);
                                                return (
                                                    <TableRow key={col.txId}>
                                                        <TableCell>{student?.roll}</TableCell>
                                                        <TableCell className="font-semibold">{student?.name_bn}</TableCell>
                                                        <TableCell className="text-right font-semibold text-green-600">৳{col.total.toLocaleString('bn-BD')}</TableCell>
                                                        <TableCell className="text-right">
                                                            <Button variant="ghost" size="icon"><Printer className="h-4 w-4 text-primary" /></Button>
                                                            <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                                                        </TableCell>
                                                    </TableRow>
                                                )
                                            })
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                                                    কোনো আদায়কৃত তথ্য নেই।
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                             </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
