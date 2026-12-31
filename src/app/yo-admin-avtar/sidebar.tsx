'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import {
  Gamepad,
  Trophy,
  Users,
  ListChecks,
  PlusCircle,
  LogOut,
  ExternalLink,
  CircleDollarSign,
  History,
  Bell,
  HelpCircle,
  BarChart,
  Settings,
  ShoppingBag,
  Truck,
  ShieldAlert,
  Eye,
  UserCircle,
  LayoutDashboard,
  ChevronRight,
  ImageIcon,
  ShieldCheck,
  Wallet,
  UserX,
  Crown,
  CreditCard,
  ArrowRightLeft,
  Menu,
} from 'lucide-react';
import { Logo } from '@/components/layout/logo';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { useFirebase } from '@/firebase';
import { useAdmin } from '@/hooks/use-admin';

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
    title: 'Arena Operations',
    items: [
      { href: '/yo-admin-avtar', label: 'Command Center', icon: LayoutDashboard },
      { href: '/yo-admin-avtar/create-contest', label: 'Deploy Battle', icon: PlusCircle },
      { href: '/yo-admin-avtar/manage-contests', label: 'Esports Arena', icon: Gamepad },
      { href: '/yo-admin-avtar/spectator', label: 'Live Spectator', icon: Eye },
      { href: '/yo-admin-avtar/posters', label: 'Poster Library', icon: ImageIcon },
      { href: '/yo-admin-avtar/stock-rules', label: 'Stock Rules', icon: ShieldCheck },
    ],
  },
  {
    title: 'Combat Intel',
    items: [
      { href: '/yo-admin-avtar/registrations', label: 'Registrations', icon: ListChecks },
      { href: '/yo-admin-avtar/declare-winners', label: 'Declare Winners', icon: Trophy },
      { href: '/yo-admin-avtar/leaderboard', label: 'Global Standings', icon: BarChart },
      { href: '/yo-admin-avtar/previous-contests', label: 'Arena History', icon: History },
    ],
  },
  {
    title: 'Trade & Economy',
    items: [
      { href: '/yo-admin-avtar/shop', label: 'Skill Shop', icon: ShoppingBag },
      { href: '/yo-admin-avtar/shop-orders', label: 'Fulfillment', icon: Truck, ownerOnly: true },
      { href: '/yo-admin-avtar/topup-approvals', label: 'Wallet Logs', icon: Wallet },
      { href: '/yo-admin-avtar/withdrawals', label: 'Payout Requests', icon: CircleDollarSign },
      { href: '/yo-admin-avtar/swallet-ledger', label: 'SWallet Ledger', icon: ArrowRightLeft },
      {
        href: '/yo-admin-avtar/payment-gateway-settings',
        label: 'Payment Gateways',
        icon: CreditCard,
        ownerOnly: true,
      },
    ],
  },
  {
    title: 'Platform Identity',
    items: [
      { href: '/yo-admin-avtar/banners-and-notifications', label: 'Broadcasts', icon: Bell },
      { href: '/yo-admin-avtar/stock-avatars', label: 'Warrior Icons', icon: UserCircle },
      { href: '/yo-admin-avtar/deletion-requests', label: 'Purge Requests', icon: UserX },
      { href: '/yo-admin-avtar/faqs', label: 'Mission Support', icon: HelpCircle },
      { href: '/yo-admin-avtar/users', label: 'Identity Store', icon: Users, ownerOnly: true },
      { href: '/yo-admin-avtar/site-settings', label: 'Platform Config', icon: Settings, ownerOnly: true },
    ],
  },
];

function SidebarInner({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { auth } = useFirebase();
  const { isOwner, tenantId } = useAdmin();

  const isAuthorized = (item: NavItem) => !item.ownerOnly || isOwner;

  return (
    <div className="flex h-full flex-col bg-[#0A1220]">
      <div className="flex h-16 items-center border-b border-border px-5 shrink-0">
        <Logo compact />
      </div>

      <div className="flex-1 overflow-y-auto py-5">
        <nav className="grid items-start px-3 gap-6" aria-label="Admin navigation">
          {tenantId === 'MASTER' && (
            <div className="space-y-2">
              <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-primary">
                Master Control
              </p>
              <Link
                href="/master"
                onClick={onNavigate}
                className={cn(
                  'flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors bg-primary/10 text-primary border border-primary/25 hover:bg-primary/20',
                  pathname.startsWith('/master') && 'bg-primary text-primary-foreground'
                )}
              >
                <Crown className="h-4 w-4" />
                <span>Tenant Hub</span>
              </Link>
            </div>
          )}

          {navGroups.map((group) => {
            const visibleItems = group.items.filter(isAuthorized);
            if (visibleItems.length === 0) return null;

            return (
              <div key={group.title} className="space-y-1.5">
                <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-[#718096]">
                  {group.title}
                </p>
                <div className="grid gap-0.5">
                  {visibleItems.map(({ href, label, icon: Icon }) => {
                    const isActive =
                      pathname === href ||
                      (href !== '/yo-admin-avtar' && pathname.startsWith(href));
                    return (
                      <Link
                        key={href}
                        href={href}
                        onClick={onNavigate}
                        className={cn(
                          'group flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition-colors',
                          isActive
                            ? 'bg-primary text-primary-foreground'
                            : 'text-muted-foreground hover:bg-white/[0.05] hover:text-foreground'
                        )}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={cn(
                              'h-4 w-4 shrink-0',
                              isActive ? 'text-primary-foreground' : 'text-primary/80'
                            )}
                          />
                          <span className="truncate">{label}</span>
                        </div>
                        {isActive && <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>
      </div>

      <div className="p-3 bg-[#050914] border-t border-border space-y-2 shrink-0">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-muted-foreground hover:bg-white/[0.05] hover:text-foreground transition-colors"
        >
          <ExternalLink className="h-4 w-4 text-accent" />
          <span>Player Portal</span>
        </Link>

        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-card border border-border select-none">
          <ShieldAlert className="h-3.5 w-3.5 text-warning shrink-0" />
          <span className="text-[11px] font-semibold text-muted-foreground truncate">
            {tenantId === 'MASTER' ? 'Super Admin' : `Tenant: ${tenantId?.substring(0, 10) || 'Admin'}`}
          </span>
        </div>

        <Button
          variant="destructive"
          size="sm"
          className="w-full rounded-xl h-9 font-semibold text-xs"
          onClick={() => auth.signOut()}
        >
          <LogOut className="mr-1.5 h-3.5 w-3.5" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="hidden md:block w-64 shrink-0 border-r border-border h-screen sticky top-0 z-40">
      <SidebarInner />
    </aside>
  );
}

export function MobileAdminNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="md:hidden sticky top-0 z-50 border-b border-border bg-[#0A1220]/95 backdrop-blur-xl">
      <div className="flex h-14 items-center justify-between px-3">
        <Logo compact />
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-xl border-border bg-card"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-72 border-r border-border bg-[#0A1220]">
            <SheetTitle className="sr-only">Admin Navigation</SheetTitle>
            <SidebarInner onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
