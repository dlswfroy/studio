
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore, useCollection, useDoc, useAuth } from '@/firebase';
import { collection, addDoc, serverTimestamp, deleteDoc, doc, query, orderBy, updateDoc, writeBatch, setDoc } from 'firebase/firestore';
import { getAuth, updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { UserPlus, Save, List, Edit, Trash2, Loader2, Building, Lock, Users } from 'lucide-react';
import type { Staff, SchoolConfig, SystemConfig } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { DatePicker } from '@/components/ui/datepicker';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { useSchoolConfig } from '@/context/school-config-context';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';


function InstitutionSettings() {
  const { config, setConfig } = useSchoolConfig();
  const [formData, setFormData] = useState<SchoolConfig>(config);
  const { toast } = useToast();

  useEffect(() => {
    setFormData(config);
  }, [config]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          const reader = new FileReader();
          reader.onloadend = () => {
            setFormData(prev => ({...prev, logo: reader.result as string}));
          };
          reader.readAsDataURL(e.target.files[0]);
      }
  };

  const handleSave = () => {
    setConfig(formData);
    toast({
      title: "সফল হয়েছে",
      description: "প্রতিষ্ঠানের তথ্য সফলভাবে সেভ হয়েছে।",
    });
  }

  return (
    <CardContent className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="md:col-span-1 flex flex-col items-center gap-4">
            <Image 
              src={formData.logo} 
              alt="Logo" 
              width={128} 
              height={128} 
              className="h-32 w-32 rounded-lg border-2 border-dashed bg-muted object-contain p-1"
              data-ai-hint="school logo"
            />
            <Label htmlFor="logoInput" className="cursor-pointer text-sm text-primary hover:underline">লোগো পরিবর্তন করুন</Label>
            <Input id="logoInput" type="file" onChange={handleLogoChange} className="hidden" accept="image/*" />
        </div>
        <div className="md:col-span-2 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div><Label>প্রতিষ্ঠানের নাম</Label><Input name="name" value={formData.name} onChange={handleInputChange} /></div>
            <div><Label> স্থাপিত</Label><Input name="established" value={formData.established} onChange={handleInputChange} /></div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div><Label>EIIN নম্বর</Label><Input name="eiin" value={formData.eiin} onChange={handleInputChange} /></div>
            <div><Label>প্রতিষ্ঠান কোড</Label><Input name="code" value={formData.code} onChange={handleInputChange} /></div>
          </div>
           <div><Label>ঠিকানা</Label><Input name="addr" value={formData.addr} onChange={handleInputChange} /></div>
           <div><Label>মোবাইল নং</Label><Input name="mobile" value={formData.mobile} onChange={handleInputChange} /></div>
        </div>
      </div>
      <div className="flex justify-end">
          <Button onClick={handleSave}><Save className="mr-2 h-4 w-4" /> তথ্য সেভ করুন</Button>
      </div>
    </CardContent>
  );
}

