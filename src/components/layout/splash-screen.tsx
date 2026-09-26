'use client';

import { useState, useEffect, useRef } from 'react';
import { useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { SplashSettings } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Loader2, ChevronRight } from 'lucide-react';

interface SplashScreenProps {
    onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
    const { firestore } = useFirebase();
    const [isVisible, setIsVisible] = useState(true);
    const [hasFaded, setHasFaded] = useState(false);
    const [showSkip, setShowSkip] = useState(false);
    const [hasTimedOut, setHasTimedOut] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);

    const splashRef = useMemoFirebase(() => doc(firestore, 'settings', 'splash'), [firestore]);
    const { data: settings, isLoading } = useDoc<SplashSettings>(splashRef);

    // Speed Optimization: If settings don't load in 1.5 seconds, skip the splash
    useEffect(() => {
        const fetchTimeout = setTimeout(() => {
            if (isLoading) {
                console.warn("Splash settings load slow, skipping.");
                setHasTimedOut(true);
                onComplete();
            }
        }, 1500);
        return () => clearTimeout(fetchTimeout);
    }, [isLoading, onComplete]);

    // Show skip button quickly for UX
    useEffect(() => {
        const timer = setTimeout(() => setShowSkip(true), 2000);
        return () => clearTimeout(timer);
    }, []);

    // Global Safety timeout
    useEffect(() => {
        const timeout = setTimeout(() => {
            if (isVisible) {
                handleFinish();
            }
        }, 8000);
        return () => clearTimeout(timeout);
    }, [isVisible]);

    useEffect(() => {
        // If settings are loaded and splash is not active or no video URL, finish immediately
        if (!isLoading && settings && (!settings.isActive || !settings.videoUrl)) {
            onComplete();
        }
    }, [isLoading, settings, onComplete]);

    const handleFinish = () => {
        setHasFaded(true);
        setTimeout(() => {
            setIsVisible(false);
            onComplete();
        }, 300); // Super fast fade
    };

    const handleVideoEnd = () => {
        handleFinish();
    };

    const handleVideoError = () => {
        onComplete();
    };

    // If we've timed out on the fetch or explicitly aren't visible, don't block
    if (hasTimedOut || !isVisible) {
        return null;
    }

    // Optimization: Don't show a full screen loader while fetching settings.
    // If it's taking too long, the timeout above will trigger onComplete.
    if (isLoading) {
        return null;
    }

    // Fallback if settings loaded but splash is inactive
    if (!settings?.videoUrl || !settings?.isActive) {
        return null;
    }

    return (
        <div 
            className={cn(
                "fixed inset-0 z-[9999] bg-black flex items-center justify-center transition-opacity duration-500 ease-in-out h-[100dvh] w-screen overflow-hidden",
                hasFaded ? "opacity-0 pointer-events-none" : "opacity-100"
            )}
        >
            <video
                ref={videoRef}
                src={settings.videoUrl}
                autoPlay
                muted
                playsInline
                preload="auto"
                onEnded={handleVideoEnd}
                onError={handleVideoError}
                className="absolute inset-0 w-full h-full object-cover bg-black"
            />
            
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60 pointer-events-none" />

            {showSkip && (
                <button 
                    onClick={handleFinish}
                    className="absolute top-10 right-6 z-[10000] flex items-center gap-1 px-4 py-2 rounded-full bg-black/30 backdrop-blur-xl border border-white/10 text-[10px] font-bold uppercase tracking-widest text-white transition-all hover:bg-black/50 active:scale-95"
                >
                    Skip <ChevronRight className="h-3.5 w-3.5" />
                </button>
            )}
            
            <div className={cn(
                "absolute bottom-16 left-0 right-0 flex flex-col items-center gap-5 transition-opacity duration-300 px-8",
                hasFaded ? "opacity-0" : "opacity-100"
            )}>
                <div className="h-1.5 w-full max-w-[240px] bg-white/10 rounded-full overflow-hidden backdrop-blur-sm">
                    <div className="h-full bg-primary animate-progress origin-left shadow-[0_0_20px_rgba(34,197,94,0.9)]" />
                </div>
            </div>
            
            <style jsx>{`
                @keyframes progress {
                    0% { transform: scaleX(0); }
                    100% { transform: scaleX(1); }
                }
                .animate-progress {
                    animation: progress 2.5s linear infinite;
                }
            `}</style>
        </div>
    );
}
