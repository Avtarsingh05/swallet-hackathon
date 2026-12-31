'use client';

import { AdminAuthProvider } from '@/components/admin/admin-auth';
import { Sidebar, MobileAdminNav } from '@/app/yo-admin-avtar/sidebar';
import { usePathname } from 'next/navigation';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/yo-admin-avtar/login';

  return (
    <AdminAuthProvider>
      <FirebaseErrorListener />
      {isLoginPage ? (
        <main className="min-h-svh bg-background">{children}</main>
      ) : (
        <div className="flex min-h-svh w-full flex-col md:flex-row bg-[#050914] selection:bg-primary/30 selection:text-white">
          <MobileAdminNav />
          <Sidebar />
          <div className="flex flex-1 flex-col relative min-w-0">
            <div
              aria-hidden="true"
              className="fixed inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(34,197,94,0.05),transparent_55%)] pointer-events-none"
            />
            <main className="flex-1 p-4 sm:p-6 lg:p-8 relative z-10 overflow-x-clip">
              <div className="max-w-7xl mx-auto w-full">{children}</div>
            </main>
          </div>
        </div>
      )}
    </AdminAuthProvider>
  );
}
