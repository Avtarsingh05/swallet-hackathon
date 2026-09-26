'use client';
import { AdminAuthProvider } from '@/components/admin/admin-auth';
import { Sidebar } from '@/app/yo-admin-avtar/sidebar';
import { usePathname } from 'next/navigation';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/yo-admin-avtar/login';

  return (
    <AdminAuthProvider>
      <FirebaseErrorListener />
      {isLoginPage ? (
        <main className="min-h-screen bg-background">{children}</main>
      ) : (
        <div className="flex min-h-screen w-full bg-[#020817] selection:bg-primary/30 selection:text-white">
          <Sidebar />
          <div className="flex flex-1 flex-col relative">
            <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(34,197,94,0.05),transparent_50%)] pointer-events-none" />
            <div className="fixed inset-0 bg-grid-white/[0.01] pointer-events-none" />
            
            <main className="flex-1 p-4 sm:p-8 relative z-10 overflow-x-hidden">
                <div className="max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
          </div>
        </div>
      )}
    </AdminAuthProvider>
  );
}
