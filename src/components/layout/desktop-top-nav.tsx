'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { AppUser } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { UserNotifications } from '@/components/layout/user-notifications';
import { Logo } from '@/components/layout/logo';
import {
  LayoutDashboard,
  Swords,
  Trophy,
  ShoppingBag,
  Wallet,
  BarChart3,
  HelpCircle,
  ShieldCheck,
  LogOut,
  User,
  ChevronDown,
  Medal,
  ListChecks,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

const DEFAULT_AVATAR = PlaceHolderImages.find((p) => p.id === 'default-avatar')?.imageUrl || '';

const NAV_LINKS = [
  { label: 'Home', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Arena', href: '/live-contests', icon: Swords },
  { label: 'Battles', href: '/my-registrations', icon: ListChecks },
  { label: 'Rewards', href: '/my-winnings', icon: Trophy },
  { label: 'Shop', href: '/shop', icon: ShoppingBag },
  { label: 'Rankings', href: '/leaderboard', icon: BarChart3 },
];

export function DesktopTopNav() {
  const { user, auth, firestore } = useFirebase();
  const pathname = usePathname();
  const router = useRouter();

  const userDocRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [firestore, user]
  );
  const { data: appUser } = useDoc<AppUser>(userDocRef);

  const getInitials = (name: string) => {
    if (!name) return 'U';
    const parts = name.trim().split(/\s+/);
    return parts.length > 1
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`
      : name.substring(0, 2);
  };

  const logout = async () => {
    await auth.signOut();
    router.replace('/');
  };

  if (!appUser) return null;

  return (
    <header className="hidden md:flex sticky top-0 z-50 w-full h-16 items-center justify-between gap-2 lg:gap-4 border-b border-border bg-[#0A1220]/95 backdrop-blur-xl px-4 lg:px-8 xl:px-10">
      {/* Brand */}
      <Logo className="hidden lg:inline-flex" />
      <Logo compact className="lg:hidden" />

      {/* Primary Navigation */}
      <nav className="flex items-center gap-0.5 lg:gap-1" aria-label="App navigation">
        {NAV_LINKS.map(({ label, href, icon: Icon }) => {
          const isActive = pathname === href || pathname.startsWith(href + '/');
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'relative flex items-center gap-1.5 px-2.5 lg:px-3 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all duration-200 whitespace-nowrap',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-white/[0.04]'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
              {isActive && (
                <span className="absolute -bottom-[13px] left-2.5 right-2.5 h-0.5 rounded-full bg-primary" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Right Utilities */}
      <div className="flex items-center gap-2 shrink-0">
        <Link
          href="/wallet"
          className="flex items-center gap-1.5 px-3 h-9 rounded-xl border border-primary/25 bg-primary/10 hover:bg-primary/15 hover:border-primary/40 transition-colors"
          title="Wallet Balance"
        >
          <Wallet className="h-3.5 w-3.5 text-primary" />
          <span className="text-xs font-bold text-foreground tabular-nums">
            ₹{(appUser.walletBalance || 0).toLocaleString()}
          </span>
        </Link>

        <UserNotifications />

        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl" asChild>
          <Link href="/rules" title="Rules" aria-label="Rules">
            <ShieldCheck className="h-4 w-4" />
          </Link>
        </Button>

        <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl" asChild>
          <Link href="/support" title="Support" aria-label="Support">
            <HelpCircle className="h-4 w-4" />
          </Link>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-2 pl-1 pr-2.5 h-10 rounded-xl border border-border bg-card hover:border-primary/40 transition-colors"
              aria-label="User menu"
            >
              <Avatar className="h-7 w-7 rounded-lg shrink-0">
                <AvatarImage
                  src={appUser.photoURL || DEFAULT_AVATAR}
                  alt={appUser.name}
                  className="object-cover"
                />
                <AvatarFallback className="rounded-lg text-[10px] font-bold bg-primary/15 text-primary uppercase">
                  {getInitials(appUser.name)}
                </AvatarFallback>
              </Avatar>
              <div className="hidden lg:flex flex-col items-start min-w-0 leading-tight">
                <span className="text-xs font-semibold text-foreground truncate max-w-[96px]">
                  {appUser.name}
                </span>
                {appUser.displayId && (
                  <span className="text-[10px] font-medium text-muted-foreground">
                    #{appUser.displayId}
                  </span>
                )}
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            sideOffset={10}
            className="w-60 bg-[#121F30] border-border rounded-2xl p-2 shadow-2xl"
          >
            <div className="px-3 py-2.5 mb-1">
              <div className="flex items-center gap-2.5">
                <Avatar className="h-9 w-9 rounded-xl">
                  <AvatarImage src={appUser.photoURL || DEFAULT_AVATAR} className="object-cover" />
                  <AvatarFallback className="rounded-xl text-xs font-bold bg-primary/15 text-primary uppercase">
                    {getInitials(appUser.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate leading-tight">
                    {appUser.name}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">{appUser.email}</p>
                </div>
              </div>
            </div>

            <DropdownMenuSeparator className="bg-border mx-1 mb-1" />

            <DropdownMenuItem asChild className="rounded-xl px-3 h-10 cursor-pointer focus:bg-primary/10 focus:text-primary">
              <Link href="/profile" className="flex items-center gap-2.5">
                <User className="h-4 w-4" />
                <span className="text-sm font-medium">My Profile</span>
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem asChild className="rounded-xl px-3 h-10 cursor-pointer focus:bg-primary/10 focus:text-primary">
              <Link href="/my-winnings" className="flex items-center gap-2.5">
                <Medal className="h-4 w-4" />
                <span className="text-sm font-medium">My Rewards</span>
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem asChild className="rounded-xl px-3 h-10 cursor-pointer focus:bg-primary/10 focus:text-primary">
              <Link href="/my-registrations" className="flex items-center gap-2.5">
                <ListChecks className="h-4 w-4" />
                <span className="text-sm font-medium">My Battles</span>
              </Link>
            </DropdownMenuItem>

            <DropdownMenuSeparator className="bg-border mx-1 my-1" />

            <DropdownMenuItem
              onClick={logout}
              className="rounded-xl px-3 h-10 cursor-pointer text-[#FCA5A5] focus:bg-destructive/15 focus:text-[#FCA5A5]"
            >
              <LogOut className="h-4 w-4 mr-2.5" />
              <span className="text-sm font-medium">Sign Out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
