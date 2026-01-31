'use client';

import { useState } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format } from 'date-fns';
import { bn } from 'date-fns/locale';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  CalendarIcon,
  CheckCircle2,
  XCircle,
  Printer,
  Save,
  Send,
  CalendarPlus,
  BarChart,
  UserCheck,
} from 'lucide-react';

// Mock data structure - In a real app, this would come from a database.
const MOCK_STUDENTS: Record<string, { id: string; roll: string; name: string }[]> = {
  '6': Array.from({ length: 5 }, (_, i) => ({ id: `600${i + 1}`, roll: `${i + 1}`, name: `৬ষ্ঠ শ্রেণির ছাত্র ${i + 1}` })),
  '7': Array.from({ length: 5 }, (_, i) => ({ id: `700${i + 1}`, roll: `${i + 1}`, name: `৭ম শ্রেণির ছাত্র ${i + 1}` })),
  '8': Array.from({ length: 5 }, (_, i) => ({ id: `800${i + 1}`, roll: `${i + 1}`, name: `৮ম শ্রেণির ছাত্র ${i + 1}` })),
  '9': Array.from({ length: 5 }, (_, i) => ({ id: `900${i + 1}`, roll: `${i + 1}`, name: `৯ম শ্রেণির ছাত্র ${i + 1}` })),
  '10': Array.from({ length: 5 }, (_, i) => ({ id: `1000${i + 1}`, roll: `${i + 1}`, name: `১০ম শ্রেণির ছাত্র ${i + 1}` })),
};

const attendanceSchema = z.object({
  students: z.array(
    z.object({
      id: z.string(),
      roll: z.string(),
      name: z.string(),
      status: z.enum(['present', 'absent'], {
        required_error: 'হাজিরা আবশ্যক',
      }),
    })
  ),
});

type AttendanceFormData = z.infer<typeof attendanceSchema>;