function AdminControl() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const auth = useAuth();

  const configRef = useMemo(() => firestore ? doc(firestore, 'systemConfig', 'main') : null, [firestore]);
  const { data: systemConfig, loading: loadingConfig } = useDoc<SystemConfig>(configRef);

  const [isLocked, setIsLocked] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');

  useEffect(() => {
    if (systemConfig) {
      setIsLocked(systemConfig.isLocked ?? false);
      setAdminEmail(systemConfig.adminEmail || '');
      setNewAdminEmail(systemConfig.adminEmail || '');
    } else if (!loadingConfig) {
        // If config is loaded and it's null (doesn't exist), set defaults
        setIsLocked(false);
        setAdminEmail('');
        setNewAdminEmail('');
    }
  }, [systemConfig, loadingConfig]);

  const handleUpdateConfig = async (updateData: Partial<SystemConfig>) => {
    if (!configRef) return;
    try {
      await setDoc(configRef, updateData, { merge: true });
      toast({
        title: "সফল হয়েছে",
        description: "সিস্টেম কনফিগারেশন সফলভাবে আপডেট হয়েছে।",
      });
      if (updateData.adminEmail) {
        setAdminEmail(updateData.adminEmail);
      }
    } catch (e: any) {
      toast({
        variant: "destructive",
        title: "আপডেট ব্যর্থ হয়েছে",
        description: e.message || "একটি অপ্রত্যাশিত ত্রুটি ঘটেছে।",
      });
    }
  };

  const handleLockChange = (checked: boolean) => {
    setIsLocked(checked);
    handleUpdateConfig({ isLocked: checked });
  };
  
  const handleSaveAdminEmail = () => {
    if (!newAdminEmail) {
        toast({ variant: 'destructive', title: 'ত্রুটি', description: 'অ্যাডমিনের ইমেল খালি রাখা যাবে না।' });
        return;
    }
    handleUpdateConfig({ adminEmail: newAdminEmail });
  };

  const handlePasswordReset = () => {
      toast({title: "নির্দেশনা", description: "পাসওয়ার্ড রিসেট করার জন্য লগইন পেজে 'পাসওয়ার্ড ভুলে গেছেন?' লিঙ্কে ক্লিক করুন। Firebase-এর এই ফিচারটি বর্তমানে এখানে ইন্টিগ্রেট করা হয়নি।"});
  }

  if (loadingConfig) {
    return <div className="flex items-center justify-center p-6"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return (
    <CardContent className="space-y-6">
      <div className="flex items-center justify-between rounded-lg border bg-muted/30 p-4">
        <div className="space-y-0.5">
          <Label htmlFor="software-lock" className="text-base font-medium">প্রধান শিক্ষকের জন্য সিস্টেম লক</Label>
          <p className="text-sm text-muted-foreground">সক্ষম করা হলে, শুধুমাত্র প্রধান অ্যাডমিন লগইন করতে পারবে।</p>
        </div>
        <Switch id="software-lock" checked={isLocked} onCheckedChange={handleLockChange} />
      </div>
      
      <div className="space-y-4 rounded-lg border p-4">
          <h3 className="font-semibold text-primary">প্রধান অ্যাডমিন সেটআপ</h3>
          <div className="space-y-2">
            <Label htmlFor="adminEmail">অ্যাডমিনের ইমেল</Label>
            <div className="flex gap-2">
                <Input id="adminEmail" placeholder="প্রধান অ্যাডমিনের ইমেল" value={newAdminEmail} onChange={(e) => setNewAdminEmail(e.target.value)} />
                <Button onClick={handleSaveAdminEmail}>ইমেল সেভ করুন</Button>
            </div>
          </div>
           <div className="flex items-center gap-2">
             <Button variant="link" className="p-0 h-auto" onClick={handlePasswordReset}>অ্যাডমিনের পাসওয়ার্ড রিসেট করুন</Button>
           </div>
        </div>
    </CardContent>
  );
}


