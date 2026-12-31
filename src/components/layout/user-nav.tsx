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
import { LogOut, Trophy, Wallet, BarChart3, ChevronRight, Settings } from 'lucide-react';
import Link from 'next/link';
import type { AppUser } from '@/lib/types';
import { doc } from 'firebase/firestore';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Badge } from '@/components/ui/badge';

const DEFAULT_AVATAR = PlaceHolderImages.find((p) => p.id === 'default-avatar')?.imageUrl || '';

export function UserNav() {
  const { user } = useUser();
  const { auth, firestore } = useFirebase();

  const userDocRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [firestore, user]
  );
  const { data: appUser } = useDoc<AppUser>(userDocRef);

  const logout = async () => {
    await auth.signOut();
  };

  if (!appUser) return null;

  const getInitials = (name: string) => {
    if (!name) return 'U';
    const names = name.trim().split(/\s+/);
    if (names.length > 1) return `${names[0][0]}${names[names.length - 1][0]}`;
    return names[0].substring(0, 2);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="relative h-9 w-9 rounded-full border border-border hover:border-primary/50 p-0 overflow-hidden shrink-0"
          aria-label="Open profile menu"
        >
          <Avatar className="h-full w-full rounded-full">
            <AvatarImage
              src={appUser.photoURL || DEFAULT_AVATAR}
              alt={appUser.name}
              className="object-cover"
            />
            <AvatarFallback className="font-bold text-xs bg-primary/15 text-primary uppercase">
              {getInitials(appUser.name)}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-[calc(100vw-1.5rem)] max-w-[18rem] p-2 bg-[#121F30] border-border rounded-2xl shadow-2xl"
        align="end"
        sideOffset={10}
      >
        <DropdownMenuLabel className="p-3 font-normal">
          <div className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-col min-w-0">
                <p className="text-sm font-bold leading-tight truncate text-foreground">
                  {appUser.name}
                </p>
                <p className="text-xs leading-snug text-muted-foreground truncate mt-0.5">
                  {appUser.email}
                </p>
              </div>
              {appUser.displayId && (
                <Badge variant="success" className="text-[10px] shrink-0">
                  #{appUser.displayId}
                </Badge>
              )}
            </div>

            <Link
              href="/wallet"
              className="p-3 rounded-xl bg-[#0A1220] border border-border flex items-center justify-between hover:border-primary/40 transition-colors"
            >
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-primary/15 text-primary">
                  <Wallet className="h-4 w-4" />
                </span>
                <span className="text-xs font-semibold text-muted-foreground">Wallet Balance</span>
              </div>
              <span className="text-base font-bold text-primary tabular-nums">
                ₹{(appUser.walletBalance || 0).toLocaleString()}
              </span>
            </Link>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator className="bg-border mx-1" />

        <DropdownMenuGroup className="p-1 space-y-0.5">
          <DropdownMenuItem asChild className="rounded-xl px-3 h-11 cursor-pointer focus:bg-primary/10 focus:text-primary">
            <Link href="/profile" className="flex items-center w-full">
              <Settings className="mr-3 h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">My Profile</span>
              <ChevronRight className="ml-auto h-4 w-4 text-[#718096]" />
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="rounded-xl px-3 h-11 cursor-pointer focus:bg-primary/10 focus:text-primary">
            <Link href="/my-winnings" className="flex items-center w-full">
              <Trophy className="mr-3 h-4 w-4 text-warning" />
              <span className="text-sm font-medium">My Rewards</span>
              <ChevronRight className="ml-auto h-4 w-4 text-[#718096]" />
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="rounded-xl px-3 h-11 cursor-pointer focus:bg-primary/10 focus:text-primary">
            <Link href="/leaderboard" className="flex items-center w-full">
              <BarChart3 className="mr-3 h-4 w-4 text-accent" />
              <span className="text-sm font-medium">Leaderboard</span>
              <ChevronRight className="ml-auto h-4 w-4 text-[#718096]" />
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="bg-border mx-1" />

        <div className="p-1">
          <DropdownMenuItem
            onClick={logout}
            className="rounded-xl px-3 h-11 cursor-pointer text-[#FCA5A5] focus:bg-destructive/15 focus:text-[#FCA5A5]"
          >
            <LogOut className="mr-3 h-4 w-4" />
            <span className="text-sm font-medium">Sign Out</span>
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
