'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Gamepad, Trophy, Users, ListChecks, PlusCircle, 
  LogOut, ExternalLink, CircleDollarSign, History, 
  Bell, HelpCircle, BarChart, Settings, ShoppingBag, 
  Truck, ShieldAlert, Eye, UserCircle, 
  LayoutDashboard, ChevronRight, ImageIcon, ShieldCheck, 
  Wallet, CheckCircle2, UserX, School, Crown, CreditCard, ArrowRightLeft
} from 'lucide-react';
import { Logo } from '@/components/layout/logo';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useFirebase } from '@/firebase';
import { useAdmin } from '@/hooks/use-admin';
import { useHUDSettings } from '@/hooks/use-hud-settings';

type NavItem = {
    href: string;
    label: string;
    icon: any;
    ownerOnly?: boolean;
};

type NavGroup = {
    title: string;
    items: NavItem[];
};

const navGroups: NavGroup[] = [
    {
        title: "Arena Operations",
        items: [
            { href: '/yo-admin-avtar', label: 'Command Center', icon: LayoutDashboard },
            { href: '/yo-admin-avtar/create-contest', label: 'Deploy Battle', icon: PlusCircle },
            { href: '/yo-admin-avtar/manage-contests', label: 'Esports Arena', icon: Gamepad },
            { href: '/yo-admin-avtar/spectator', label: 'Live Spectator', icon: Eye },
            { href: '/yo-admin-avtar/posters', label: 'Poster Library', icon: ImageIcon },
            { href: '/yo-admin-avtar/stock-rules', label: 'Stock Rules', icon: ShieldCheck },
        ]
    },
    {
        title: "Combat Intel",
        items: [
            { href: '/yo-admin-avtar/registrations', label: 'Registrations', icon: ListChecks },
            { href: '/yo-admin-avtar/declare-winners', label: 'Declare Winners', icon: Trophy },
            { href: '/yo-admin-avtar/leaderboard', label: 'Global Standings', icon: BarChart },
            { href: '/yo-admin-avtar/previous-contests', label: 'Arena History', icon: History },
        ]
    },
    {
        title: "Trade & Economy",
        items: [
            { href: '/yo-admin-avtar/shop', label: 'Skill Shop', icon: ShoppingBag },
            { href: '/yo-admin-avtar/shop-orders', label: 'Fulfillment', icon: Truck, ownerOnly: true },
            { href: '/yo-admin-avtar/topup-approvals', label: 'Wallet Logs', icon: Wallet },
            { href: '/yo-admin-avtar/withdrawals', label: 'Payout Requests', icon: CircleDollarSign },
            { href: '/yo-admin-avtar/swallet-ledger', label: 'SWallet Ledger', icon: ArrowRightLeft },
            { href: '/yo-admin-avtar/payment-gateway-settings', label: 'Payment Gateways', icon: CreditCard, ownerOnly: true },
        ]
    },
    {
        title: "Platform Identity",
        items: [
            { href: '/yo-admin-avtar/banners-and-notifications', label: 'Broadcasts', icon: Bell },
            { href: '/yo-admin-avtar/stock-avatars', label: 'Warrior Icons', icon: UserCircle },
            { href: '/yo-admin-avtar/deletion-requests', label: 'Purge Requests', icon: UserX },
            { href: '/yo-admin-avtar/faqs', label: 'Mission Support', icon: HelpCircle },
            { href: '/yo-admin-avtar/users', label: 'Identity Store', icon: Users, ownerOnly: true },
            { href: '/yo-admin-avtar/site-settings', label: 'Platform Config', icon: Settings, ownerOnly: true },
        ]
    }
];

