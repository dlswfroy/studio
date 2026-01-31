'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Camera, Save, User, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { mockStaff } from '@/lib/data';
import type { Staff } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export default function StaffPage() {
    const staffPhotoPlaceholder = PlaceHolderImages.find(img => img.id === 'staff_photo_placeholder')?.imageUrl || '';
    const [photoPreview, setPhotoPreview] = useState(staffPhotoPlaceholder);
    const [staffList, setStaffList] = useState<Staff[]>(mockStaff);

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setPhotoPreview(URL.createObjectURL(e.target.files[0]));
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="font-headline text-3xl font-bold text-primary">শিক্ষক ও কর্মচারী ব্যবস্থাপনা</h2>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="lg:col-span-1">
                    <Card>
                        <CardHeader>
                            <CardTitle>নতুন জনবল নিবন্ধন</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form className="space-y-4">
                                <div className="flex flex-col items-center">
                                    <div className="relative">
                                        <Image 
                                            src={photoPreview} 
                                            alt="Staff Photo" 
                                            width={100} 
                                            height={100} 
                                            className="h-24 w-24 rounded-full border-4 border-card object-cover shadow-lg"
                                            data-ai-hint="professional portrait"
                                        />
                                        <Button size="icon" type="button" className="absolute bottom-0 right-0 h-8 w-8 rounded-full" onClick={() => document.getElementById('staffPhotoInput')?.click()}>
                                            <Camera className="h-4 w-4" />
                                            <input type="file" id="staffPhotoInput" className="hidden" accept="image/*" onChange={handlePhotoChange} />
                                        </Button>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <div><Label>নাম</Label><Input placeholder="পূর্ণ নাম" /></div>
                                    <div><Label>পদবী</Label><Input placeholder="e.g., সহকারী শিক্ষক" /></div>
                                    <div><Label>যোগ্যতা</Label><Input placeholder="e.g., এম.এ, বি.এড" /></div>
                                    <div><Label>বিষয়</Label><Input placeholder="e.g., গণিত" /></div>
                                    <div><Label>জন্ম তারিখ</Label><Input type="date" /></div>
                                    <div><Label>যোগদানের তারিখ</Label><Input type="date" /></div>
                                </div>
                                <Button className="w-full"><Save className="mr-2 h-4 w-4" />সেভ করুন</Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>কর্মরত জনবল তালিকা</CardTitle>
                        </CardHeader>
                        <CardContent>
                             <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>ছবি</TableHead>
                                            <TableHead>নাম ও পদবী</TableHead>
                                            <TableHead>যোগ্যতা ও বিষয়</TableHead>
                                            <TableHead className="text-right">অ্যাকশন</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {staffList.length > 0 ? (
                                            staffList.map((staff) => (
                                                <TableRow key={staff.id}>
                                                    <TableCell>
                                                        <Image src={staff.photo} alt={staff.name} width={40} height={40} className="h-10 w-10 rounded-md object-cover" data-ai-hint="professional portrait" />
                                                    </TableCell>
                                                    <TableCell>
                                                        <p className="font-semibold">{staff.name}</p>
                                                        <p className="text-xs text-muted-foreground">{staff.desig}</p>
                                                    </TableCell>
                                                     <TableCell>
                                                        <p className="font-semibold">{staff.edu}</p>
                                                        <p className="text-xs text-muted-foreground">{staff.sub}</p>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <Button variant="ghost" size="icon">
                                                            <Trash2 className="h-4 w-4 text-destructive" />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                                                    কোনো জনবল পাওয়া যায়নি।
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