function PermissionsTable() {
  const permissions = ['ড্যাসবোর্ড', 'শিক্ষার্থীর তথ্য', 'নতুন শিক্ষার্থী যোগ', 'ডিজিটাল হাজিরা', 'শিক্ষক ও কর্মচারী', 'হিসাব', 'ফলাফল', 'আইডি কার্ড তৈরি', 'মেসেজ', 'রিপোর্ট', 'সেটিং'];
  const { toast } = useToast();
  const firestore = useFirestore();
  const staffQuery = useMemo(() => (firestore ? collection(firestore, 'staff') : null), [firestore]);
  const { data: staffList, loading: loadingStaff } = useCollection<Staff>(staffQuery);

  const [localStaffData, setLocalStaffData] = useState<Staff[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (staffList) {
      setLocalStaffData(staffList);
    }
  }, [staffList]);

  const handlePermissionChange = (staffId: string, permission: string, checked: boolean) => {
    setLocalStaffData(prev => prev.map(staff => {
      if (staff.id === staffId) {
        const currentPermissions = staff.permissions || [];
        const newPermissions = checked
          ? [...currentPermissions, permission]
          : currentPermissions.filter(p => p !== permission);
        return { ...staff, permissions: newPermissions };
      }
      return staff;
    }));
  };

  const handleUpdate = async (staffId: string) => {
    if (!firestore) return;
    const staffMember = localStaffData.find(s => s.id === staffId);
    if (!staffMember) return;

    setIsSaving(true);
    const { name, permissions } = staffMember;
    
    try {
        const docRef = doc(firestore, 'staff', staffId);
        await updateDoc(docRef, { permissions });
        toast({
            title: "আপডেট সফল হয়েছে",
            description: `${name}-এর পারমিশন সফলভাবে আপডেট হয়েছে।`,
        });
    } catch(e: any) {
        toast({
            variant: "destructive",
            title: "আপডেট ব্যর্থ হয়েছে",
            description: e.message,
        });
    } finally {
      setIsSaving(false);
    }
  };
  
  const handleSaveAll = async () => {
    if (!firestore || localStaffData.length === 0) return;
    setIsSaving(true);

    const batch = writeBatch(firestore);

    localStaffData.forEach(staff => {
      const docRef = doc(firestore, 'staff', staff.id);
      batch.update(docRef, { permissions: staff.permissions });
    });

    try {
      await batch.commit();
      toast({
        title: 'সফল হয়েছে',
        description: 'সকল স্টাফের পারমিশন সফলভাবে সেভ করা হয়েছে।',
      });
    } catch(e: any) {
      toast({
        variant: "destructive",
        title: "সেভ ব্যর্থ হয়েছে",
        description: e.message,
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <CardContent>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>শিক্ষক/কর্মচারী</TableHead>
              <TableHead>ইমেল</TableHead>
              {permissions.map(p => <TableHead key={p} className="text-center whitespace-nowrap">{p}</TableHead>)}
              <TableHead className="text-center">অ্যাকশন</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
             {loadingStaff ? (
                <TableRow key="loading-row">
                    <TableCell colSpan={permissions.length + 3} className="h-24 text-center">
                        <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                    </TableCell>
                </TableRow>
            ) : localStaffData && localStaffData.length > 0 ? (
                localStaffData.map(staff => (
                  <TableRow key={staff.id}>
                    <TableCell className="font-semibold whitespace-nowrap">{staff.name}</TableCell>
                    <TableCell className="whitespace-nowrap">{staff.email}</TableCell>
                    {permissions.map(p => (
                      <TableCell key={p} className="text-center">
                        <Checkbox checked={(staff.permissions || []).includes(p)} onCheckedChange={(checked) => handlePermissionChange(staff.id, p, checked as boolean)}/>
                      </TableCell>
                    ))}
                    <TableCell className="text-center">
                      <Button size="sm" onClick={() => handleUpdate(staff.id)} disabled={isSaving}>
                         {isSaving ? <Loader2 className="mr-1 h-3 w-3 animate-spin"/> : <Edit className="mr-1 h-3 w-3" />} আপডেট
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
            ) : (
                <TableRow key="empty-row">
                    <TableCell colSpan={permissions.length + 3} className="h-24 text-center text-muted-foreground">
                       স্টাফদের তালিকা এখানে স্বয়ংক্রিয়ভাবে আসবে। প্রথমে 'শিক্ষক ও কর্মচারী' মেনু থেকে স্টাফ যোগ করুন।
                    </TableCell>
                </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="mt-6 flex justify-end">
        <Button onClick={handleSaveAll} disabled={!localStaffData || localStaffData.length === 0 || isSaving}>
            {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Save className="mr-2 h-4 w-4" />}
            সকল পারমিশন সেভ করুন
        </Button>
      </div>
    </CardContent>
  );
}


export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <h2 className="font-headline text-3xl font-bold text-primary">সফটওয়্যার সেটিং ও নিয়ন্ত্রণ</h2>
      <Tabs defaultValue="institution" className="w-full">
        <TabsList className="grid w-full grid-cols-1 md:grid-cols-3">
          <TabsTrigger value="institution"><Building className="mr-2 h-4 w-4" />প্রতিষ্ঠান</TabsTrigger>
          <TabsTrigger value="admin"><Lock className="mr-2 h-4 w-4" />অ্যাডমিন নিয়ন্ত্রণ</TabsTrigger>
          <TabsTrigger value="permissions"><Users className="mr-2 h-4 w-4" />স্টাফ পারমিশন</TabsTrigger>
        </TabsList>

        <TabsContent value="institution">
          <Card>
            <CardHeader><CardTitle>প্রাতিষ্ঠানিক তথ্য</CardTitle><CardDescription>এখান থেকে আপনার প্রতিষ্ঠানের নাম, লোগো এবং অন্যান্য তথ্য পরিবর্তন করুন।</CardDescription></CardHeader>
            <InstitutionSettings />
          </Card>
        </TabsContent>

        <TabsContent value="admin">
          <Card>
            <CardHeader><CardTitle>প্রধান অ্যাডমিন নিয়ন্ত্রণ</CardTitle><CardDescription>সফটওয়্যারটি একজন প্রধান অ্যাডমিনের জন্য লক অথবা আনলক করে রাখুন।</CardDescription></CardHeader>
            <AdminControl />
          </Card>
        </TabsContent>

        <TabsContent value="permissions">
          <Card>
            <CardHeader>
              <CardTitle>ব্যবহারকারী পারমিশন টেবিল</CardTitle>
              <CardDescription>আপনার স্টাফদের সফটওয়্যারের বিভিন্ন অংশে অ্যাক্সেস দিন বা সীমাবদ্ধ করুন।</CardDescription>
            </CardHeader>
            <PermissionsTable />
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
}
