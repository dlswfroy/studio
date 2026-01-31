'use client';

import { automatedPermissionRevocation } from '@/ai/flows/automated-permission-revocation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { mockStaff, schoolConfig } from '@/lib/data';
import Image from 'next/image';
import { useState } from 'react';
import { Camera, FilePenLine, Lock, School, Shield, Bot } from 'lucide-react';
import type { Staff } from '@/lib/types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';

function InstitutionSettings() {
  return (
    <CardContent className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <div className="flex items-center gap-4 rounded-lg border border-dashed bg-muted/50 p-4">
            <Image src={schoolConfig.logo} alt="Logo" width={64} height={64} className="h-16 w-16 rounded-md bg-background object-cover shadow-sm" data-ai-hint="school logo" />
            <div className="flex-1">
              <Label htmlFor="logoInput" className="text-xs font-bold uppercase text-muted-foreground">লোগো পরিবর্তন</Label>
              <Input id="logoInput" type="file" className="mt-1" />
            </div>
          </div>
          <div className="space-y-2">
            <div><Label>প্রতিষ্ঠানের নাম</Label><Input defaultValue={schoolConfig.name} /></div>
            <div><Label>ঠিকানা</Label><Input defaultValue={schoolConfig.addr} /></div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><Label>EIIN নম্বর</Label><Input defaultValue={schoolConfig.eiin} /></div>
            <div><Label>কোড নং</Label><Input defaultValue={schoolConfig.code} /></div>
          </div>
          <div><Label>অন্যান্য তথ্য</Label><Textarea placeholder="অন্যান্য তথ্য লিখুন" /></div>
          <Button className="w-full">তথ্য সেভ করুন</Button>
        </div>
      </div>
    </CardContent>
  );
}

function AdminControl() {
  return (
    <CardContent className="space-y-6">
      <div className="flex items-center justify-between rounded-lg border bg-muted/30 p-4">
        <div className="space-y-0.5">
          <Label htmlFor="software-lock" className="text-base font-medium">সিস্টেম লক</Label>
          <p className="text-sm text-muted-foreground">সক্ষম করা হলে, প্রধান অ্যাডমিন ছাড়া কেউ লগইন করতে পারবে না।</p>
        </div>
        <Switch id="software-lock" />
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-4 rounded-lg border bg-blue-50/30 p-4 dark:bg-blue-900/20">
          <h3 className="font-semibold text-blue-800 dark:text-blue-300">অ্যাডমিন আইডি ও পাসওয়ার্ড</h3>
          <div className="space-y-2">
            <Input placeholder="ইউজার আইডি" />
            <Input type="password" placeholder="পাসওয়ার্ড" />
            <Input type="email" placeholder="ভেরিফিকেশন ইমেল" />
          </div>
          <Button className="w-full">সেট ও ভেরিফাই করুন</Button>
        </div>
        <div className="space-y-4 rounded-lg border p-4">
          <h3 className="font-semibold">পাসওয়ার্ড রিসেট (ইমেল)</h3>
          <div className="space-y-2">
            <Input type="email" placeholder="নিবন্ধিত ইমেল লিখুন" />
            <Button variant="secondary" className="w-full">রিসেট লিংক পাঠান</Button>
          </div>
        </div>
      </div>
    </CardContent>
  );
}

