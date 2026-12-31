import { Skeleton } from '@/components/ui/skeleton';

/** Content-only skeleton matching the SkillEra Dashboard */
export function DashboardContentSkeleton() {
  return (
    <div className="space-y-4 md:space-y-6 w-full pb-6 sm:pb-8" aria-label="Loading dashboard">
      {/* Welcome Row */}
      <div className="flex items-center gap-2.5 flex-wrap">
        <Skeleton className="h-7 sm:h-8 w-44 sm:w-56 rounded-xl" />
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>

      {/* Hero Banner + Notification & Compact Upcoming Alert */}
      <div className="space-y-3">
        <Skeleton className="w-full aspect-[16/9] sm:aspect-[21/9] lg:aspect-[2.6/1] max-h-[360px] rounded-2xl border border-border" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 items-stretch">
          <Skeleton className="lg:col-span-2 h-12 w-full rounded-xl border border-border" />
          <div className="rounded-xl border border-border bg-card p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-24 rounded-full" />
              <Skeleton className="h-4 w-4 rounded-full" />
            </div>
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-2/3 rounded-md" />
              <Skeleton className="h-3 w-1/3 rounded-md" />
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="space-y-3">
        <Skeleton className="h-3.5 w-20 rounded-md" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="rounded-2xl border border-border bg-card p-4 space-y-2.5">
              <Skeleton className="h-3.5 w-20 rounded-md" />
              <Skeleton className="h-7 w-16 rounded-lg" />
            </div>
          ))}
        </div>
      </div>

      {/* Quick Access (Wallet & Shop) */}
      <div className="space-y-3">
        <Skeleton className="h-3.5 w-24 rounded-md" />
        <div className="grid grid-cols-2 gap-3.5">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="rounded-2xl border border-border bg-card p-4 space-y-3">
              <Skeleton className="h-10 w-10 rounded-xl" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-16 rounded-md" />
                <Skeleton className="h-3 w-24 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Full app shell skeleton matching SkillEra header + content + bottom nav */
