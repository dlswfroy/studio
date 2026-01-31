import { Card, CardContent } from "@/components/ui/card";
import { Briefcase } from "lucide-react";

export default function StaffPage() {
  return (
     <div className="space-y-6">
       <h2 className="font-headline text-3xl font-bold text-primary">শিক্ষক, কর্মকর্তা ও কর্মচারী</h2>
        <Card>
            <CardContent className="p-10 text-center">
            <Briefcase className="mx-auto h-16 w-16 text-muted-foreground/50" />
            <h2 className="mt-4 font-headline text-2xl font-bold text-primary">
                জনবল ব্যবস্থাপনা
            </h2>
            <p className="mt-2 text-muted-foreground">
                এই ফিচারটি ডেটাবেস সংযোগের জন্য প্রস্তুত। এখানে শিক্ষক ও কর্মচারীদের তথ্য যোগ এবং পরিচালনা করা যাবে।
            </p>
            </CardContent>
        </Card>
     </div>
  );
}
