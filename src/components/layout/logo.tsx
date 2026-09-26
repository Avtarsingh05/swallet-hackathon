'use client';

import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { useUser, useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { BrandingSettings } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

const DEFAULT_LOGO = PlaceHolderImages.find(p => p.id === 'app-logo')?.imageUrl || '';

export function Logo({ className }: { className?: string }) {
  const { user } = useUser();
  const { firestore } = useFirebase();
  const href = user ? '/dashboard' : '/';

  const brandingRef = useMemoFirebase(() => doc(firestore, 'settings', 'branding'), [firestore]);
  const { data: branding, isLoading } = useDoc<BrandingSettings>(brandingRef);

  const logoUrl = branding?.logoUrl || DEFAULT_LOGO;

  return (
    <Link href={href} className={cn("flex items-center gap-3 group transition-all duration-500", className)}>
      <div className="relative flex items-center justify-center w-11 h-11 rounded-2xl bg-white/[0.03] border border-white/10 group-hover:border-primary/50 group-hover:bg-primary/5 group-hover:shadow-[0_0_20px_rgba(34,197,94,0.2)] transition-all overflow-hidden shadow-2xl">
        {isLoading ? (
          <Skeleton className="w-full h-full bg-primary/10" />
        ) : logoUrl ? (
          <Image
            src={logoUrl}
            alt="Skill Era Logo"
            width={44}
            height={44}
            className="object-contain w-full h-full p-1.5 drop-shadow-[0_0_12px_rgba(34,197,94,0.6)] transition-transform duration-500 group-hover:scale-110"
            priority
          />
        ) : (
          <div className="w-full h-full bg-primary/20 animate-pulse" />
        )}
      </div>
      <div className="flex flex-col">
        <span className="text-xl font-black font-headline tracking-tighter text-primary group-hover:text-white transition-colors uppercase italic drop-shadow-sm leading-none">
          Skill Era
        </span>
        <span className="text-[7px] font-black uppercase tracking-[0.4em] text-muted-foreground/40 mt-0.5 ml-0.5">Arena Protocol</span>
      </div>
    </Link>
  );
}