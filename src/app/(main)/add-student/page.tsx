import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UserPlus } from "lucide-react";

export default function AddStudentPage() {
  return (
    <div className="space-y-6">
       <h2 className="font-headline text-3xl font-bold text-primary">নতুন শিক্ষার্থী যোগ</h2>
       <Card>
        <CardContent className="p-10 text-center">
            <UserPlus className="mx-auto h-16 w-16 text-muted-foreground/50" />
            <h3 className="mt-4 font-headline text-2xl font-bold text-primary">
                নতুন শিক্ষার্থী নিবন্ধন
            </h3>
            <p className="mt-2 text-muted-foreground">
                এই ফিচারটি ডেটাবেস সংযোগের জন্য প্রস্তুত। এখানে নতুন শিক্ষার্থীদের নিবন্ধনের জন্য একটি ফর্ম থাকবে।
            </p>
        </CardContent>
      </Card>
    </div>
  );
}
