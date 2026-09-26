'use client';

import { Swords, Code, Shield, Skull, Target, Gamepad2 } from "lucide-react";
import type { Contest, BrandingSettings } from "@/lib/types";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { cn } from "@/lib/utils";
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Skeleton } from "@/components/ui/skeleton";

const DEFAULT_LOGO = PlaceHolderImages.find(p => p.id === 'app-logo')?.imageUrl || '';

const GameTypeIcon = ({ type }: { type: Contest['type'] }) => {
    const commonProps = {
        className: "h-6 w-6 text-primary neon-accent drop-shadow-lg",
    };
    switch (type) {
        case 'BGMI':
            return <Target {...commonProps} />;
        case 'Free Fire':
            return <Swords {...commonProps} />;
        case 'COD':
            return <Skull {...commonProps} />;
        case 'COC':
            return <Shield {...commonProps} />;
        case 'Hackathon':
            return <Code {...commonProps} />;
        default:
            return <Gamepad2 {...commonProps} />;
    }
};

const CustomLogoIcon = ({ className }: { className?: string }) => {
    const { firestore } = useFirebase();
    const brandingRef = useMemoFirebase(() => doc(firestore, 'settings', 'branding'), [firestore]);
    const { data: branding, isLoading } = useDoc<BrandingSettings>(brandingRef);

    const logoUrl = branding?.logoUrl || DEFAULT_LOGO;

    return (
        <div className={cn(className || "h-9 w-9", "relative flex items-center justify-center bg-white/5 rounded-md border border-white/10 overflow-hidden")}>
            {isLoading ? (
                <Skeleton className="w-full h-full bg-primary/10" />
            ) : (
                <Image
                  src={logoUrl}
                  alt="Logo"
                  width={36}
                  height={36}
                  className="object-contain drop-shadow-[0_0_8px_rgba(34,197,94,0.3)]"
                  priority
                />
            )}
        </div>
    );
};

export const Icons = {
    Logo: CustomLogoIcon,
    GameType: GameTypeIcon,
};
