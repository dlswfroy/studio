'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore, useCollection, useDoc, useMemoFirebase, errorEmitter, FirestorePermissionError } from '@/firebase';
import { collection, serverTimestamp, deleteDoc, doc, query, orderBy, updateDoc, writeBatch, setDoc, where, getDocs, limit, onSnapshot, type Timestamp } from 'firebase/firestore';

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
import { UserPlus, Save, List, Edit, Trash2, Loader2, Building, Lock, Users, Wifi } from 'lucide-react';
import type { Staff, SchoolConfig } from '@/lib/types';
import { useSchoolConfig } from '@/context/school-config-context';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { useUserSession } from '@/context/user-session-context';
import { Checkbox } from '@/components/ui/checkbox';


function InstitutionSettings() {
  const { config, setConfig, loading } = useSchoolConfig();
  const [formData, setFormData] = useState<SchoolConfig>(config);
  const { toast } = useToast();
  const { session } = useUserSession();
  const [isSaving, setIsSaving] = useState(false);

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

  const handleSave = async () => {
    setIsSaving(true);
    await setConfig(formData);
    setIsSaving(false);
  }
  
  if (loading) {
    return <div className="flex items-center justify-center p-6"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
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
            {session?.role === 'admin' && (
              <>
                <Label htmlFor="logoInput" className="cursor-pointer text-sm text-primary hover:underline">লোগো পরিবর্তন করুন</Label>
                <Input id="logoInput" type="file" onChange={handleLogoChange} className="hidden" accept="image/*" />
              </>
            )}
        </div>
        <div className="md:col-span-2 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div><Label>প্রতিষ্ঠানের নাম</Label><Input name="name" value={formData.name} onChange={handleInputChange} disabled={session?.role !== 'admin'} /></div>
            <div><Label> স্থাপিত</Label><Input name="established" value={formData.established} onChange={handleInputChange} disabled={session?.role !== 'admin'} /></div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div><Label>EIIN নম্বর</Label><Input name="eiin" value={formData.eiin} onChange={handleInputChange} disabled={session?.role !== 'admin'} /></div>
            <div><Label>প্রতিষ্ঠান কোড</Label><Input name="code" value={formData.code} onChange={handleInputChange} disabled={session?.role !== 'admin'} /></div>
          </div>
           <div><Label>ঠিকানা</Label><Input name="addr" value={formData.addr} onChange={handleInputChange} disabled={session?.role !== 'admin'} /></div>
           <div><Label>মোবাইল নং</Label><Input name="mobile" value={formData.mobile} onChange={handleInputChange} disabled={session?.role !== 'admin'} /></div>
        </div>
      </div>
      {session?.role === 'admin' && (
        <div className="flex justify-end">
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              তথ্য সেভ করুন
            </Button>
        </div>
      )}
    </CardContent>
  );
}

