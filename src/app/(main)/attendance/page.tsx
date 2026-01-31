import { Card, CardContent } from "@/components/ui/card";
import { CheckSquare } from "lucide-react";

export default function AttendancePage() {
  return (
     <div className="space-y-6">
       <h2 className="font-headline text-3xl font-bold text-primary">ডিজিটাল হাজিরা</h2>
        <Card>
            <CardContent className="p-10 text-center">
            <CheckSquare className="mx-auto h-16 w-16 text-muted-foreground/50" />
            <h2 className="mt-4 font-headline text-2xl font-bold text-primary">
                ডিজিটাল হাজিরা
            </h2>
            <p className="mt-2 text-muted-foreground">
                এই ফিচারটি ডেটাবেস সংযোগের জন্য প্রস্তুত। এখানে শিক্ষার্থীদের উপস্থিতি গ্রহণ করা যাবে।
            </p>
            </CardContent>
        </Card>
     </div>
  );
}
