'use client';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useUser, useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { LogOut, User as UserIcon, Trophy, CircleDollarSign, Wallet, ShieldCheck, ChevronRight, Activity, Zap, Settings, FileText } from 'lucide-react';
import Link from 'next/link';
import type { AppUser } from '@/lib/types';
import { doc } from 'firebase/firestore';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const DEFAULT_AVATAR = PlaceHolderImages.find(p => p.id === 'default-avatar')?.imageUrl || '';

export function UserNav() {
  const { user } = useUser();
  const { auth, firestore } = useFirebase();

  const userDocRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [firestore, user]);
  const { data: appUser } = useDoc<AppUser>(userDocRef);

  const logout = async () => {
    await auth.signOut();
  };

  if (!appUser) {
    return null;
  }
  
  const getInitials = (name: string) => {
    if (!name) return 'U';
    const names = name.split(' ');
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`;
    }
    return names[0].substring(0, 2);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full border-2 border-white/10 hover:border-primary/50 hover:bg-primary/5 transition-all p-0 overflow-hidden group shadow-2xl">
          <Avatar className="h-full w-full rounded-full">
            <AvatarImage src={appUser.photoURL || DEFAULT_AVATAR} alt={appUser.name} className="object-cover transition-transform duration-500 group-hover:scale-110" />
            <AvatarFallback className="font-black text-xs bg-muted uppercase">{getInitials(appUser.name)}</AvatarFallback>
          </Avatar>
          <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-[calc(100vw-2rem)] sm:w-72 p-2 bg-background/80 backdrop-blur-2xl border-white/10 rounded-[2rem] shadow-2xl overflow-hidden" align="end" sideOffset={12} forceMount>
        {/* Dynamic Background for Menu */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-[50px] -z-10" />
        
        <DropdownMenuLabel className="p-4 font-normal">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
                <div className="flex flex-col min-w-0">
                    <p className="text-base font-headline font-black leading-tight truncate uppercase italic">{appUser.name}</p>
                    <p className="text-[10px] leading-none text-muted-foreground opacity-60 truncate font-bold mt-1 tracking-widest">{appUser.email}</p>
                </div>
                {appUser.displayId && (
                    <Badge variant="outline" className="h-5 px-2 text-[8px] font-black uppercase tracking-widest border-primary/30 text-primary bg-primary/5 shrink-0 shadow-inner">
                        {appUser.displayId}
                    </Badge>
                )}
            </div>
            
            <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-between shadow-inner group/balance">
                <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-primary/10 text-primary group-hover/balance:scale-110 transition-transform">
                        <Wallet className="h-4 w-4" />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">My Balance</span>
                </div>
                <span className="text-lg font-black text-primary neon-glow">₹{(appUser.walletBalance || 0).toLocaleString()}</span>
            </div>
          </div>
        </DropdownMenuLabel>
        
        <DropdownMenuSeparator className="bg-white/5 mx-2" />
        
        <DropdownMenuGroup className="p-1 space-y-1">
          <Link href="/profile" className="no-underline block">
            <DropdownMenuItem className="rounded-xl px-4 h-12 cursor-pointer focus:bg-primary/10 focus:text-primary transition-all group/item">
              <Settings className="mr-3 h-4 w-4 opacity-60 group-hover/item:opacity-100 transition-opacity" />
              <span className="text-xs font-black uppercase tracking-widest">My Profile</span>
              <ChevronRight className="ml-auto h-3.5 w-3.5 opacity-20 group-hover/item:translate-x-1 transition-all" />
            </DropdownMenuItem>
          </Link>
          <Link href="/my-winnings" className="no-underline block">
            <DropdownMenuItem className="rounded-xl px-4 h-12 cursor-pointer focus:bg-primary/10 focus:text-primary transition-all group-hover:bg-primary/5 group/item">
              <Trophy className="mr-3 h-4 w-4 opacity-60 group-hover/item:opacity-100 transition-opacity text-yellow-500" />
              <span className="text-xs font-black uppercase tracking-widest">My Rewards</span>
              <ChevronRight className="ml-auto h-3.5 w-3.5 opacity-20 group-hover/item:translate-x-1 transition-all" />
            </DropdownMenuItem>
          </Link>
          <Link href="/leaderboard" className="no-underline block">
            <DropdownMenuItem className="rounded-xl px-4 h-12 cursor-pointer focus:bg-primary/10 focus:text-primary transition-all group/item">
              <ShieldCheck className="mr-3 h-4 w-4 opacity-60 group-hover/item:opacity-100 transition-opacity text-blue-500" />
              <span className="text-xs font-black uppercase tracking-widest">Arena Standings</span>
              <ChevronRight className="ml-auto h-3.5 w-3.5 opacity-20 group-hover/item:translate-x-1 transition-all" />
            </DropdownMenuItem>
          </Link>
        </DropdownMenuGroup>
        
        <DropdownMenuSeparator className="bg-white/5 mx-2" />
        
        <div className="p-1">
            <DropdownMenuItem onClick={logout} className="rounded-xl px-4 h-12 cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive transition-all group/logout">
              <LogOut className="mr-3 h-4 w-4 opacity-60 group-hover/logout:rotate-12 transition-transform" />
              <span className="text-xs font-black uppercase tracking-widest">Sign Out</span>
            </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
