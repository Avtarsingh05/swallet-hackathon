'use client';
import { useUser, useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { Button } from '@/components/ui/button';
import { ArrowLeft, HelpCircle, ShieldCheck, Loader2 } from 'lucide-react';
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
import { PageTransition } from '@/components/layout/page-transition';
import Link from 'next/link';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isUserLoading } = useUser();
  const { firestore } = useFirebase();
  
  const [showSplash, setShowSplash] = useState(false);
  const [isSplashChecked, setIsSplashChecked] = useState(false);

  // Core user data fetch
  const userDocRef = useMemoFirebase(() => user ? doc(firestore, 'users', user.uid) : null, [firestore, user]);
  const { data: appUser, isLoading: isAppUserLoading } = useDoc<AppUser>(userDocRef);

  useEffect(() => {
    if (isUserLoading) return;
    
    // Auth Guard: Redirect if not logged in
    if (!user) {
      router.replace('/');
      return;
    }

    // Splash Guard: Only once per session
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

  // Initial authentication loading state
  if (isUserLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Auth Guard fallback
  if (!user) return null;

  // Handle Splash Screen overlay
  if (showSplash) {
      return <SplashScreen onComplete={handleSplashComplete} />;
  }

  // Wait for profile data before checking identity status
  if (isAppUserLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Identity Guard: Force name entry for new users
  const isNewUser = appUser && (appUser.name === 'New User' || !appUser.name);
  if (isNewUser) {
      return <IdentitySetup uid={user.uid} />;
  }

  const showBackButton = pathname !== '/dashboard';


  return (
    <div className="flex min-h-screen w-full flex-col relative">

        {/* ══════════════════════════════════════════════════════
            DESKTOP HEADER — hidden on mobile (md:flex inside)
            Mobile layout is completely untouched below
        ══════════════════════════════════════════════════════ */}
        <DesktopTopNav />

        {/* ══════════════════════════════════════════════════════
            MOBILE HEADER — hidden on desktop (md:hidden)
        ══════════════════════════════════════════════════════ */}
        <header className="md:hidden sticky top-0 flex h-14 items-center justify-between gap-4 border-b border-white/5 bg-background/85 backdrop-blur-md px-3 z-50">
            <div className="flex items-center gap-3">
            {showBackButton ? (
                <Button variant="outline" size="icon" className="h-8 w-8 rounded-full" onClick={() => router.back()}>
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className="sr-only">Back</span>
                </Button>
            ) : (
                <Logo className="scale-75 origin-left" />
            )}
            </div>
            <div className="flex items-center gap-1">
                <UserNotifications />
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" asChild title="Rules">
                <Link href="/rules">
                    <ShieldCheck className="h-4 w-4" />
                    <span className="sr-only">Rules</span>
                </Link>
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" asChild title="Support">
                <Link href="/support">
                    <HelpCircle className="h-4 w-4" />
                    <span className="sr-only">Support</span>
                </Link>
                </Button>
                <UserNav />
            </div>
        </header>

        {/* ══════════════════════════════════════════════════════
            MAIN CONTENT
            On desktop: wider max-width, more padding
            On mobile: compact as before
        ══════════════════════════════════════════════════════ */}
        <main className="flex-1 flex flex-col p-1.5 overflow-y-auto md:p-8 md:max-w-7xl md:w-full md:mx-auto">
            <PageTransition>
              {children}
            </PageTransition>
        </main>


    </div>
  );
}