export function Sidebar() {
    const pathname = usePathname();
    const { auth } = useFirebase();
    const { isOwner, tenantId } = useAdmin();
    const { isWithdrawalEnabled } = useHUDSettings();

    const isAuthorized = (item: NavItem) => {
        return !item.ownerOnly || isOwner;
    };

  return (
    <div className="hidden border-r border-white/5 bg-card/20 backdrop-blur-3xl md:block w-64 min-h-screen sticky top-0 z-[100]">
      <div className="flex h-full flex-col">
        <div className="flex h-20 items-center border-b border-white/5 px-6 bg-white/[0.02]">
            <Logo className="scale-90 origin-left" />
        </div>
        
        <div className="flex-1 overflow-y-auto no-scrollbar py-6">
          <nav className="grid items-start px-4 gap-8">
            {tenantId === 'MASTER' && (
                <div className="space-y-2">
                    <div className="flex items-center gap-2 px-3">
                        <span className="h-px w-4 bg-primary" />
                        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-primary">Master Control</p>
                    </div>
                    <Link
                        href="/master"
                        className={cn(
                            'group flex items-center justify-between rounded-xl px-3 py-2 text-[11px] font-black transition-all duration-300 bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20',
                            pathname.startsWith('/master') && 'bg-primary text-primary-foreground'
                        )}
                    >
                        <div className="flex items-center gap-3">
                            <Crown className="h-3.5 w-3.5" />
                            Tenant Hub
                        </div>
                    </Link>
                </div>
            )}

            {navGroups.map((group) => {
                const visibleItems = group.items.filter(isAuthorized);
                if (visibleItems.length === 0) return null;

                return (
                    <div key={group.title} className="space-y-2">
                        <div className="flex items-center gap-2 px-3">
                            <span className="h-px w-4 bg-primary/30" />
                            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">{group.title}</p>
                        </div>
                        <div className="grid gap-1">
                            {visibleItems.map(({ href, label, icon: Icon }) => {
                                const isActive = (pathname === href || (href !== '/yo-admin-avtar' && pathname.startsWith(href)));
                                return (
                                    <Link
                                        key={href}
                                        href={href}
                                        className={cn(
                                            'group flex items-center justify-between rounded-xl px-3 py-2 text-[11px] font-bold transition-all duration-300',
                                            isActive 
                                                ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-[1.02]' 
                                                : 'text-muted-foreground/60 hover:bg-white/5 hover:text-white'
                                        )}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={cn(
                                                "p-1.5 rounded-lg transition-colors",
                                                isActive ? "bg-white/20" : "bg-white/5 group-hover:bg-primary/10"
                                            )}>
                                                <Icon className={cn('h-3.5 w-3.5', isActive ? 'text-primary-foreground' : 'text-primary/60')} />
                                            </div>
                                            {label}
                                        </div>
                                        {isActive && <ChevronRight className="h-3 w-3 opacity-50" />}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
          </nav>
        </div>

        <div className="p-4 bg-black/40 border-t border-white/5 space-y-3">
            <Link href="/dashboard" className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-xs font-bold text-muted-foreground hover:bg-white/5 hover:text-white transition-all group">
                <ExternalLink className="h-4 w-4 text-blue-500 group-hover:scale-110 transition-transform" />
                Player Portal
            </Link>

            <div className="flex flex-col gap-2 pt-2">
                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 select-none shadow-inner">
                    <ShieldAlert className="h-3.5 w-3.5 text-yellow-500 animate-pulse" />
                    <span className="text-[9px] uppercase font-black tracking-widest text-muted-foreground/60">
                        {tenantId === 'MASTER' ? 'Super Admin' : `Tenant: ${tenantId?.substring(0, 10)}`}
                    </span>
                </div>
                
                <Button 
                    variant="destructive" 
                    size="sm" 
                    className="w-full rounded-xl h-10 font-black uppercase tracking-widest text-[10px] shadow-lg shadow-destructive/10 hover:shadow-destructive/20 transition-all active:scale-95" 
                    onClick={() => auth.signOut()}
                >
                    <LogOut className="mr-2 h-3.5 w-3.5" />
                    Abort Session
                </Button>
            </div>
        </div>
      </div>
    </div>
  );
}
