'use client';

import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { useUser, useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { BrandingSettings } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Gamepad2 } from 'lucide-react';

const DEFAULT_LOGO = PlaceHolderImages.find(p => p.id === 'app-logo')?.imageUrl || '';

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  const { user } = useUser();
  const { firestore } = useFirebase();
  const href = user ? '/dashboard' : '/welcome';

  const brandingRef = useMemoFirebase(() => doc(firestore, 'settings', 'branding'), [firestore]);
  const { data: branding, isLoading } = useDoc<BrandingSettings>(brandingRef);

  const logoUrl = branding?.logoUrl || DEFAULT_LOGO;

  return (
    <Link href={href} className={cn('inline-flex items-center gap-2.5 group shrink-0', className)}>
      <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-primary/10 border border-primary/25 group-hover:border-primary/50 group-hover:bg-primary/15 transition-all overflow-hidden shrink-0">
        {isLoading ? (
          <Skeleton className="w-full h-full bg-primary/10" />
        ) : logoUrl ? (
          <Image
            src={logoUrl}
            alt="SkillEra Logo"
            width={36}
            height={36}
            className="object-contain w-full h-full p-1 transition-transform duration-300 group-hover:scale-105"
            priority
          />
        ) : (
          <Gamepad2 className="w-5 h-5 text-primary" />
        )}
      </div>
      <div className="flex flex-col leading-none">
        <span className="text-lg font-extrabold font-headline tracking-tight text-[#F8FAFC] group-hover:text-primary transition-colors uppercase">
          Skill<span className="text-primary">Era</span>
        </span>
        {!compact && (
          <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#718096] mt-0.5">
            Play. Compete. Rise.
          </span>
        )}
      </div>
    </Link>
  );
}
