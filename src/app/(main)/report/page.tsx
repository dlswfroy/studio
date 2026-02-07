'use client';
import { useState, useMemo } from 'react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { format, getYear, getMonth, getDate, parseISO } from 'date-fns';
import { bn } from 'date-fns/locale';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { BarChart, Printer, Loader2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DatePicker } from '@/components/ui/datepicker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from '@/components/ui/table';
import type { Collection } from '@/lib/types';
import { useSchoolConfig } from '@/context/school-config-context';
import Image from 'next/image';

const toBengaliNumerals = (numStr: string | number) => {
  if (numStr === null || numStr === undefined) return '';
  const bengaliNumerals: { [key: string]: string } = {
    '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪', '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯'
  };
  return String(numStr).replace(/[0-9]/g, (match) => bengaliNumerals[match]);
};

export default function ReportPage() {
    const { toast } = useToast();
    const firestore = useFirestore();
    const { config: schoolConfig, loading: schoolConfigLoading } = useSchoolConfig();

    const [reportType, setReportType] = useState('daily');
    const [selectedDate, setSelectedDate] = useState<string>(format(new Date(), 'MM/dd/yyyy'));
    const [selectedMonth, setSelectedMonth] = useState<string>(String(getMonth(new Date())));
    const [selectedYear, setSelectedYear] = useState<string>(String(getYear(new Date())));
    
    const [reportData, setReportData] = useState<Collection[]>([]);
    const [reportTitle, setReportTitle] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const collectionsQuery = useMemoFirebase(() => (firestore ? query(collection(firestore, 'collections'), orderBy('date', 'desc')) : null), [firestore]);
    const { data: allCollections, loading: loadingCollections } = useCollection<Collection>(collectionsQuery);
    
    const years = useMemo(() => {
        if (!allCollections) return [String(getYear(new Date()))];
        const uniqueYears = new Set(allCollections.map(item => getYear(parseISO(item.date))));
        return Array.from(uniqueYears).sort((a, b) => b - a).map(String);
    }, [allCollections]);

    const months = [
        { value: '0', label: 'জানুয়ারী' }, { value: '1', label: 'ফেব্রুয়ারী' }, { value: '2', label: 'মার্চ' },
        { value: '3', label: 'এপ্রিল' }, { value: '4', label: 'মে' }, { value: '5', label: 'জুন' },
        { value: '6', label: 'জুলাই' }, { value: '7', label: 'আগস্ট' }, { value: '8', label: 'সেপ্টেম্বর' },
        { value: '9', label: 'অক্টোবর' }, { value: '10', label: 'নভেম্বর' }, { value: '11', label: 'ডিসেম্বর' },
    ];
    
    const handleGenerateReport = () => {
        setIsLoading(true);
        setReportData([]);

        if (!allCollections) {
            toast({ variant: "destructive", title: "তথ্য নেই", description: "আদায়ের কোনো তথ্য পাওয়া যায়নি।" });
            setIsLoading(false);
            return;
        }

        let filteredData: Collection[] = [];
        let title = '';

        if (reportType === 'daily') {
            const date = new Date(selectedDate);
            if (isNaN(date.getTime())) {
                toast({ variant: 'destructive', title: 'ভুল তারিখ', description: 'অনুগ্রহ করে একটি সঠিক তারিখ নির্বাচন করুন।' });
                setIsLoading(false);
                return;
            }
            const targetDay = getDate(date);
            const targetMonth = getMonth(date);
            const targetYear = getYear(date);
            
            filteredData = allCollections.filter(item => {
                const itemDate = parseISO(item.date);
                return getDate(itemDate) === targetDay && getMonth(itemDate) === targetMonth && getYear(itemDate) === targetYear;
            });
            title = `দৈনিক রিপোর্ট (${format(date, 'dd MMMM, yyyy', { locale: bn })})`;
        } else if (reportType === 'monthly') {
            const month = parseInt(selectedMonth, 10);
            const year = parseInt(selectedYear, 10);
            filteredData = allCollections.filter(item => {
                const itemDate = parseISO(item.date);
                return getMonth(itemDate) === month && getYear(itemDate) === year;
            });
            const monthName = months.find(m => m.value === selectedMonth)?.label;
            title = `মাসিক রিপোর্ট (${monthName}, ${toBengaliNumerals(selectedYear)})`;
        } else if (reportType === 'yearly') {
            const year = parseInt(selectedYear, 10);
            filteredData = allCollections.filter(item => {
                const itemDate = parseISO(item.date);
                return getYear(itemDate) === year;
            });
            title = `বাৎসরিক রিপোর্ট (${toBengaliNumerals(selectedYear)})`;
        }
        
        setReportData(filteredData);
        setReportTitle(title);
        setIsLoading(false);
        if (filteredData.length === 0) {
            toast({ title: 'কোনো তথ্য পাওয়া যায়নি', description: 'নির্বাচিত সময়কালে কোনো লেনদেন হয়নি।' });
        }
    };

    const totals = useMemo(() => {
        const totalIncome = reportData.reduce((sum, item) => sum + item.total, 0);
        const totalExpense = 0; // Placeholder for now
        const net = totalIncome - totalExpense;
        return { totalIncome, totalExpense, net };
    }, [reportData]);

    const getTransactionDescription = (item: Collection) => {
      const descriptions = [
          item.monthly_fee_current && item.monthly_fee_current > 0 && `মাসিক বেতন (${item.monthly_fee_month}): ৳${toBengaliNumerals(item.monthly_fee_current)}`,
          item.monthly_fee_due && item.monthly_fee_due > 0 && `বকেয়া: ৳${toBengaliNumerals(item.monthly_fee_due)}`,
          item.monthly_fee_fine && item.monthly_fee_fine > 0 && `জরিমানা: ৳${toBengaliNumerals(item.monthly_fee_fine)}`,
          item.exam_fee_half_yearly && item.exam_fee_half_yearly > 0 && `অর্ধ-বার্ষিক: ৳${toBengaliNumerals(item.exam_fee_half_yearly)}`,
          item.exam_fee_annual && item.exam_fee_annual > 0 && `বার্ষিক: ৳${toBengaliNumerals(item.exam_fee_annual)}`,
          item.exam_fee_pre_test && item.exam_fee_pre_test > 0 && `প্রাক-নির্বাচনী: ৳${toBengaliNumerals(item.exam_fee_pre_test)}`,
          item.exam_fee_test && item.exam_fee_test > 0 && `নির্বাচনী: ৳${toBengaliNumerals(item.exam_fee_test)}`,
          item.admission_fee && item.admission_fee > 0 && `ভর্তি: ৳${toBengaliNumerals(item.admission_fee)}`,
          item.session_fee && item.session_fee > 0 && `সেশন: ৳${toBengaliNumerals(item.session_fee)}`,
          item.scout_fee && item.scout_fee > 0 && `স্কাউট: ৳${toBengaliNumerals(item.scout_fee)}`,
          item.development_fee && item.development_fee > 0 && `উন্নয়ন: ৳${toBengaliNumerals(item.development_fee)}`,
          item.library_fee && item.library_fee > 0 && `লাইব্রেরি: ৳${toBengaliNumerals(item.library_fee)}`,
          item.tiffin_fee && item.tiffin_fee > 0 && `টিফিন: ৳${toBengaliNumerals(item.tiffin_fee)}`,
          item.others_fee && item.others_fee > 0 && `বিবিধ: ৳${toBengaliNumerals(item.others_fee)}`,
      ].filter(Boolean).join('; ');
      return `রোল ${toBengaliNumerals(item.roll)} (${item.studentName}) - ${descriptions}`;
    };

    return (
        <div className="space-y-6">
            <h2 className="font-headline text-3xl font-bold text-primary">আর্থিক রিপোর্ট</h2>
            <Card className="printable-report-footer">
                <CardHeader>
                    <CardTitle>রিপোর্ট জেনারেটর</CardTitle>
                    <CardDescription>দৈনিক, মাসিক বা বাৎসরিক আয়-ব্যয়ের রিপোর্ট তৈরি ও প্রিন্ট করুন।</CardDescription>
                </CardHeader>
                <CardContent>
                    <Tabs value={reportType} onValueChange={setReportType} className="w-full">
                        <TabsList className="grid w-full grid-cols-3">
                            <TabsTrigger value="daily">দৈনিক রিপোর্ট</TabsTrigger>
                            <TabsTrigger value="monthly">মাসিক রিপোর্ট</TabsTrigger>
                            <TabsTrigger value="yearly">বাৎসরিক রিপোর্ট</TabsTrigger>
                        </TabsList>
                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 items-end">
                            {reportType === 'daily' && (
                                <div className="space-y-2">
                                  <label>তারিখ</label>
                                  <DatePicker value={selectedDate} onChange={setSelectedDate} />
                                </div>
                            )}
                            {reportType === 'monthly' && (
                                <>
                                  <div className="space-y-2">
                                    <label>মাস</label>
                                    <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                                        <SelectTrigger><SelectValue/></SelectTrigger>
                                        <SelectContent>{months.map(m => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}</SelectContent>
                                    </Select>
                                  </div>
                                  <div className="space-y-2">
                                    <label>বছর</label>
                                    <Select value={selectedYear} onValueChange={setSelectedYear}>
                                        <SelectTrigger><SelectValue/></SelectTrigger>
                                        <SelectContent>{years.map(y => <SelectItem key={y} value={y}>{toBengaliNumerals(y)}</SelectItem>)}</SelectContent>
                                    </Select>
                                  </div>
                                </>
                            )}
                            {reportType === 'yearly' && (
                                <div className="space-y-2">
                                  <label>বছর</label>
                                  <Select value={selectedYear} onValueChange={setSelectedYear}>
                                      <SelectTrigger><SelectValue/></SelectTrigger>
                                      <SelectContent>{years.map(y => <SelectItem key={y} value={y}>{toBengaliNumerals(y)}</SelectItem>)}</SelectContent>
                                  </Select>
                                </div>
                            )}
                            <Button onClick={handleGenerateReport} disabled={isLoading || loadingCollections} className="w-full md:col-start-4">
                                {isLoading || loadingCollections ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BarChart className="mr-2 h-4 w-4" />}
                                রিপোর্ট তৈরি করুন
                            </Button>
                        </div>
                    </Tabs>
                </CardContent>
            </Card>

            {(isLoading || schoolConfigLoading) && (
                 <div className="flex justify-center items-center h-40"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
            )}

            {!isLoading && !schoolConfigLoading && reportData.length > 0 && (
                <Card id="printable-report">
                    <CardHeader className="text-center border-b pb-4">
                        <Image src={schoolConfig.logo} alt="School Logo" width={60} height={60} className="mx-auto rounded-full" data-ai-hint="school logo"/>
                        <h2 className="text-2xl font-bold font-headline text-primary mt-2">{schoolConfig.name}</h2>
                        <p className="text-sm text-muted-foreground">{schoolConfig.addr}</p>
                        <h3 className="font-bold text-xl py-1 mt-2 text-primary">{reportTitle}</h3>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                            <Card className="bg-green-50 border-green-200">
                                <CardHeader className="pb-2"><CardTitle className="text-base text-green-700">মোট আয়</CardTitle></CardHeader>
                                <CardContent><p className="text-2xl font-bold text-green-800">৳ {toBengaliNumerals(totals.totalIncome.toFixed(2))}</p></CardContent>
                            </Card>
                             <Card className="bg-red-50 border-red-200">
                                <CardHeader className="pb-2"><CardTitle className="text-base text-red-700">মোট ব্যয়</CardTitle></CardHeader>
                                <CardContent><p className="text-2xl font-bold text-red-800">৳ {toBengaliNumerals(totals.totalExpense.toFixed(2))}</p></CardContent>
                            </Card>
                             <Card className="bg-blue-50 border-blue-200">
                                <CardHeader className="pb-2"><CardTitle className="text-base text-blue-700">নীট লাভ/ক্ষতি</CardTitle></CardHeader>
                                <CardContent><p className="text-2xl font-bold text-blue-800">৳ {toBengaliNumerals(totals.net.toFixed(2))}</p></CardContent>
                            </Card>
                        </div>
                        
                        <h4 className="font-semibold text-lg mb-2">আয়ের বিস্তারিত তালিকা</h4>
                        <div className="border rounded-lg overflow-hidden">
                           <Table>
                               <TableHeader>
                                   <TableRow>
                                       <TableHead>তারিখ</TableHead>
                                       <TableHead>বিবরণ</TableHead>
                                       <TableHead>আদায়কারী</TableHead>
                                       <TableHead className="text-right">পরিমাণ (৳)</TableHead>
                                   </TableRow>
                               </TableHeader>
                               <TableBody>
                                   {reportData.map(item => (
                                       <TableRow key={item.id}>
                                           <TableCell>{format(parseISO(item.date), 'dd/MM/yyyy')}</TableCell>
                                           <TableCell className="text-xs">{getTransactionDescription(item)}</TableCell>
                                           <TableCell>{item.collectorName}</TableCell>
                                           <TableCell className="text-right font-semibold">{toBengaliNumerals(item.total)}</TableCell>
                                       </TableRow>
                                   ))}
                               </TableBody>
                               <TableFooter>
                                   <TableRow className="bg-muted font-bold">
                                       <TableCell colSpan={3} className="text-right">সর্বমোট আয়</TableCell>
                                       <TableCell className="text-right text-base">৳ {toBengaliNumerals(totals.totalIncome.toFixed(2))}</TableCell>
                                   </TableRow>
                               </TableFooter>
                           </Table>
                        </div>
                    </CardContent>
                    <CardFooter className="justify-end printable-report-footer">
                        <Button onClick={() => window.print()}><Printer className="mr-2" /> প্রিন্ট করুন</Button>
                    </CardFooter>
                </Card>
            )}
        </div>
    );
}