function PermissionsTable() {
  const permissions = ['ড্যাসবোর্ড', 'নতুন শিক্ষার্থী যোগ', 'শিক্ষার্থী প্রোফাইল', 'ডিজিটাল হাজিরা', 'ক্লাস রুটিন', 'শিক্ষক ও কর্মচারী', 'হিসাব', 'ফলাফল', 'আইডি কার্ড তৈরি', 'মেসেজ', 'রিপোর্ট', 'সেটিং'];
  const { toast } = useToast();
  const firestore = useFirestore();
  const { session } = useUserSession();
  const staffQuery = useMemoFirebase(() => (firestore && session ? collection(firestore, 'staff') : null), [firestore, session]);
  const { data: staffList, isLoading: loadingStaff } = useCollection<Staff>(staffQuery);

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

  const handleUpdate = (staffId: string) => {
    if (!firestore) return;
    const staffMember = localStaffData.find(s => s.id === staffId);
    if (!staffMember) return;

    setIsSaving(true);
    const { name, permissions } = staffMember;
    const docRef = doc(firestore, 'staff', staffId);
    
    updateDoc(docRef, { permissions })
        .then(() => {
            toast({
                title: "আপডেট সফল হয়েছে",
                description: `${name}-এর পারমিশন সফলভাবে আপডেট হয়েছে।`,
            });
        })
        .catch((serverError) => {
            const permissionError = new FirestorePermissionError({
                path: docRef.path,
                operation: 'update',
                requestResourceData: { permissions },
            });
            errorEmitter.emit('permission-error', permissionError);
        })
        .finally(() => {
            setIsSaving(false);
        });
  };
  
  const handleSaveAll = () => {
    if (!firestore || localStaffData.length === 0) return;
    setIsSaving(true);

    const batch = writeBatch(firestore);

    localStaffData.forEach(staff => {
      const docRef = doc(firestore, 'staff', staff.id);
      batch.update(docRef, { permissions: staff.permissions });
    });

    batch.commit()
        .then(() => {
            toast({
                title: 'সফল হয়েছে',
                description: 'সকল স্টাফের পারমিশন সফলভাবে সেভ করা হয়েছে।',
            });
        })
        .catch((serverError) => {
            const permissionError = new FirestorePermissionError({
                path: 'staff',
                operation: 'write',
                requestResourceData: { note: "Batch updating staff permissions" },
            });
            errorEmitter.emit('permission-error', permissionError);
        })
        .finally(() => {
            setIsSaving(false);
        });
  }

  return (
    <CardContent>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>শিক্ষক/কর্মচারী</TableHead>
              {permissions.map(p => <TableHead key={p} className="text-center whitespace-nowrap">{p}</TableHead>)}
              <TableHead className="text-center">অ্যাকশন</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
             {loadingStaff ? (
                <TableRow key="loading">
                    <TableCell colSpan={permissions.length + 2} className="h-24 text-center">
                        <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                    </TableCell>
                </TableRow>
            ) : localStaffData && localStaffData.length > 0 ? (
                localStaffData.map(staff => (
                  <TableRow key={staff.id}>
                    <TableCell className="font-semibold whitespace-nowrap">{staff.name}</TableCell>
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
                <TableRow key="empty">
                    <TableCell colSpan={permissions.length + 2} className="h-24 text-center text-muted-foreground">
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

function UserAccounts() {
  const { config, setConfig, loading: loadingConfig } = useSchoolConfig();
  const firestore = useFirestore();
  const { session } = useUserSession();
  const { toast } = useToast();

  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminName, setAdminName] = useState('');
  const [adminDesig, setAdminDesig] = useState('');
  const [adminMobile, setAdminMobile] = useState('');
  const [adminPhoto, setAdminPhoto] = useState('');
  const [adminPhotoPreview, setAdminPhotoPreview] = useState<string | null>(null);
  const [isSavingAdmin, setIsSavingAdmin] = useState(false);

  const staffQuery = useMemoFirebase(() => (firestore && session ? query(collection(firestore, 'staff'), orderBy('name')) : null), [firestore, session]);
  const { data: staffList, loading: loadingStaff } = useCollection<Staff>(staffQuery);

  const [staffCredentials, setStaffCredentials] = useState<Record<string, { username: string, password: string }>>({});
  const [savingStaffId, setSavingStaffId] = useState<string | null>(null);

  useEffect(() => {
    if (config) {
      setAdminUsername(config.adminUsername || '');
      setAdminPassword(config.adminPassword || '');
      setAdminName(config.adminName || 'প্রধান অ্যাডমিন');
      setAdminDesig(config.adminDesig || 'প্রধান শিক্ষক');
      setAdminMobile(config.adminMobile || '');
      setAdminPhoto(config.adminPhoto || '');
      setAdminPhotoPreview(config.adminPhoto || null);
    }
  }, [config]);

  useEffect(() => {
    if (staffList) {
      const credentials: Record<string, { username: string, password: string }> = {};
      staffList.forEach(staff => {
        credentials[staff.id] = {
          username: staff.username || '',
          password: staff.password || '',
        };
      });
      setStaffCredentials(credentials);
    }
  }, [staffList]);

  const handleAdminPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = reader.result as string;
          setAdminPhoto(dataUrl);
          setAdminPhotoPreview(dataUrl);
        };
        reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleAdminSave = async () => {
    setIsSavingAdmin(true);
    const success = await setConfig({ 
      adminUsername, 
      adminPassword,
      adminName,
      adminDesig,
      adminMobile,
      adminPhoto,
    });
    if (success) {
      toast({ title: 'সফল', description: 'অ্যাডমিনের তথ্য সেভ হয়েছে।' });
    }
    setIsSavingAdmin(false);
  };

  const handleStaffCredentialChange = (staffId: string, field: 'username' | 'password', value: string) => {
    setStaffCredentials(prev => ({
      ...prev,
      [staffId]: {
        ...prev[staffId],
        [field]: value,
      },
    }));
  };

  const handleStaffSave = (staffId: string) => {
    if (!firestore) return;
    setSavingStaffId(staffId);
    const docRef = doc(firestore, 'staff', staffId);
    const credentialsToSave = staffCredentials[staffId];

    updateDoc(docRef, {
      username: credentialsToSave.username,
      password: credentialsToSave.password
    }).then(() => {
      toast({ title: 'সফল', description: 'স্টাফের তথ্য সেভ হয়েছে।' });
    }).catch((serverError) => {
      const permissionError = new FirestorePermissionError({
        path: docRef.path,
        operation: 'update',
        requestResourceData: credentialsToSave,
      });
      errorEmitter.emit('permission-error', permissionError);
      toast({ variant: 'destructive', title: 'ব্যর্থ', description: 'স্টাফের তথ্য সেভ করা যায়নি।' });
    }).finally(() => {
      setSavingStaffId(null);
    });
  };

  return (
    <CardContent className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>অ্যাডমিন প্রোফাইল ও অ্যাকাউন্ট</CardTitle>
          <CardDescription>প্রধান অ্যাডমিনের প্রোফাইল তথ্য এবং লগইন করার জন্য ইউজারনেম ও পাসওয়ার্ড সেট করুন।</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="md:col-span-1 flex flex-col items-center gap-4">
                    <div className="relative w-32 h-40 rounded-lg border-2 border-dashed bg-muted flex items-center justify-center">
                        {adminPhotoPreview ? (
                            <Image src={adminPhotoPreview} alt="Admin" layout="fill" objectFit="cover" className="rounded-lg" data-ai-hint="professional portrait" />
                        ) : (
                            <span className="text-xs text-muted-foreground p-2 text-center">অ্যাডমিন ছবি</span>
                        )}
                    </div>
                    <Button type="button" size="sm" variant="outline" asChild>
                        <label htmlFor="admin-photo-upload" className="cursor-pointer">
                        <UserPlus className="mr-2 h-4 w-4" /> ছবি পরিবর্তন
                        </label>
                    </Button>
                    <Input id="admin-photo-upload" type="file" className="hidden" accept="image/*" onChange={handleAdminPhotoChange} />
                </div>
                <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label htmlFor="adminName">নাম</Label>
                        <Input id="adminName" value={adminName} onChange={(e) => setAdminName(e.target.value)} disabled={loadingConfig} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="adminDesig">পদবী</Label>
                        <Input id="adminDesig" value={adminDesig} onChange={(e) => setAdminDesig(e.target.value)} disabled={loadingConfig} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="adminMobile">মোবাইল নম্বর</Label>
                        <Input id="adminMobile" value={adminMobile} onChange={(e) => setAdminMobile(e.target.value)} disabled={loadingConfig} />
                    </div>
                    <div />
                    <div className="space-y-2">
                        <Label htmlFor="adminUsername">ইউজারনেম</Label>
                        <Input id="adminUsername" value={adminUsername} onChange={(e) => setAdminUsername(e.target.value)} disabled={loadingConfig} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="adminPassword">পাসওয়ার্ড</Label>
                        <Input id="adminPassword" type="password" value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} disabled={loadingConfig} />
                    </div>
                </div>
            </div>
            <div className="flex justify-end">
              <Button onClick={handleAdminSave} disabled={isSavingAdmin || loadingConfig}>
                {isSavingAdmin ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                অ্যাডমিন তথ্য সেভ করুন
              </Button>
            </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>শিক্ষক ও স্টাফ অ্যাকাউন্ট</CardTitle>
          <CardDescription>প্রতিটি স্টাফের জন্য আলাদা ইউজারনেম ও পাসওয়ার্ড সেট করুন।</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>নাম</TableHead>
                  <TableHead>ইউজারনেম</TableHead>
                  <TableHead>পাসওয়ার্ড</TableHead>
                  <TableHead className="text-right">অ্যাকশন</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingStaff ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                    </TableCell>
                  </TableRow>
                ) : staffList && staffList.length > 0 ? (
                  staffList.map((staff) => (
                    <TableRow key={staff.id}>
                      <TableCell className="font-medium">{staff.name}</TableCell>
                      <TableCell>
                        <Input
                          value={staffCredentials[staff.id]?.username || ''}
                          onChange={(e) => handleStaffCredentialChange(staff.id, 'username', e.target.value)}
                          placeholder="ইউজারনেম দিন"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="password"
                          value={staffCredentials[staff.id]?.password || ''}
                          onChange={(e) => handleStaffCredentialChange(staff.id, 'password', e.target.value)}
                          placeholder="পাসওয়ার্ড দিন"
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          onClick={() => handleStaffSave(staff.id)}
                          disabled={savingStaffId === staff.id}
                        >
                          {savingStaffId === staff.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                          সেভ
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                      কোনো স্টাফ পাওয়া যায়নি।
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </CardContent>
  );
}


export default function SettingsPage() {
    const { session, isLoading: isSessionLoading } = useUserSession();

    if (isSessionLoading) {
        return (
            <div className="flex h-full w-full items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
        );
    }
    
  return (
    <div className="space-y-6">
      <h2 className="font-headline text-3xl font-bold text-primary">সফটওয়্যার সেটিং ও নিয়ন্ত্রণ</h2>
      <Tabs defaultValue="institution" className="w-full">
        <TabsList className="grid w-full grid-cols-1 md:grid-cols-3">
          <TabsTrigger value="institution"><Building className="mr-2 h-4 w-4" />প্রতিষ্ঠান</TabsTrigger>
          {session?.role === 'admin' && (
            <>
              <TabsTrigger value="permissions"><Users className="mr-2 h-4 w-4" />স্টাফ পারমিশন</TabsTrigger>
              <TabsTrigger value="security"><Lock className="mr-2 h-4 w-4" />নিরাপত্তা ও ব্যবহারকারী</TabsTrigger>
            </>
          )}
        </TabsList>

        <TabsContent value="institution">
          <Card>
            <CardHeader><CardTitle>প্রাতিষ্ঠানিক তথ্য</CardTitle><CardDescription>এখান থেকে আপনার প্রতিষ্ঠানের নাম, লোগো এবং অন্যান্য তথ্য পরিবর্তন করুন।</CardDescription></CardHeader>
            <InstitutionSettings />
          </Card>
        </TabsContent>

        {session?.role === 'admin' && (
          <>
            <TabsContent value="permissions">
              <Card>
                  <CardHeader>
                  <CardTitle>ব্যবহারকারী পারমিশন টেবিল</CardTitle>
                  <CardDescription>আপনার স্টাফদের সফটওয়্যারের বিভিন্ন অংশে অ্যাক্সেস দিন বা সীমাবদ্ধ করুন।</CardDescription>
                  </CardHeader>
                  <PermissionsTable />
              </Card>
            </TabsContent>
            <TabsContent value="security">
                <UserAccounts />
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
}