function AttendanceTaking() {
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const { toast } = useToast();
  
  const isHoliday = selectedDate.getDay() === 5; // Friday as a holiday example

  const { control, handleSubmit, setValue, reset, watch } = useForm<AttendanceFormData>({
    resolver: zodResolver(attendanceSchema),
    defaultValues: { students: [] },
  });

  const { fields } = useFieldArray({ control, name: 'students' });
  const studentData = watch('students');

  const handleClassChange = (classValue: string) => {
    setSelectedClass(classValue);
    const studentsForClass = MOCK_STUDENTS[classValue] || [];
    const formattedStudents = studentsForClass.map(s => ({...s, status: 'present' as 'present' | 'absent'}));
    reset({ students: formattedStudents });
  };
  
  const markAllPresent = () => {
     const updatedStudents = studentData.map(s => ({ ...s, status: 'present' as 'present' }));
     setValue('students', updatedStudents);
  };

  const onSubmit = (data: AttendanceFormData) => {
    // In a real app, this data would be saved to a database.
    // Logic to prevent editing after saving would be handled server-side.
    console.log({ class: selectedClass, date: selectedDate, attendance: data });
    toast({
      title: 'হাজিরা সেভ হয়েছে',
      description: `শ্রেণি ${selectedClass}-এর ${format(selectedDate, 'P', { locale: bn })} তারিখের হাজিরা সফলভাবে সেভ করা হয়েছে।`,
    });
  };
  
  return (
     <Card>
      <CardHeader>
        <CardTitle>দৈনিক হাজিরা গ্রহণ</CardTitle>
        <CardDescription>
          শ্রেণি ও তারিখ নির্বাচন করে শিক্ষার্থীদের হাজিরা নিন।
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select onValueChange={handleClassChange}>
            <SelectTrigger><SelectValue placeholder="শ্রেণি নির্বাচন করুন" /></SelectTrigger>
            <SelectContent>
              {['6', '7', '8', '9', '10'].map(c => <SelectItem key={c} value={c}>{c}ম</SelectItem>)}
            </SelectContent>
          </Select>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={cn('w-full justify-start text-left font-normal', !selectedDate && 'text-muted-foreground' )}>
                <CalendarIcon className="mr-2 h-4 w-4" />
                {selectedDate ? format(selectedDate, 'PPP', { locale: bn }) : <span>তারিখ বাছাই করুন</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={selectedDate} onSelect={(d) => setSelectedDate(d || new Date())} initialFocus /></PopoverContent>
          </Popover>
        </div>

        {isHoliday && (
            <div className="text-center p-6 bg-yellow-50 border border-yellow-200 rounded-md">
                <p className="font-semibold text-yellow-700">আজ একটি সরকারি ছুটির দিন। হাজিরা গ্রহণ বন্ধ রয়েছে।</p>
            </div>
        )}

        {selectedClass && !isHoliday && (
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="flex justify-end mb-4">
                <Button type="button" variant="outline" size="sm" onClick={markAllPresent}>
                  <CheckCircle2 className="mr-2 h-4 w-4" /> সকলকে উপস্থিত করুন
                </Button>
            </div>
            <div className="overflow-x-auto rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>রোল</TableHead>
                    <TableHead>শিক্ষার্থীর নাম</TableHead>
                    <TableHead className="text-right">হাজিরা</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fields.length > 0 ? (
                    fields.map((field, index) => (
                      <TableRow key={field.id}>
                        <TableCell className="font-medium">{field.roll}</TableCell>
                        <TableCell>{field.name}</TableCell>
                        <TableCell className="text-right">
                          <Controller
                            control={control}
                            name={`students.${index}.status`}
                            render={({ field: controllerField }) => (
                              <RadioGroup
                                onValueChange={controllerField.onChange}
                                value={controllerField.value}
                                className="inline-flex items-center gap-4"
                              >
                                <Label className="flex items-center gap-2 cursor-pointer text-green-600 font-medium">
                                  <RadioGroupItem value="present" id={`present-${index}`} />
                                  উপস্থিত
                                </Label>
                                <Label className="flex items-center gap-2 cursor-pointer text-red-600 font-medium">
                                  <RadioGroupItem value="absent" id={`absent-${index}`} />
                                  অনুপস্থিত
                                </Label>
                              </RadioGroup>
                            )}
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={3} className="h-24 text-center">
                        এই শ্রেণির জন্য কোনো শিক্ষার্থীর তথ্য পাওয়া যায়নি।
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
             <CardFooter className="flex justify-end gap-2 pt-6">
                <Button variant="destructive" type="button" disabled={fields.length === 0}>
                  <Send className="mr-2 h-4 w-4" /> অনুপস্থিতদের SMS দিন
                </Button>
                <Button type="submit" disabled={fields.length === 0}>
                  <Save className="mr-2 h-4 w-4" /> হাজিরা সেভ করুন
                </Button>
            </CardFooter>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

function AttendanceReport() {
    const [filterClass, setFilterClass] = useState<string>('');
    const [startDate, setStartDate] = useState<Date | undefined>();
    const [endDate, setEndDate] = useState<Date | undefined>();
    
    // This is mock data for demonstration. In a real app, this would be fetched and calculated.
    const reportData = MOCK_STUDENTS[filterClass as keyof typeof MOCK_STUDENTS] || [];
    const getMockPercentage = (roll: string) => {
        const hash = roll.split('').reduce((acc, char) => char.charCodeAt(0) + acc, 0);
        return 70 + (hash % 30); // Percentage between 70 and 100
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>হাজিরা রিপোর্ট</CardTitle>
                <CardDescription>মাসিক ও তারিখ অনুযায়ী শ্রেণিভিত্তিক উপস্থিতির হার দেখুন এবং প্রিন্ট করুন। ছুটির দিনগুলো মোট কার্যদিবস থেকে বাদ দেওয়া হয়েছে।</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    <Select onValueChange={setFilterClass}>
                        <SelectTrigger><SelectValue placeholder="শ্রেণি ফিল্টার করুন" /></SelectTrigger>
                        <SelectContent>
                            {['6', '7', '8', '9', '10'].map(c => <SelectItem key={c} value={c}>{c}ম</SelectItem>)}
                        </SelectContent>
                    </Select>
                     <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className={cn('w-full justify-start text-left font-normal', !startDate && 'text-muted-foreground' )}>
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {startDate ? format(startDate, 'PPP', { locale: bn }) : <span>শুরুর তারিখ</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={startDate} onSelect={setStartDate} /></PopoverContent>
                      </Popover>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className={cn('w-full justify-start text-left font-normal', !endDate && 'text-muted-foreground' )}>
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {endDate ? format(endDate, 'PPP', { locale: bn }) : <span>শেষ তারিখ</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={endDate} onSelect={setEndDate} /></PopoverContent>
                      </Popover>
                      <Button disabled={!filterClass || !startDate || !endDate}>
                        <Printer className="mr-2 h-4 w-4" /> রিপোর্ট প্রিন্ট করুন
                      </Button>
                </div>
                 <div className="overflow-x-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>রোল</TableHead>
                                <TableHead>নাম</TableHead>
                                <TableHead>মাস</TableHead>
                                <TableHead className="text-right">উপস্থিতির হার</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filterClass && reportData.length > 0 ? (
                                reportData.map(student => {
                                    const percentage = getMockPercentage(student.roll);
                                    return (
                                         <TableRow key={student.id}>
                                            <TableCell>{student.roll}</TableCell>
                                            <TableCell>{student.name}</TableCell>
                                            <TableCell>{format(new Date(), 'MMMM', {locale: bn})}</TableCell>
                                            <TableCell className={cn("text-right font-bold", percentage < 85 ? "text-red-500" : "text-green-600")}>
                                                {percentage}%
                                            </TableCell>
                                        </TableRow>
                                    )
                                })
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-24 text-center">রিপোর্ট দেখার জন্য শ্রেণি নির্বাচন করুন।</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    )
}

function AddHoliday() {
    const { toast } = useToast();
    const [holidayDate, setHolidayDate] = useState<Date | undefined>();
    const [holidayReason, setHolidayReason] = useState('');

    const handleAddHoliday = () => {
        if (holidayDate && holidayReason) {
            console.log({ date: holidayDate, reason: holidayReason });
            toast({
                title: "ছুটি যোগ হয়েছে",
                description: `${format(holidayDate, 'P', {locale: bn})} তারিখটি "${holidayReason}" এর জন্য ছুটির তালিকাভুক্ত করা হয়েছে।`,
            });
            setHolidayDate(undefined);
            setHolidayReason('');
        } else {
             toast({
                variant: 'destructive',
                title: "ত্রুটি",
                description: "অনুগ্রহ করে তারিখ এবং ছুটির কারণ উভয়ই উল্লেখ করুন।",
            });
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>অতিরিক্ত ছুটি যোগ করুন</CardTitle>
                <CardDescription>সরকারি ছুটি ব্যতীত অন্য কোনো বিশেষ প্রয়োজনে ছুটি যোগ করুন।</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="outline" className={cn('w-full justify-start text-left font-normal', !holidayDate && 'text-muted-foreground')}>
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {holidayDate ? format(holidayDate, 'PPP', { locale: bn }) : <span>ছুটির তারিখ বাছাই করুন</span>}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={holidayDate} onSelect={setHolidayDate} /></PopoverContent>
                    </Popover>
                    <Input placeholder="ছুটির কারণ" value={holidayReason} onChange={(e) => setHolidayReason(e.target.value)} />
                 </div>
            </CardContent>
            <CardFooter className="justify-end">
                <Button onClick={handleAddHoliday}><CalendarPlus className="mr-2 h-4 w-4"/> ছুটি যোগ করুন</Button>
            </CardFooter>
        </Card>
    )
}


export default function AttendancePage() {
  return (
    <div className="space-y-6">
      <h2 className="font-headline text-3xl font-bold text-primary">ডিজিটাল হাজিরা ও রিপোর্ট</h2>
      <Tabs defaultValue="attendance" className="w-full">
        <TabsList className="grid w-full grid-cols-1 md:grid-cols-2">
          <TabsTrigger value="attendance"><UserCheck className="mr-2 h-4 w-4" />হাজিরা গ্রহণ</TabsTrigger>
          <TabsTrigger value="report"><BarChart className="mr-2 h-4 w-4" />রিপোর্ট ও ছুটি</TabsTrigger>
        </TabsList>

        <TabsContent value="attendance">
            <AttendanceTaking />
        </TabsContent>
        <TabsContent value="report" className="space-y-6">
            <AttendanceReport />
            <AddHoliday />
        </TabsContent>
      </Tabs>
    </div>
  );
}
