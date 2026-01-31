import { Card, CardContent } from "@/components/ui/card";
import { Settings } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="flex h-full items-center justify-center">
      <Card className="w-full max-w-md">
        <CardContent className="p-10 text-center">
          <Settings className="mx-auto h-16 w-16 text-muted-foreground/50" />
          <h2 className="mt-4 font-headline text-2xl font-bold text-primary">
            সফটওয়্যার সেটিং
          </h2>
          <p className="mt-2 text-muted-foreground">
            এই ফিচারটি শীঘ্রই আসছে। এখানে সফটওয়্যারের বিভিন্ন বিষয় কনফিগার করা যাবে।
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
