'use client';

import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Banner } from '@/lib/types';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { Gamepad2, ChevronRight } from 'lucide-react';

function getYouTubeId(url: string) {
  const regExp = /^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=|shorts\/)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

function BannerSlide({ banner }: { banner: Banner }) {
  const [imgError, setImgError] = useState(false);
  const mediaType = String(banner.mediaType || '').toLowerCase();
  const isYoutube = mediaType === 'youtube' || (mediaType === 'video' && !!getYouTubeId(banner.mediaUrl));
  const youtubeId = isYoutube ? getYouTubeId(banner.mediaUrl) : null;
  const isExternal = banner.linkUrl?.startsWith('http');

  const content = (
    <div
      className={cn(
        'group relative w-full overflow-hidden rounded-2xl border border-border bg-[#0A1220] aspect-[16/9] sm:aspect-[21/9] lg:aspect-[2.6/1] flex items-center justify-center shadow-[0_8px_28px_rgba(2,6,18,0.45)] transition-all duration-300',
        banner.linkUrl && 'hover:border-primary/40 cursor-pointer'
      )}
    >
      {mediaType === 'image' && !imgError && (
        <img
          src={banner.mediaUrl}
          alt="Featured SkillEra Tournament"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          loading="eager"
        />
      )}

      {mediaType === 'image' && imgError && (
        <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground p-6 text-center bg-gradient-to-br from-[#0E1928] to-[#0A1220] w-full h-full">
          <Gamepad2 className="h-8 w-8 text-primary" />
          <p className="text-sm font-semibold text-foreground">SkillEra Featured Arena</p>
          <p className="text-xs text-muted-foreground">Tap to explore active tournaments</p>
        </div>
      )}

      {mediaType === 'video' && !youtubeId && (
        <video
          src={banner.mediaUrl}
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-full object-cover"
        />
      )}

      {youtubeId && (
        <div className="relative w-full h-full">
          <iframe
            src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&mute=1&loop=1&playlist=${youtubeId}&controls=0&modestbranding=1&rel=0`}
            title="Featured tournament video"
            className="w-full h-full pointer-events-none"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
          {banner.linkUrl && <div className="absolute inset-0 z-10" />}
        </div>
      )}

      {/* Subtle bottom vignette for visual depth & CTA affordance */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#050914]/70 via-[#050914]/20 to-transparent" />

      {banner.linkUrl && (
        <div className="pointer-events-none absolute bottom-3 right-3 z-20 inline-flex items-center gap-1 rounded-full bg-[#050914]/80 border border-border px-3 py-1 text-[11px] font-semibold text-foreground backdrop-blur-md group-hover:border-primary/50 group-hover:text-primary transition-colors">
          <span>View</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </div>
      )}
    </div>
  );

  if (banner.linkUrl) {
    return isExternal ? (
      <a href={banner.linkUrl} target="_blank" rel="noopener noreferrer" className="block w-full">
        {content}
      </a>
    ) : (
      <Link href={banner.linkUrl} className="block w-full">
        {content}
      </Link>
    );
  }

  return content;
}

export function MediaBanner() {
  const { firestore } = useFirebase();

  const bannersRef = useMemoFirebase(() => collection(firestore, 'banners'), [firestore]);
  const { data: banners, isLoading } = useCollection<Banner>(bannersRef);

  const activeBanners = useMemoFirebase(
    () => banners?.filter((b) => b.isActive).sort((a, b) => a.order - b.order) || [],
    [banners]
  );

  if (isLoading) {
    return (
      <Skeleton className="w-full aspect-[16/9] sm:aspect-[21/9] lg:aspect-[2.6/1] rounded-2xl bg-[#0E1928] border border-border" />
    );
  }

  if (!activeBanners || activeBanners.length === 0) {
    return (
      <Link
        href="/live-contests"
        className="group relative flex flex-col justify-end w-full aspect-[16/9] sm:aspect-[21/9] lg:aspect-[2.6/1] rounded-2xl border border-border bg-gradient-to-br from-[#0E1928] via-[#0A1220] to-[#050914] p-5 sm:p-7 overflow-hidden hover:border-primary/40 transition-colors"
      >
        <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative z-10 space-y-1.5 max-w-md">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-primary">
            <Gamepad2 className="h-3.5 w-3.5" /> SkillEra Arena
          </span>
          <h2 className="font-headline text-xl sm:text-2xl font-bold text-foreground">
            Your Game. Your Arena. Your Legacy.
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Browse live tournaments and compete for real rewards.
          </p>
        </div>
      </Link>
    );
  }

  return (
    <div className="w-full">
      <Carousel
        plugins={[Autoplay({ delay: 5500, stopOnInteraction: true })]}
        opts={{ loop: activeBanners.length > 1 }}
        className="w-full"
      >
        <CarouselContent>
          {activeBanners.map((banner) => (
            <CarouselItem key={banner.id}>
              <BannerSlide banner={banner} />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </div>
  );
}
