'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useFirestore } from '@/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Loader2, Search, Printer, User } from 'lucide-react';
import type { Student } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useSchoolConfig } from '@/context/school-config-context';
import { format } from 'date-fns';

const classOptions = [
    { value: '6', label: 'ষষ্ঠ' },
    { value: '7', label: 'সপ্তম' },
    { value: '8', label: 'অষ্টম' },
    { value: '9', label: 'নবম' },
    { value: '10', 'label': 'দশম' },
];

export default function StudentProfilePage() {
    const [searchClass, setSearchClass] = useState('');
    const [searchRoll, setSearchRoll] = useState('');
    const [student, setStudent] = useState<Student | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const firestore = useFirestore();
    const { toast } = useToast();
    const { config: schoolConfig } = useSchoolConfig();
    const studentPhotoPlaceholder = PlaceHolderImages.find(p => p.id === 'student_photo_placeholder')?.imageUrl || '';

    const handleSearch = async () => {
        if (!searchClass || !searchRoll) {
            toast({
                variant: 'destructive',
                title: 'ত্রুটি',
                description: 'অনুগ্রহ করে শ্রেণি ও রোল নম্বর দিন।',
            });
            return;
        }
        setIsLoading(true);
        setStudent(null);
        try {
            if (!firestore) {
                throw new Error("Firestore is not initialized");
            }
            const studentsRef = collection(firestore, 'students');
            const q = query(studentsRef, where("class", "==", searchClass), where("roll", "==", searchRoll));
            const querySnapshot = await getDocs(q);

            if (querySnapshot.empty) {
                toast({
                    variant: 'destructive',
                    title: 'শিক্ষার্থী পাওয়া যায়নি',
                    description: 'এই রোল নম্বরের কোনো শিক্ষার্থী এই শ্রেণিতে নেই।',
                });
                setStudent(null);
            } else {
                const studentDoc = querySnapshot.docs[0];
                setStudent({ id: studentDoc.id, ...studentDoc.data() } as Student);
                toast({
                    title: 'শিক্ষার্থী পাওয়া গেছে',
                });
            }
        } catch (e: any) {
            console.error("Search error:", e);
            toast({
                variant: 'destructive',
                title: 'অনুসন্ধানে ত্রুটি',
                description: 'শিক্ষার্থী খুঁজতে গিয়ে একটি সমস্যা হয়েছে।',
            });
        } finally {
            setIsLoading(false);
        }
    };
    
    const handlePrint = () => {
        window.print();
    }

    return (
        <div className="space-y-6">
            <h2 className="font-headline text-3xl font-bold text-primary">শিক্ষার্থী প্রোফাইল অনুসন্ধান</h2>
            
            <Card className="printable-profile-footer">
                <CardHeader>
                    <CardTitle>শিক্ষার্থী খুঁজুন</CardTitle>
                    <CardDescription>শ্রেণি ও রোল নম্বর দিয়ে শিক্ষার্থীর প্রোফাইল দেখুন।</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="space-y-2">
                            <Label>শ্রেণি</Label>
                            <Select onValueChange={setSearchClass} value={searchClass}>
                                <SelectTrigger><SelectValue placeholder="শ্রেণি নির্বাচন করুন" /></SelectTrigger>
                                <SelectContent>
                                    {classOptions.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>রোল নম্বর</Label>
                            <Input
                                placeholder="রোল নম্বর দিন"
                                value={searchRoll}
                                onChange={(e) => setSearchRoll(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2 flex items-end">
                            <Button onClick={handleSearch} disabled={isLoading} className="w-full">
                                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
                                অনুসন্ধান করুন
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {isLoading && (
                 <div className="flex justify-center items-center h-40"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
            )}

            {student ? (
                <Card id="printable-profile">
                    <CardHeader className="text-center border-b pb-4">
                        <Image src={schoolConfig.logo} alt="School Logo" width={80} height={80} className="mx-auto rounded-full" data-ai-hint="school logo"/>
                        <h2 className="text-3xl font-bold font-headline text-primary mt-2">{schoolConfig.name}</h2>
                        <p className="text-sm text-muted-foreground">{schoolConfig.addr}</p>
                        <h3 className="font-bold text-xl border-y py-1 mt-4 text-primary">শিক্ষার্থী প্রোফাইল</h3>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            <div className="md:col-span-1 flex flex-col items-center">
                                <Image 
                                    src={student.photo || studentPhotoPlaceholder} 
                                    alt={student.name_bn}
                                    width={150}
                                    height={200}
                                    className="rounded-lg border-2 object-cover"
                                    data-ai-hint="student portrait"
                                />
                                <p className="font-bold text-xl mt-4">{student.name_bn}</p>
                                <p className="text-sm text-muted-foreground">{student.name_en}</p>
                            </div>
                            <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
                                <div className="space-y-1"><Label className="text-muted-foreground">ছাত্র আইডি</Label><p className="font-semibold font-mono">{student.id}</p></div>
                                <div className="space-y-1"><Label className="text-muted-foreground">শ্রেণি</Label><p className="font-semibold">{classOptions.find(c=>c.value === student.class)?.label}</p></div>
                                <div className="space-y-1"><Label className="text-muted-foreground">রোল নং</Label><p className="font-semibold">{student.roll}</p></div>
                                <div className="space-y-1"><Label className="text-muted-foreground">শাখা</Label><p className="font-semibold">{student.group}</p></div>
                                
                                <div className="space-y-1 sm:col-span-2 pt-2 border-t mt-2"><Label className="text-muted-foreground">পিতার নাম (বাংলা)</Label><p className="font-semibold">{student.f_name_bn}</p></div>
                                <div className="space-y-1 sm:col-span-2"><Label className="text-muted-foreground">পিতার নাম (ইংরেজি)</Label><p className="font-semibold">{student.f_name_en}</p></div>
                                
                                <div className="space-y-1 sm:col-span-2 pt-2 border-t mt-2"><Label className="text-muted-foreground">মাতার নাম (বাংলা)</Label><p className="font-semibold">{student.m_name_bn}</p></div>
                                <div className="space-y-1 sm:col-span-2"><Label className="text-muted-foreground">মাতার নাম (ইংরেজি)</Label><p className="font-semibold">{student.m_name_en}</p></div>

                                <div className="space-y-1 pt-2 border-t mt-2"><Label className="text-muted-foreground">জন্ম তারিখ</Label><p className="font-semibold">{student.dob && !isNaN(new Date(student.dob).getTime()) ? format(new Date(student.dob), 'dd/MM/yyyy') : (student.dob || 'N/A')}</p></div>
                                <div className="space-y-1 pt-2 border-t mt-2"><Label className="text-muted-foreground">জন্ম নিবন্ধন নম্বর</Label><p className="font-semibold">{student.brn || 'N/A'}</p></div>
                                
                                <div className="space-y-1"><Label className="text-muted-foreground">লিঙ্গ</Label><p className="font-semibold">{student.gender}</p></div>
                                <div className="space-y-1"><Label className="text-muted-foreground">ধর্ম</Label><p className="font-semibold">{student.religion}</p></div>

                                <div className="space-y-1"><Label className="text-muted-foreground">মোবাইল (অভিভাবক)</Label><p className="font-semibold">{student.mobile}</p></div>
                                <div className="space-y-1"><Label className="text-muted-foreground">মোবাইল (শিক্ষার্থী)</Label><p className="font-semibold">{student.s_mobile || 'N/A'}</p></div>

                                <div className="space-y-1"><Label className="text-muted-foreground">পিতার NID</Label><p className="font-semibold">{student.f_nid || 'N/A'}</p></div>
                                <div className="space-y-1"><Label className="text-muted-foreground">মাতার NID</Label><p className="font-semibold">{student.m_nid || 'N/A'}</p></div>
                                
                                <div className="sm:col-span-2 space-y-1 pt-2 border-t mt-2">
                                  <Label className="text-muted-foreground">বর্তমান ঠিকানা</Label>
                                  <p className="font-semibold">{`গ্রাম: ${student.cur_addr.vill}, ইউনিয়ন: ${student.cur_addr.uni}, ডাকঘর: ${student.cur_addr.post}, উপজেলা: ${student.cur_addr.upz}, জেলা: ${student.cur_addr.dist}`}</p>
                                </div>
                                <div className="sm:col-span-2 space-y-1">
                                  <Label className="text-muted-foreground">স্থায়ী ঠিকানা</Label>
                                  <p className="font-semibold">{`গ্রাম: ${student.per_addr.vill}, ইউনিয়ন: ${student.per_addr.uni}, ডাকঘর: ${student.per_addr.post}, উপজেলা: ${student.per_addr.upz}, জেলা: ${student.per_addr.dist}`}</p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="justify-end printable-profile-footer">
                        <Button onClick={handlePrint}><Printer className="mr-2" /> প্রোফাইল প্রিন্ট করুন</Button>
                    </CardFooter>
                </Card>
            ) : (
                <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-64 rounded-lg border border-dashed">
                    <User className="w-16 h-16 mb-4" />
                    <h3 className="font-semibold text-lg">শিক্ষার্থীর তথ্য এখানে প্রদর্শিত হবে</h3>
                    <p className="text-sm">অনুগ্রহ করে শ্রেণি ও রোল নম্বর দিয়ে অনুসন্ধান করুন।</p>
                </div>
            )}
        </div>
    );
}