export function AppShellSkeleton() {
  return (
    <div className="flex min-h-svh w-full flex-col bg-[#050914]" aria-label="Loading SkillEra">
      {/* Desktop Top Nav Skeleton */}
      <div className="hidden md:flex h-16 items-center justify-between gap-4 border-b border-border bg-[#0A1220] px-6 lg:px-10">
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-9 w-9 rounded-xl" />
          <Skeleton className="h-5 w-20 rounded-md" />
        </div>
        <div className="flex items-center gap-2">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-8 w-20 rounded-xl" />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-20 rounded-xl" />
          <Skeleton className="h-9 w-9 rounded-xl" />
          <Skeleton className="h-9 w-9 rounded-full" />
        </div>
      </div>

      {/* Mobile Header Skeleton */}
      <div className="md:hidden flex h-14 items-center justify-between border-b border-border bg-[#0A1220] px-3">
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-9 rounded-xl" />
          <Skeleton className="h-4 w-20 rounded-md" />
        </div>
        <div className="flex items-center gap-1.5">
          <Skeleton className="h-8 w-8 rounded-xl" />
          <Skeleton className="h-8 w-8 rounded-xl" />
          <Skeleton className="h-8 w-8 rounded-xl" />
          <Skeleton className="h-9 w-9 rounded-full" />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 w-full px-3 pt-3.5 pb-20 md:px-6 lg:px-10 md:py-8 md:pb-12 max-w-7xl mx-auto">
        <DashboardContentSkeleton />
      </div>

      {/* Mobile Bottom Nav Skeleton */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 border-t border-border bg-[#0A1220] grid grid-cols-5 items-center px-2">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex flex-col items-center gap-1.5">
            <Skeleton className="h-6 w-8 rounded-full" />
            <Skeleton className="h-2.5 w-10 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** 2-column battle cards skeleton */
export function BattlesGridSkeleton() {
  return (
    <div className="space-y-5 w-full" aria-label="Loading battles">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5">
          <Skeleton className="h-7 w-32 rounded-lg" />
          <Skeleton className="h-4 w-52 rounded-md" />
        </div>
        <Skeleton className="h-9 w-9 rounded-xl" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="rounded-2xl border border-border bg-card overflow-hidden">
            <Skeleton className="aspect-[16/10] w-full rounded-none" />
            <div className="p-2.5 sm:p-4 space-y-2">
              <Skeleton className="h-4 w-3/4 rounded-md" />
              <Skeleton className="h-3 w-1/2 rounded-md" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** SWallet transaction rows skeleton */
export function TransactionRowsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="rounded-2xl border border-border overflow-hidden divide-y divide-border bg-card" aria-label="Loading transactions">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0 flex-1">
            <Skeleton className="h-10 w-10 rounded-xl shrink-0" />
            <div className="space-y-1.5 flex-1 min-w-0">
              <Skeleton className="h-3.5 w-32 sm:w-44 rounded-md" />
              <Skeleton className="h-3 w-24 sm:w-32 rounded-md" />
            </div>
          </div>
          <Skeleton className="h-4 w-16 rounded-md shrink-0" />
        </div>
      ))}
    </div>
  );
}

/** SWallet withdrawals cards skeleton */
export function WithdrawalsListSkeleton({ count = 2 }: { count?: number }) {
  return (
    <div className="space-y-3" aria-label="Loading withdrawals">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="p-4 sm:p-5 flex items-start justify-between border-b border-border bg-[#0A1220]">
            <div className="space-y-2">
              <Skeleton className="h-6 w-24 rounded-md" />
              <Skeleton className="h-3 w-36 rounded-md" />
            </div>
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
          <div className="p-4 sm:p-5 grid gap-3 sm:grid-cols-3">
            {[...Array(3)].map((_, j) => (
              <div key={j} className="flex items-center gap-2.5">
                <Skeleton className="h-6 w-6 rounded-full shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-3 w-20 rounded-md" />
                  <Skeleton className="h-2.5 w-28 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Full SWallet dashboard shell skeleton */
export function SWalletDashboardSkeleton() {
  return (
    <div className="min-h-svh bg-[#050914] flex flex-col lg:flex-row" aria-label="Loading SWallet">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 xl:w-72 shrink-0 h-screen border-r border-border bg-[#0A1220] flex-col">
        <div className="px-5 h-16 border-b border-border flex items-center gap-2.5">
          <Skeleton className="h-9 w-9 rounded-xl" />
          <div className="space-y-1">
            <Skeleton className="h-4 w-20 rounded-md" />
            <Skeleton className="h-2.5 w-28 rounded-md" />
          </div>
        </div>
        <div className="p-4 border-b border-border">
          <div className="rounded-2xl bg-card border border-border p-4 space-y-2">
            <Skeleton className="h-3 w-20 rounded-md" />
            <Skeleton className="h-7 w-28 rounded-lg" />
            <Skeleton className="h-2.5 w-36 rounded-md" />
          </div>
        </div>
        <div className="flex-1 p-3 space-y-2">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-10 w-full rounded-xl" />
          ))}
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="border-b border-border bg-[#0A1220] px-4 lg:px-8 h-14 lg:h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Skeleton className="lg:hidden h-9 w-9 rounded-xl" />
            <div className="space-y-1">
              <Skeleton className="h-4 w-24 rounded-md" />
              <Skeleton className="h-2.5 w-32 rounded-md" />
            </div>
          </div>
          <Skeleton className="h-9 w-9 rounded-full" />
        </div>

        {/* Content */}
        <div className="flex-1 w-full max-w-5xl mx-auto px-4 pt-4 pb-20 lg:px-8 lg:py-8 space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Skeleton className="h-9 w-9 rounded-xl" />
                  <Skeleton className="h-4 w-20 rounded-md" />
                </div>
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-3.5 w-28 rounded-md" />
                <Skeleton className="h-12 w-44 rounded-xl" />
              </div>
              <div className="pt-4 border-t border-border flex items-center justify-between">
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-28 rounded-md" />
                  <Skeleton className="h-3 w-40 rounded-md" />
                </div>
                <Skeleton className="h-5 w-5 rounded-full" />
              </div>
            </div>

            <div className="grid grid-cols-4 lg:grid-cols-1 gap-2 lg:gap-2.5">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-[72px] lg:h-[62px] w-full rounded-2xl border border-border" />
              ))}
            </div>
          </div>

          <Skeleton className="h-12 w-full rounded-xl border border-border" />
          <TransactionRowsSkeleton count={4} />
        </div>
      </div>

      {/* Mobile Bottom Nav Skeleton */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 border-t border-border bg-[#0A1220] grid grid-cols-4 items-center px-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex flex-col items-center gap-1.5">
            <Skeleton className="h-6 w-8 rounded-full" />
            <Skeleton className="h-2.5 w-10 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** SWallet landing skeleton */
export function SWalletLandingSkeleton() {
  return (
    <div className="min-h-svh bg-[#050914] flex flex-col" aria-label="Loading SWallet">
      <div className="h-16 border-b border-border bg-[#0A1220] px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-9 w-9 rounded-xl" />
          <Skeleton className="h-5 w-20 rounded-md" />
        </div>
        <Skeleton className="h-9 w-24 rounded-xl" />
      </div>
      <div className="max-w-4xl w-full mx-auto px-4 pt-16 space-y-6 flex flex-col items-center">
        <Skeleton className="h-7 w-52 rounded-full" />
        <Skeleton className="h-14 w-3/4 max-w-lg rounded-2xl" />
        <Skeleton className="h-5 w-2/3 max-w-md rounded-lg" />
        <div className="flex gap-3 pt-2">
          <Skeleton className="h-12 w-40 rounded-xl" />
          <Skeleton className="h-12 w-40 rounded-xl" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 w-full pt-8">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

/** SWallet login/signup skeleton */
export function SWalletAuthSkeleton() {
  return (
    <div className="min-h-svh bg-[#050914] flex items-center justify-center p-5" aria-label="Loading sign in">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-2.5">
          <Skeleton className="h-12 w-12 rounded-2xl" />
          <Skeleton className="h-7 w-28 rounded-lg" />
          <Skeleton className="h-3 w-36 rounded-md" />
        </div>
        <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

/** Support chat skeleton */
export function ChatSkeleton() {
  return (
    <div className="flex flex-col gap-3 p-4 w-full" aria-label="Loading chat">
      <Skeleton className="h-12 w-2/3 rounded-2xl self-start" />
      <Skeleton className="h-10 w-1/2 rounded-2xl self-end" />
      <Skeleton className="h-16 w-3/4 rounded-2xl self-start" />
      <Skeleton className="h-10 w-2/5 rounded-2xl self-end" />
    </div>
  );
}
