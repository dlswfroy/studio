import { Card, CardContent } from "@/components/ui/card";
import { Send } from "lucide-react";

export default function SmsPage() {
  return (
    <div className="flex h-full items-center justify-center">
      <Card className="w-full max-w-md">
        <CardContent className="p-10 text-center">
          <Send className="mx-auto h-16 w-16 text-muted-foreground/50" />
          <h2 className="mt-4 font-headline text-2xl font-bold text-primary">
            SMS গেটওয়ে প্যানেল
          </h2>
          <p className="mt-2 text-muted-foreground">
            এই ফিচারটি শীঘ্রই আসছে। এখান থেকে শিক্ষার্থী, অভিভাবক ও স্টাফদের কাছে জরুরি নোটিশ এবং বার্তা পাঠানো যাবে।
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
