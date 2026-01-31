import type { Metadata } from 'next';
import { Toaster } from "@/components/ui/toaster";
import './globals.css';
import { Noto_Sans_Bengali, Space_Grotesk } from 'next/font/google'
import { SchoolConfigProvider } from '@/context/school-config-context';

const noto = Noto_Sans_Bengali({
  subsets: ['bengali'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-bengali',
});

const grotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-grotesk',
});


export const metadata: Metadata = {
  title: 'বীরগঞ্জ পৌর উচ্চ বিদ্যালয় ম্যানেজমেন্ট',
  description: 'বীরগঞ্জ পৌর উচ্চ বিদ্যালয় ম্যানেজমেন্ট সিস্টেম',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn" suppressHydrationWarning>
      <body className={`${noto.variable} ${grotesk.variable} font-body antialiased`}>
        <SchoolConfigProvider>
          {children}
        </SchoolConfigProvider>
        <Toaster />
      </body>
    </html>
  );
}