function PermissionsTable() {
  const permissions = ['শিক্ষার্থী তথ্য', 'নতুন শিক্ষার্থী', 'ডিজিটাল হাজিরা', 'শিক্ষক ও কর্মচারী', 'হিসাব', 'ফলাফল', 'আইডি কার্ড', 'মেসেজ', 'রিপোর্ট', 'সেটিং'];
  
  return (
    <CardContent>
      <div className="overflow-x-auto">
        <Table className="min-w-[1200px]">
          <TableHeader>
            <TableRow>
              <TableHead>শিক্ষক/কর্মচারী নাম</TableHead>
              <TableHead>ইউজার আইডি</TableHead>
              <TableHead>পাসওয়ার্ড</TableHead>
              {permissions.map(p => <TableHead key={p} className="text-center">{p}</TableHead>)}
              <TableHead className="text-center">অ্যাকশন</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockStaff.length > 0 ? (
                mockStaff.map(staff => (
                  <TableRow key={staff.id}>
                    <TableCell className="font-semibold">{staff.name}</TableCell>
                    <TableCell><Input defaultValue={staff.userId} className="h-8" /></TableCell>
                    <TableCell><Input type="password" defaultValue={staff.userPass} className="h-8" /></TableCell>
                    {permissions.map(p => (
                      <TableCell key={p} className="text-center">
                        <Checkbox defaultChecked={staff.permissions.includes(p)} />
                      </TableCell>
                    ))}
                    <TableCell className="text-center"><Button size="icon" variant="ghost"><FilePenLine className="h-4 w-4" /></Button></TableCell>
                  </TableRow>
                ))
            ) : (
                <TableRow>
                    <TableCell colSpan={permissions.length + 4} className="h-24 text-center text-muted-foreground">
                        কোনো স্টাফ পাওয়া যায়নি। প্রথমে স্টাফ যোগ করুন।
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="mt-6 flex justify-end">
        <Button disabled={mockStaff.length === 0}>সকল পারমিশন সেভ করুন</Button>
      </div>
    </CardContent>
  );
}

function AutomatedSecurity() {
    const { toast } = useToast();
    const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
    const [reason, setReason] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    if (mockStaff.length === 0) {
        return (
            <CardContent className="space-y-6">
                <Alert>
                    <Bot className="h-4 w-4" />
                    <AlertTitle>স্বয়ংক্রিয় পারমিশন নিরীক্ষা</AlertTitle>
                    <AlertDescription>
                       সন্দেহজনক কার্যকলাপের জন্য একজন স্টাফ সদস্যের পারমিশন স্বয়ংক্রিয়ভাবে নিরীক্ষা এবং প্রত্যাহার করতে GenAI ব্যবহার করুন।
                    </AlertDescription>
                </Alert>
                <Alert variant="destructive" className="mt-4">
                    <AlertTitle>কোনো স্টাফ পাওয়া যায়নি!</AlertTitle>
                    <AlertDescription>
                        এই ফিচারটি ব্যবহার করার জন্য সিস্টেমে স্টাফ যুক্ত করতে হবে। অনুগ্রহ করে প্রথমে স্টাফ যোগ করুন।
                    </AlertDescription>
                </Alert>
                <Link href="/staff" passHref>
                    <Button className="mt-4 w-full">স্টাফ যোগ করুন</Button>
                </Link>
            </CardContent>
        );
    }

    const handleSecurityCheck = async () => {
        if (!selectedStaff || !reason) {
            toast({
                variant: 'destructive',
                title: 'ত্রুটি',
                description: 'অনুগ্রহ করে একজন স্টাফ এবং কারণ নির্বাচন করুন।',
            });
            return;
        }
        setIsLoading(true);
        try {
            const result = await automatedPermissionRevocation({
                staffId: selectedStaff.id,
                reason: reason,
            });

            toast({
                title: 'নিরাপত্তা চেক সম্পন্ন',
                description: result.message,
                variant: result.success ? 'default' : 'destructive',
            });

        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'একটি ত্রুটি ঘটেছে',
                description: ' নিরাপত্তা চেক ব্যর্থ হয়েছে।',
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <CardContent className="space-y-6">
            <Alert>
                <Bot className="h-4 w-4" />
                <AlertTitle>স্বয়ংক্রিয় পারমিশন নিরীক্ষা</AlertTitle>
                <AlertDescription>
                   সন্দেহজনক কার্যকলাপের জন্য একজন স্টাফ সদস্যের পারমিশন স্বয়ংক্রিয়ভাবে নিরীক্ষা এবং প্রত্যাহার করতে GenAI ব্যবহার করুন।
                </AlertDescription>
            </Alert>
            <div className="space-y-4 rounded-lg border p-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                        <Label>স্টাফ নির্বাচন করুন</Label>
                        <Select onValueChange={(id) => setSelectedStaff(mockStaff.find(s => s.id === id) || null)}>
                            <SelectTrigger><SelectValue placeholder=" একজন স্টাফ নির্বাচন করুন..." /></SelectTrigger>
                            <SelectContent>
                                {mockStaff.map(staff => (
                                    <SelectItem key={staff.id} value={staff.id}>{staff.name} - {staff.desig}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div>
                        <Label>সন্দেহজনক কার্যকলাপের কারণ</Label>
                        <Input 
                            placeholder="যেমন: একাধিকবার ভুল পাসওয়ার্ড" 
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                        />
                    </div>
                </div>
                <Button onClick={handleSecurityCheck} disabled={isLoading} className="w-full">
                    {isLoading ? 'প্রসেসিং...' : 'নিরাপত্তা চেক চালান'}
                </Button>
            </div>
        </CardContent>
    );
}

export default function SecurityPage() {
  return (
    <div className="space-y-6">
      <h2 className="font-headline text-3xl font-bold text-primary">নিরাপত্তা ও নিয়ন্ত্রণ</h2>
      <Tabs defaultValue="permissions" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
          <TabsTrigger value="permissions"><Shield className="mr-2 h-4 w-4" />পারমিশন</TabsTrigger>
          <TabsTrigger value="institution"><School className="mr-2 h-4 w-4" />প্রতিষ্ঠান</TabsTrigger>
          <TabsTrigger value="admin"><Lock className="mr-2 h-4 w-4" />অ্যাডমিন</TabsTrigger>
          <TabsTrigger value="automated"><Bot className="mr-2 h-4 w-4" />AI নিরাপত্তা</TabsTrigger>
        </TabsList>
        <TabsContent value="institution">
          <Card>
            <CardHeader><CardTitle>প্রতিষ্ঠান ও লোগো সেটিং</CardTitle></CardHeader>
            <InstitutionSettings />
          </Card>
        </TabsContent>
        <TabsContent value="admin">
          <Card>
            <CardHeader><CardTitle>প্রধান অ্যাডমিন নিয়ন্ত্রণ ও লক</CardTitle></CardHeader>
            <AdminControl />
          </Card>
        </TabsContent>
        <TabsContent value="permissions">
          <Card>
            <CardHeader>
              <CardTitle>ব্যবহারকারী পারমিশন টেবিল</CardTitle>
              <CardDescription>প্রতিটি মডিউলের জন্য ব্যবহারকারীর অ্যাক্সেস নিয়ন্ত্রণ করুন।</CardDescription>
            </CardHeader>
            <PermissionsTable />
          </Card>
        </TabsContent>
        <TabsContent value="automated">
          <Card>
            <CardHeader>
              <CardTitle>স্বয়ংক্রিয় নিরাপত্তা</CardTitle>
              <CardDescription>সন্দেহজনক কার্যকলাপের উপর ভিত্তি করে পারমিশন নিরীক্ষা করুন।</CardDescription>
            </CardHeader>
            <AutomatedSecurity />
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
