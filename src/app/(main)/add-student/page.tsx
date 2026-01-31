'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Camera, FileSpreadsheet, Save } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';

export default function AddStudentPage() {
    const studentPhotoPlaceholder = PlaceHolderImages.find(img => img.id === 'student_photo_placeholder')?.imageUrl || '';
    const [photoPreview, setPhotoPreview] = useState(studentPhotoPlaceholder);
    const [autoId, setAutoId] = useState('');
    const [formState, setFormState] = useState({
        class: '',
        roll: '',
    });

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setPhotoPreview(URL.createObjectURL(e.target.files[0]));
        }
    };
    
    const generateSmartID = (cls: string, roll: string) => {
        if (cls && roll) {
            const year = new Date().getFullYear().toString().slice(-2);
            const classCode = cls.padStart(2, '0');
            const rollCode = roll.padStart(4, '0');
            setAutoId(year + classCode + rollCode);
        } else {
            setAutoId('');
        }
    };

    const handleInputChange = (field: 'class' | 'roll', value: string) => {
        const newFormState = { ...formState, [field]: value };
        setFormState(newFormState);
        generateSmartID(newFormState.class, newFormState.roll);
    };

    return (
        <div className="space-y-6">
            <h2 className="font-headline text-3xl font-bold text-primary">বিস্তারিত শিক্ষার্থী নিবন্ধন</h2>
            <Card>
                <CardContent className="p-6">
                    <form className="space-y-8">
                        <div className="flex flex-col items-center">
                            <div className="relative">
                                <Image 
                                    src={photoPreview} 
                                    alt="Student Photo" 
                                    width={128} 
                                    height={128} 
                                    className="h-32 w-32 rounded-full border-4 border-card object-cover shadow-lg"
                                    data-ai-hint="student portrait"
                                />
                                <Button size="icon" className="absolute bottom-0 right-0 h-10 w-10 rounded-full" onClick={() => document.getElementById('stdPhotoInput')?.click()}>
                                    <Camera className="h-5 w-5" />
                                    <input type="file" id="stdPhotoInput" className="hidden" accept="image/*" onChange={handlePhotoChange} />
                                </Button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                            <div><Label>অটো আইডি</Label><Input type="text" value={autoId} readOnly placeholder="স্বয়ংক্রিয় আইডি" /></div>
                            <div>
                                <Label>শ্রেণি</Label>
                                <Select onValueChange={(value) => handleInputChange('class', value)}>
                                    <SelectTrigger><SelectValue placeholder="নির্বাচন করুন" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="06">৬ষ্ঠ</SelectItem>
                                        <SelectItem value="07">৭ম</SelectItem>
                                        <SelectItem value="08">৮ম</SelectItem>
                                        <SelectItem value="09">৯ম</SelectItem>
                                        <SelectItem value="10">১০ম</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div><Label>রোল নং</Label><Input type="number" placeholder="রোল নম্বর" onChange={(e) => handleInputChange('roll', e.target.value)} /></div>
                            <div><Label>জন্ম তারিখ</Label><Input type="date" /></div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                             <Input placeholder="শিক্ষার্থীর নাম (বাংলা)" />
                             <Input placeholder="Student Name (English)" />
                             <Input placeholder="পিতার নাম (বাংলা)" />
                             <Input placeholder="Father's Name (English)" />
                             <Input placeholder="মাতার নাম (বাংলা)" />
                             <Input placeholder="Mother's Name (English)" />
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                            <Input placeholder="জন্ম নিবন্ধন নম্বর" />
                            <Input placeholder="মোবাইল নম্বর" />
                            <Input placeholder="পিতার এনআইডি" />
                            <Input placeholder="মাতার এনআইডি" />
                            <Select><SelectTrigger><SelectValue placeholder="লিঙ্গ" /></SelectTrigger><SelectContent><SelectItem value="male">পুরুষ</SelectItem><SelectItem value="female">মহিলা</SelectItem></SelectContent></Select>
                            <Select><SelectTrigger><SelectValue placeholder="ধর্ম" /></SelectTrigger><SelectContent><SelectItem value="islam">ইসলাম</SelectItem><SelectItem value="hindu">হিন্দু</SelectItem><SelectItem value="other">অন্যান্য</SelectItem></SelectContent></Select>
                             <Select><SelectTrigger><SelectValue placeholder="গ্রুপ" /></SelectTrigger><SelectContent><SelectItem value="na">প্রযোজ্য নয়</SelectItem><SelectItem value="science">বিজ্ঞান</SelectItem><SelectItem value="humanities">মানবিক</SelectItem></SelectContent></Select>
                        </div>
                        
                        <div className="space-y-4 rounded-lg bg-muted/50 p-4">
                            <div className="flex items-center justify-between">
                                <h3 className="font-semibold text-foreground">বর্তমান ঠিকানা</h3>
                                <div className="flex items-center space-x-2">
                                    <Checkbox id="sameAddress" />
                                    <label htmlFor="sameAddress" className="text-sm font-medium leading-none">স্থায়ী ঠিকানা একই</label>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                <Input placeholder="গ্রাম/ওয়ার্ড" />
                                <Input placeholder="ইউনিয়ন/পৌরসভা" />
                                <Input placeholder="ডাকঘর" />
                                <Input placeholder="উপজেলা" />
                                <Input placeholder="জেলা" className="sm:col-span-2 lg:col-span-1" />
                            </div>
                        </div>

                        <div className="space-y-4 rounded-lg bg-muted/50 p-4">
                             <h3 className="font-semibold text-foreground">স্থায়ী ঠিকানা</h3>
                             <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                <Input placeholder="গ্রাম/ওয়ার্ড" />
                                <Input placeholder="ইউনিয়ন/পৌরসভা" />
                                <Input placeholder="ডাকঘর" />
                                <Input placeholder="উপজেলা" />
                                <Input placeholder="জেলা" className="sm:col-span-2 lg:col-span-1" />
                            </div>
                        </div>
                        
                        <div className="flex flex-col gap-4 md:flex-row">
                            <Button className="flex-1" size="lg"><Save className="mr-2 h-5 w-5" />কনফার্ম সেভ</Button>
                             <Button variant="outline" className="flex-1" size="lg"><FileSpreadsheet className="mr-2 h-5 w-5" />এক্সেল আপলোড</Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
