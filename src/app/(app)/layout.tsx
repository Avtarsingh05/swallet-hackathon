'use client';

import { useUser, useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { Button } from '@/components/ui/button';
import { ArrowLeft, HelpCircle, ShieldCheck } from 'lucide-react';
import { AppShellSkeleton } from '@/components/layout/loading-skeletons';
import { useRouter, usePathname } from 'next/navigation';
import { UserNav } from '@/components/layout/user-nav';
import { Logo } from '@/components/layout/logo';
import { useEffect, useState } from 'react';
import { doc } from 'firebase/firestore';
import type { AppUser } from '@/lib/types';
import { UserNotifications } from '@/components/layout/user-notifications';
import { SplashScreen } from '@/components/layout/splash-screen';
import { IdentitySetup } from '@/components/layout/identity-setup';
import { DesktopTopNav } from '@/components/layout/desktop-top-nav';
import { MobileBottomNav } from '@/components/layout/mobile-bottom-nav';
import { PageTransition } from '@/components/layout/page-transition';
import Link from 'next/link';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isUserLoading } = useUser();
  const { firestore } = useFirebase();

  const [showSplash, setShowSplash] = useState(false);
  const [isSplashChecked, setIsSplashChecked] = useState(false);

  const userDocRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [firestore, user]
  );
  const { data: appUser, isLoading: isAppUserLoading } = useDoc<AppUser>(userDocRef);

  useEffect(() => {
    if (isUserLoading) return;

    if (!user) {
      router.replace('/');
      return;
    }

    if (user && !isSplashChecked) {
      const hasSeenSplash = sessionStorage.getItem('skillera_splash_shown');
      if (!hasSeenSplash) {
        setShowSplash(true);
        sessionStorage.setItem('skillera_splash_shown', 'true');
      }
      setIsSplashChecked(true);
    }
  }, [user, isUserLoading, router, isSplashChecked]);

  const handleSplashComplete = () => {
    setShowSplash(false);
  };

  if (isUserLoading) {
    return <AppShellSkeleton />;
  }

  if (!user) return null;

  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  if (isAppUserLoading) {
    return <AppShellSkeleton />;
  }

  const isNewUser = appUser && (appUser.name === 'New User' || !appUser.name);
  if (isNewUser) {
    return <IdentitySetup uid={user.uid} />;
  }

  const showBackButton = pathname !== '/dashboard';

  return (
    <div className="flex min-h-svh w-full flex-col relative">
      {/* Desktop Header */}
      <DesktopTopNav />

      {/* Mobile Header */}
      <header className="md:hidden sticky top-0 z-50 border-b border-border bg-[#0A1220]/95 backdrop-blur-xl">
        <div className="flex h-14 items-center justify-between gap-2 px-3">
          <div className="flex items-center gap-2 min-w-0">
            {showBackButton ? (
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9 rounded-xl border-border bg-card shrink-0"
                onClick={() => router.back()}
                aria-label="Go back"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            ) : (
              <Logo compact />
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <UserNotifications />
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 rounded-xl"
              asChild
              title="Rules"
            >
              <Link href="/rules" aria-label="Rules">
                <ShieldCheck className="h-4 w-4 text-foreground" />
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 rounded-xl"
              asChild
              title="Support"
            >
              <Link href="/support" aria-label="Support">
                <HelpCircle className="h-4 w-4 text-foreground" />
              </Link>
            </Button>
            <UserNav />
          </div>
        </div>
      </header>

      {/* Main Content — comfortable clearance above h-16 bottom nav */}
      <main className="flex-1 flex flex-col w-full px-3 pt-3.5 pb-20 md:px-6 lg:px-10 md:py-8 md:pb-12 max-w-7xl mx-auto">
        <PageTransition>{children}</PageTransition>
      </main>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav />
    </div>
  );
}
