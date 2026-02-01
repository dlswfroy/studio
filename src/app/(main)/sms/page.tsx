'use client';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Send } from "lucide-react";

export default function SmsPage() {
  const { toast } = useToast();

  const showPlaceholderToast = (featureName: string) => {
    toast({
        title: 'শীঘ্রই আসছে!',
        description: `${featureName} ফিচারটি এখনো নির্মাণাধীন।`,
    });
  };

  return (
    <div className="space-y-6">
       <h2 className="font-headline text-3xl font-bold text-primary">মেসেজ</h2>
        <Card>
            <CardContent className="p-10 text-center">
            <Send className="mx-auto h-16 w-16 text-muted-foreground/50" />
            <h2 className="mt-4 font-headline text-2xl font-bold text-primary">
                SMS গেটওয়ে প্যানেল
            </h2>
            <p className="mt-2 text-muted-foreground">
                এই ফিচারটি ডেটাবেস সংযোগের জন্য প্রস্তুত। এখান থেকে শিক্ষার্থীদের কাছে জরুরি বার্তা পাঠানো যাবে।
            </p>
            <Button className="mt-4" onClick={() => showPlaceholderToast('SMS প্যানেল')}>
                প্যানেল খুলুন
            </Button>
            </CardContent>
        </Card>
    </div>
  );
}
