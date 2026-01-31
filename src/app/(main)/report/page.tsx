import { Card, CardContent } from "@/components/ui/card";
import { FileText } from "lucide-react";

export default function ReportPage() {
  return (
    <div className="flex h-full items-center justify-center">
      <Card className="w-full max-w-md">
        <CardContent className="p-10 text-center">
          <FileText className="mx-auto h-16 w-16 text-muted-foreground/50" />
          <h2 className="mt-4 font-headline text-2xl font-bold text-primary">
            সাপ্তাহিক/মাসিক রিপোর্ট
          </h2>
          <p className="mt-2 text-muted-foreground">
            এই ফিচারটি শীঘ্রই আসছে। এখানে হাজিরা, আর্থিক এবং অন্যান্য বিষয়ে বিস্তারিত রিপোর্ট তৈরি ও প্রিন্ট করা যাবে।
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
