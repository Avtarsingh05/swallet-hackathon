'use client';
import { useAdmin } from '@/hooks/use-admin';
import { useUser } from '@/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
    const { user, isUserLoading } = useUser();
    const { isAdmin, isAdminLoading } = useAdmin();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        // Don't run auth checks on the login page itself
        if (pathname === '/yo-admin-avtar/login') return;

        // If auth state is resolved and there's no user, go to admin login.
        if (!isUserLoading && !user) {
            router.replace('/yo-admin-avtar/login');
            return;
        }
        
        // If auth and admin states are resolved, and the user is NOT an admin, redirect to the main user dashboard.
        if (!isUserLoading && !isAdminLoading && user && !isAdmin) {
            router.replace('/dashboard');
        }
    }, [user, isUserLoading, isAdmin, isAdminLoading, router, pathname]);

    // For the login page, we don't want to show a loader if user is already logged in,
    // the login page itself handles that redirection. We just render the page.
    if (pathname === '/yo-admin-avtar/login') {
        return <>{children}</>;
    }

    // For all other admin pages, while we are checking auth state or admin status, show a loader.
    if (isUserLoading || isAdminLoading) {
        return (
            <div className="flex h-screen w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }
    
    // If we've finished loading and we have an admin user, show the admin pages.
    if (user && isAdmin) {
      return <>{children}</>;
    }

    // Otherwise, show a loader while the redirect effect is processed.
    return (
       <div className="flex h-screen w-full items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
       </div>
    );
}
