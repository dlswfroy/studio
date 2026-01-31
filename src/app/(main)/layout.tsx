import { MainMenu } from '@/components/main-menu';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <main className="flex-1 p-4 md:p-6">{children}</main>
      <MainMenu />
    </div>
  );
}
