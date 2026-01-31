import { Card, CardContent } from "@/components/ui/card";
import { Calculator } from "lucide-react";

export default function AccountsPage() {
  return (
     <div className="space-y-6">
       <h2 className="font-headline text-3xl font-bold text-primary">হিসাব</h2>
        <Card>
            <CardContent className="p-10 text-center">
            <Calculator className="mx-auto h-16 w-16 text-muted-foreground/50" />
            <h2 className="mt-4 font-headline text-2xl font-bold text-primary">
                ফিস ও অ্যাকাউন্টস ম্যানেজমেন্ট
            </h2>
            <p className="mt-2 text-muted-foreground">
                এই ফিচারটি ডেটাবেস সংযোগের জন্য প্রস্তুত। এখানে শিক্ষার্থীদের ফি আদায় এবং স্কুলের হিসাব পরিচালনা করা যাবে।
            </p>
            </CardContent>
        </Card>
     </div>
  );
}
