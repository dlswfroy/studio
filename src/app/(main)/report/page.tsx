'use client';
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ReportPage() {
    const { toast } = useToast();

    const showPlaceholderToast = (featureName: string) => {
      toast({
          title: 'শীঘ্রই আসছে!',
          description: `${featureName} ফিচারটি এখনো নির্মাণাধীন।`,
      });
    };

  return (
    <div className="space-y-6">
        <h2 className="font-headline text-3xl font-bold text-primary">রিপোর্ট</h2>
        <Card>
            <CardContent className="p-10 text-center">
            <FileText className="mx-auto h-16 w-16 text-muted-foreground/50" />
            <h2 className="mt-4 font-headline text-2xl font-bold text-primary">
                রিপোর্ট জেনারেটর
            </h2>
            <p className="mt-2 text-muted-foreground">
                এই ফিচারটি ডেটাবেস সংযোগের জন্য প্রস্তুত। এখানে বিস্তারিত রিপোর্ট তৈরি ও প্রিন্ট করা যাবে।
            </p>
            <Button className="mt-4" onClick={() => showPlaceholderToast('রিপোর্ট জেনারেটর')}>
                রিপোর্ট তৈরি করুন
            </Button>
            </CardContent>
        </Card>
    </div>
  );
}
