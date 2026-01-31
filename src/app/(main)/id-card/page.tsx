import { Card, CardContent } from "@/components/ui/card";
import { Contact2 } from "lucide-react";

export default function IdCardPage() {
  return (
    <div className="flex h-full items-center justify-center">
      <Card className="w-full max-w-md">
        <CardContent className="p-10 text-center">
          <Contact2 className="mx-auto h-16 w-16 text-muted-foreground/50" />
          <h2 className="mt-4 font-headline text-2xl font-bold text-primary">
            স্মার্ট আইডি কার্ড জেনারেটর
          </h2>
          <p className="mt-2 text-muted-foreground">
            এই ফিচারটি শীঘ্রই আসছে। এখানে শিক্ষার্থী ও স্টাফদের জন্য স্মার্ট আইডি কার্ড ডিজাইন ও প্রিন্ট করা যাবে।
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
