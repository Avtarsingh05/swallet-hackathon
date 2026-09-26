
'use client';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Banner } from '@/lib/types';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { cn } from '@/lib/utils';

function getYouTubeId(url: string) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}

export function MediaBanner() {
    const { firestore } = useFirebase();

    const bannersRef = useMemoFirebase(() => collection(firestore, 'banners'), [firestore]);
    const { data: banners, isLoading } = useCollection<Banner>(bannersRef);

    const activeBanners = useMemoFirebase(() => 
        banners?.filter(b => b.isActive).sort((a, b) => a.order - b.order) || [],
    [banners]);

    if (isLoading) {
        return <Skeleton className="h-48 w-full rounded-lg" />;
    }

    if (!activeBanners || activeBanners.length === 0) {
        return null;
    }

    return (
        <div className="w-full">
            <Carousel
                plugins={[Autoplay({ delay: 5000, stopOnInteraction: true })]}
                opts={{ loop: true }}
                className="w-full"
            >
                <CarouselContent>
                    {activeBanners.map((banner) => {
                        const youtubeId = banner.mediaType === 'Video' ? getYouTubeId(banner.mediaUrl) : null;
                        const isExternal = banner.linkUrl?.startsWith('http');
                        
                        const BannerContent = (
                            <Card className={cn(
                                "overflow-hidden aspect-video md:aspect-[2.5/1] lg:aspect-[3/1] relative flex items-center justify-center bg-muted transition-transform duration-300",
                                banner.linkUrl && "hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                            )}>
                                {banner.mediaType === 'image' && (
                                    <img src={banner.mediaUrl} alt="Promotional Banner" className="w-full h-full object-cover" />
                                )}
                                {banner.mediaType === 'video' && (
                                    <video
                                        src={banner.mediaUrl}
                                        autoPlay
                                        muted
                                        loop
                                        playsInline
                                        className="w-full h-full object-cover"
                                    />
                                )}
                                {banner.mediaType === 'Video' && youtubeId && (
                                    <div className="relative w-full h-full">
                                        <iframe
                                            src={`https://www.Video.com/embed/${youtubeId}?autoplay=1&mute=1&loop=1&playlist=${youtubeId}&controls=0&modestbranding=1`}
                                            className="w-full h-full pointer-events-none"
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                            allowFullScreen
                                        ></iframe>
                                        {/* Overlay to catch clicks for Video banners since iframe blocks them */}
                                        {banner.linkUrl && <div className="absolute inset-0 z-10" />}
                                    </div>
                                )}
                                {banner.mediaType === 'Video' && !youtubeId && (
                                    <div className="text-muted-foreground text-sm">Invalid Video Link</div>
                                )}
                            </Card>
                        );

                        return (
                            <CarouselItem key={banner.id}>
                                {banner.linkUrl ? (
                                    isExternal ? (
                                        <a href={banner.linkUrl} target="_blank" rel="noopener noreferrer" className="block w-full">
                                            {BannerContent}
                                        </a>
                                    ) : (
                                        <Link href={banner.linkUrl} className="block w-full">
                                            {BannerContent}
                                        </Link>
                                    )
                                ) : (
                                    BannerContent
                                )}
                            </CarouselItem>
                        );
                    })}
                </CarouselContent>
            </Carousel>
        </div>
    );
}

