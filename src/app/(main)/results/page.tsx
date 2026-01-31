import { Card, CardContent } from "@/components/ui/card";
import { BarChart3 } from "lucide-react";

export default function ResultsPage() {
  return (
    <div className="space-y-6">
        <h2 className="font-headline text-3xl font-bold text-primary">ফলাফল</h2>
        <Card>
            <CardContent className="p-10 text-center">
            <BarChart3 className="mx-auto h-16 w-16 text-muted-foreground/50" />
            <h2 className="mt-4 font-headline text-2xl font-bold text-primary">
                ফলাফল ও মার্কশিট প্যানেল
            </h2>
            <p className="mt-2 text-muted-foreground">
                এই ফিচারটি ডেটাবেস সংযোগের জন্য প্রস্তুত। এখানে পরীক্ষার ফলাফল ইনপুট, প্রসেস এবং মার্কশিট তৈরি করা যাবে।
            </p>
            </CardContent>
        </Card>
    </div>
  );
}
