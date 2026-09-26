'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Gamepad, Trophy, Users, ListChecks, PlusCircle, LogOut, ExternalLink, CircleDollarSign, History, Bell, HelpCircle, BarChart, Settings, ShoppingBag, Truck, ShieldAlert, Eye, EyeOff, UserCircle, LayoutDashboard, ChevronRight, ImageIcon, ShieldCheck, Wallet, CheckCircle2, School, ArrowRightLeft } from 'lucide-react';
import { Logo } from '@/components/layout/logo';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useFirebase } from '@/firebase';
import { useAdmin } from '@/hooks/use-admin';
import { useHUDSettings } from '@/hooks/use-hud-settings';
import { useState } from 'react';

type NavItem = {
    href: string;
    label: string;
    icon: any;
    ownerOnly?: boolean;
};

const navItems: NavItem[] = [
    { href: '/yo-admin-avtar', label: 'Overview', icon: LayoutDashboard },
    { href: '/yo-admin-avtar/create-contest', label: 'Create Battle', icon: PlusCircle },
    { href: '/yo-admin-avtar/manage-contests', label: 'Manage Arena', icon: Gamepad },
    { href: '/yo-admin-avtar/posters', label: 'Poster Library', icon: ImageIcon },
    { href: '/yo-admin-avtar/stock-rules', label: 'Stock Rules', icon: ShieldCheck },
    { href: '/yo-admin-avtar/shop', label: 'Skill Shop', icon: ShoppingBag },
    { href: '/yo-admin-avtar/shop-orders', label: 'Fulfillment', icon: Truck, ownerOnly: true },
    { href: '/yo-admin-avtar/registrations', label: 'Registrations', icon: ListChecks },
    { href: '/yo-admin-avtar/declare-winners', label: 'Winners', icon: Trophy },
    { href: '/yo-admin-avtar/leaderboard', label: 'Global Rank', icon: BarChart },
    { href: '/yo-admin-avtar/previous-contests', label: 'Arena History', icon: History },
    { href: '/yo-admin-avtar/topup-approvals', label: 'Wallet Topups', icon: Wallet },
    { href: '/yo-admin-avtar/withdrawals', label: 'Withdrawals', icon: CircleDollarSign },
    { href: '/yo-admin-avtar/swallet-ledger', label: 'SWallet Ledger', icon: ArrowRightLeft },
    { href: '/yo-admin-avtar/banners-and-notifications', label: 'Broadcasts', icon: Bell },
    { href: '/yo-admin-avtar/stock-avatars', label: 'User Icons', icon: UserCircle },
    { href: '/yo-admin-avtar/faqs', label: 'FAQ Bank', icon: HelpCircle },
    { href: '/yo-admin-avtar/site-settings', label: 'Platform Config', icon: Settings, ownerOnly: true },
    { href: '/yo-admin-avtar/users', label: 'Identity Store', icon: Users, ownerOnly: true },
];

export function Sidebar() {
    const pathname = usePathname();
    const { auth } = useFirebase();
    const { isOwner } = useAdmin();
    const { isWithdrawalEnabled } = useHUDSettings();
    const [viewAsAdmin, setViewAsAdmin] = useState(false);

    const filteredItems = navItems.filter(item => {
        if (viewAsAdmin && item.ownerOnly) return false;
        return !item.ownerOnly || isOwner;
    });

  return (
    <div className="hidden border-r bg-card/30 backdrop-blur-xl md:block w-64 min-h-screen">
      <div className="flex h-full flex-col">
        <div className="flex h-20 items-center border-b px-6 bg-white/[0.02]">
            <Logo />
        </div>
        
        <div className="flex-1 overflow-y-auto no-scrollbar py-6">
          <nav className="grid items-start px-4 gap-1.5">
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/40 ml-3 mb-2">Main Controls</p>
            {filteredItems.map(({ href, label, icon: Icon }) => {
              const isActive = (pathname === href || (href !== '/yo-admin-avtar' && pathname.startsWith(href)));
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    'group flex items-center justify-between rounded-xl px-4 py-2.5 text-xs font-bold transition-all duration-200',
                    isActive 
                        ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-[1.02]' 
                        : 'text-muted-foreground hover:bg-white/5 hover:text-white'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={cn('h-4 w-4 transition-transform group-hover:scale-110', isActive ? 'text-primary-foreground' : 'text-primary/60')} />
                    {label}
                  </div>
                  {isActive && <ChevronRight className="h-3 w-3 opacity-50" />}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 bg-black/20 border-t border-white/5 space-y-3">
            <Link href="/dashboard" className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-xs font-bold text-muted-foreground hover:bg-white/5 hover:text-white transition-all">
                <ExternalLink className="h-4 w-4 text-blue-500" />
                User Panel
            </Link>

            {isOwner && (
                <Button 
                    size="sm" 
                    variant="ghost" 
                    className={cn(
                        "w-full justify-start rounded-xl h-10 border border-white/5 px-4",
                        viewAsAdmin ? "bg-primary/10 text-primary border-primary/20" : "bg-white/5"
                    )}
                    onClick={() => setViewAsAdmin(!viewAsAdmin)}
                >
                    {viewAsAdmin ? <EyeOff className="mr-3 h-4 w-4" /> : <Eye className="mr-3 h-4 w-4" />}
                    <span className="text-[10px] uppercase font-black tracking-widest">
                        {viewAsAdmin ? 'Exit Admin View' : 'Preview Admin Role'}
                    </span>
                </Button>
            )}

            <div className="flex flex-col gap-2 pt-2">
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/5 select-none">
                    <ShieldAlert className="h-3.5 w-3.5 text-yellow-500" />
                    <span className="text-[9px] uppercase font-black tracking-widest text-muted-foreground">
                        {isOwner ? (viewAsAdmin ? 'Owner (Mock Admin)' : 'Owner Profile') : 'Semi Admin Access'}
                    </span>
                </div>
                
                <Button 
                    variant="destructive" 
                    size="sm" 
                    className="w-full rounded-xl h-10 font-black uppercase tracking-widest text-[10px]" 
                    onClick={() => auth.signOut()}
                >
                    <LogOut className="mr-2 h-3.5 w-3.5" />
                    Terminate Session
                </Button>
            </div>
        </div>
      </div>
    </div>
  );
}