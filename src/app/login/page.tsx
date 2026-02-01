'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useSchoolConfig } from "@/context/school-config-context";
import Image from "next/image";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogIn } from "lucide-react";

export default function LoginPage() {
  const { config } = useSchoolConfig();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-primary text-primary-foreground p-4 shadow-md">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Image
                src={config.logo}
                alt="School Logo"
                width={56}
                height={56}
                className="h-14 w-14 rounded-lg border-2 border-white bg-white object-contain"
                data-ai-hint="school logo"
              />
            <div>
                <div className="flex items-center gap-4">
                  <h1 className="font-headline text-xl font-bold uppercase tracking-wide md:text-3xl">
                    {config.name}
                  </h1>
                </div>
                <div className="flex flex-wrap gap-x-3 text-[10px] font-medium opacity-90 md:text-xs">
                  <span>স্থাপিত: {config.established}</span>
                  <span>EIIN: {config.eiin}</span>
                  <span>কোড: {config.code}</span>
                  <span>ঠিকানা: {config.addr}</span>
                  <span>মোবাইল: {config.mobile}</span>
                </div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center bg-gray-100 dark:bg-gray-900 p-4">
        <Card className="w-full max-w-sm">
            <CardHeader>
                <CardTitle className="text-2xl font-headline text-center">সিস্টেম লগইন</CardTitle>
                <CardDescription className="text-center">আপনার ইউজার আইডি ও পাসওয়ার্ড দিয়ে লগইন করুন।</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="userId">ইউজার আইডি</Label>
                    <Input id="userId" placeholder="আপনার ইউজার আইডি লিখুন" required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="password">পাসওয়ার্ড</Label>
                    <Input id="password" type="password" placeholder="আপনার পাসওয়ার্ড লিখুন" required />
                </div>
                <Link href="/dashboard" passHref>
                    <Button className="w-full">
                        <LogIn className="mr-2 h-4 w-4" /> প্রবেশ করুন
                    </Button>
                </Link>
                <div className="text-center">
                    <Button variant="link" className="text-xs px-0">পাসওয়ার্ড ভুলে গেছেন?</Button>
                </div>
            </CardContent>
        </Card>
      </main>
    </div>
  );
}
