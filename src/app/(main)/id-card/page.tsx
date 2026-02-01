'use client';
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Contact } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function IdCardPage() {
  const { toast } = useToast();

  const showPlaceholderToast = (featureName: string) => {
    toast({
        title: 'শীঘ্রই আসছে!',
        description: `${featureName} ফিচারটি এখনো নির্মাণাধীন।`,
    });
  };

  return (
    <div className="space-y-6">
        <h2 className="font-headline text-3xl font-bold text-primary">আইডি কার্ড তৈরি</h2>
        <Card>
            <CardContent className="p-10 text-center">
            <Contact className="mx-auto h-16 w-16 text-muted-foreground/50" />
            <h2 className="mt-4 font-headline text-2xl font-bold text-primary">
                স্মার্ট আইডি কার্ড জেনারেটর
            </h2>
            <p className="mt-2 text-muted-foreground">
                এই ফিচারটি ডেটাবেস সংযোগের জন্য প্রস্তুত। এখানে স্মার্ট আইডি কার্ড ডিজাইন ও প্রিন্ট করা যাবে।
            </p>
            <Button className="mt-4" onClick={() => showPlaceholderToast('আইডি কার্ড জেনারেটর')}>
                জেনারেটর শুরু করুন
            </Button>
            </CardContent>
        </Card>
    </div>
  );
}
