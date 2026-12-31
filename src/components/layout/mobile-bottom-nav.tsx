'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Swords, ListChecks, Trophy, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const MOBILE_TABS = [
  { label: 'Home', href: '/dashboard', icon: Home },
  { label: 'Arena', href: '/live-contests', icon: Swords },
  { label: 'Battles', href: '/my-registrations', icon: ListChecks },
  { label: 'Rewards', href: '/my-winnings', icon: Trophy },
  { label: 'Profile', href: '/profile', icon: User },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-[#0A1220]/95 backdrop-blur-xl"
    >
      <div className="grid grid-cols-5 h-16 max-w-lg mx-auto px-1">
        {MOBILE_TABS.map(({ label, href, icon: Icon }) => {
          const isActive =
            pathname === href ||
            (href === '/live-contests' && pathname.startsWith('/contests/')) ||
            (href !== '/dashboard' && pathname.startsWith(href + '/'));

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'relative flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors',
                isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              )}
              aria-current={isActive ? 'page' : undefined}
            >
              {isActive && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 w-8 rounded-full bg-primary" />
              )}
              <span
                className={cn(
                  'flex h-7 w-10 items-center justify-center rounded-full transition-colors',
                  isActive ? 'bg-primary/15' : 'bg-transparent'
                )}
              >
                <Icon className="h-[19px] w-[19px]" strokeWidth={isActive ? 2.4 : 2} />
              </span>
              <span className="leading-none">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
