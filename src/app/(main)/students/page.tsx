import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from "lucide-react";

export default function StudentsPage() {
  return (
    <div className="space-y-6">
       <h2 className="font-headline text-3xl font-bold text-primary">শিক্ষার্থীর তথ্য</h2>
       <Card>
        <CardContent className="p-10 text-center">
            <Users className="mx-auto h-16 w-16 text-muted-foreground/50" />
            <h3 className="mt-4 font-headline text-2xl font-bold text-primary">
                শিক্ষার্থী তথ্য ম্যানেজমেন্ট
            </h3>
            <p className="mt-2 text-muted-foreground">
                এই ফিচারটি ডেটাবেস সংযোগের জন্য প্রস্তুত। এখানে শিক্ষার্থীদের তথ্য দেখা, খোঁজা এবং সম্পাদনা করা যাবে।
            </p>
        </CardContent>
      </Card>
    </div>
  );
}
