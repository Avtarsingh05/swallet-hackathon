'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUser, useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { AppUser } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { UserNotifications } from '@/components/layout/user-notifications';
import { Logo } from '@/components/layout/logo';
import {
    LayoutDashboard, Swords, Trophy, ShoppingBag, Wallet,
    BarChart3, HelpCircle, ShieldCheck, LogOut, User,
    ChevronDown, Zap, Medal, Star,
} from 'lucide-react';
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuItem,
    DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

const DEFAULT_AVATAR = PlaceHolderImages.find(p => p.id === 'default-avatar')?.imageUrl || '';

const NAV_LINKS = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Live Contests', href: '/live-contests', icon: Swords },
    { label: 'My Wins', href: '/my-winnings', icon: Trophy },
    { label: 'Shop', href: '/shop', icon: ShoppingBag },
    { label: 'Leaderboard', href: '/leaderboard', icon: BarChart3 },
];

export function DesktopTopNav() {
    const { user, auth } = useFirebase();
    const { firestore } = useFirebase();
    const pathname = usePathname();
    const router = useRouter();

    const userDocRef = useMemoFirebase(
        () => (user ? doc(firestore, 'users', user.uid) : null),
        [firestore, user]
    );
    const { data: appUser } = useDoc<AppUser>(userDocRef);

    const getInitials = (name: string) => {
        if (!name) return 'U';
        const parts = name.split(' ');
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
        /* Only visible on md+ — mobile sees nothing from this component */
        <header className="hidden md:flex sticky top-0 z-50 w-full h-16 items-center justify-between gap-6 border-b border-white/5 bg-background/70 backdrop-blur-2xl px-6 lg:px-10">

            {/* ── Logo ─────────────────────────────────────────── */}
            <Link href="/dashboard" className="flex-shrink-0">
                <Logo className="scale-90 origin-left" />
            </Link>

            {/* ── Nav Links ─────────────────────────────────────── */}
            <nav className="flex items-center gap-1">
                {NAV_LINKS.map(({ label, href, icon: Icon }) => {
                    const isActive = pathname === href || pathname.startsWith(href + '/');
                    return (
                        <Link
                            key={href}
                            href={href}
                            className={cn(
                                'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 group',
                                isActive
                                    ? 'bg-primary/10 text-primary'
                                    : 'text-muted-foreground/60 hover:text-white hover:bg-white/5'
                            )}
                        >
                            <Icon className={cn(
                                'h-3.5 w-3.5 transition-transform duration-200 group-hover:scale-110',
                                isActive ? 'text-primary' : ''
                            )} />
                            {label}
                            {isActive && (
                                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* ── Right section ─────────────────────────────────── */}
            <div className="flex items-center gap-2 flex-shrink-0">

                {/* Wallet Balance Chip */}
                <Link
                    href="/wallet"
                    className={cn(
                        'flex items-center gap-1.5 px-3 h-8 rounded-xl border transition-all duration-200 group',
                        'bg-primary/5 border-primary/20 hover:bg-primary/10 hover:border-primary/40'
                    )}
                >
                    <Wallet className="h-3.5 w-3.5 text-primary" />
                    <span className="text-xs font-black text-primary">
                        ₹{(appUser.walletBalance || 0).toLocaleString()}
                    </span>
                    <Zap className="h-2.5 w-2.5 text-primary/60 group-hover:text-primary transition-colors" />
                </Link>

                {/* Notifications */}
                <UserNotifications />

                {/* Rules */}
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-xl" asChild>
                    <Link href="/rules" title="Rules">
                        <ShieldCheck className="h-4 w-4" />
                    </Link>
                </Button>

                {/* Support */}
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-xl" asChild>
                    <Link href="/support" title="Support">
                        <HelpCircle className="h-4 w-4" />
                    </Link>
                </Button>

                {/* User Dropdown */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl border border-white/5 bg-white/[0.03] hover:bg-white/5 hover:border-white/10 transition-all duration-200 group">
                            <Avatar className="h-7 w-7 rounded-lg flex-shrink-0">
                                <AvatarImage src={appUser.photoURL || DEFAULT_AVATAR} alt={appUser.name} className="object-cover" />
                                <AvatarFallback className="rounded-lg text-[10px] font-black bg-primary/10 text-primary uppercase">
                                    {getInitials(appUser.name)}
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col items-start min-w-0">
                                <span className="text-[11px] font-black text-white leading-tight truncate max-w-[80px]">
                                    {appUser.name}
                                </span>
                                {appUser.displayId && (
                                    <span className="text-[8px] font-bold text-primary/60 leading-none tracking-wider">
                                        #{appUser.displayId}
                                    </span>
                                )}
                            </div>
                            <ChevronDown className="h-3 w-3 text-muted-foreground/40 group-hover:text-muted-foreground transition-colors ml-0.5 flex-shrink-0" />
                        </button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                        align="end"
                        sideOffset={10}
                        className="w-56 bg-background/90 backdrop-blur-2xl border-white/10 rounded-2xl p-2 shadow-2xl"
                    >
                        {/* User header */}
                        <div className="px-3 py-2.5 mb-1">
                            <div className="flex items-center gap-2">
                                <Avatar className="h-9 w-9 rounded-xl">
                                    <AvatarImage src={appUser.photoURL || DEFAULT_AVATAR} className="object-cover" />
                                    <AvatarFallback className="rounded-xl text-xs font-black bg-primary/10 text-primary uppercase">
                                        {getInitials(appUser.name)}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="min-w-0">
                                    <p className="text-sm font-black text-white truncate leading-tight">{appUser.name}</p>
                                    <p className="text-[9px] text-muted-foreground/50 font-bold tracking-wider truncate">{appUser.email}</p>
                                </div>
                            </div>
                        </div>

                        <DropdownMenuSeparator className="bg-white/5 mx-1 mb-1" />

                        <DropdownMenuItem asChild className="rounded-xl px-3 h-10 cursor-pointer hover:bg-primary/10 hover:text-primary focus:bg-primary/10 focus:text-primary">
                            <Link href="/profile" className="flex items-center gap-2.5">
                                <User className="h-3.5 w-3.5 opacity-60" />
                                <span className="text-xs font-black uppercase tracking-wider">My Profile</span>
                            </Link>
                        </DropdownMenuItem>

                        <DropdownMenuItem asChild className="rounded-xl px-3 h-10 cursor-pointer hover:bg-yellow-500/10 hover:text-yellow-400 focus:bg-yellow-500/10 focus:text-yellow-400">
                            <Link href="/my-winnings" className="flex items-center gap-2.5">
                                <Medal className="h-3.5 w-3.5 opacity-60" />
                                <span className="text-xs font-black uppercase tracking-wider">My Winnings</span>
                            </Link>
                        </DropdownMenuItem>

                        <DropdownMenuItem asChild className="rounded-xl px-3 h-10 cursor-pointer hover:bg-blue-500/10 hover:text-blue-400 focus:bg-blue-500/10 focus:text-blue-400">
                            <Link href="/my-registrations" className="flex items-center gap-2.5">
                                <Star className="h-3.5 w-3.5 opacity-60" />
                                <span className="text-xs font-black uppercase tracking-wider">My Contests</span>
                            </Link>
                        </DropdownMenuItem>

                        <DropdownMenuSeparator className="bg-white/5 mx-1 my-1" />

                        <DropdownMenuItem
                            onClick={logout}
                            className="rounded-xl px-3 h-10 cursor-pointer text-red-400 hover:bg-red-500/10 hover:text-red-400 focus:bg-red-500/10 focus:text-red-400"
                        >
                            <LogOut className="h-3.5 w-3.5 mr-2.5 opacity-60" />
                            <span className="text-xs font-black uppercase tracking-wider">Sign Out</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
