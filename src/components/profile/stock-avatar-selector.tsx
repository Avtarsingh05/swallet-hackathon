'use client';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { StockAvatar } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { CheckCircle2, UserCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMemo } from 'react';

interface StockAvatarSelectorProps {
    currentAvatarUrl?: string;
    onSelect: (url: string) => void;
}

export function StockAvatarSelector({ currentAvatarUrl, onSelect }: StockAvatarSelectorProps) {
    const { firestore } = useFirebase();

    const avatarsRef = useMemoFirebase(() => collection(firestore, 'stockAvatars'), [firestore]);
    
    // Simplified query to avoid composite index requirements (where + orderBy)
    const avatarsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(avatarsRef, orderBy('order', 'asc'));
    }, [firestore, avatarsRef]);

    const { data: stockAvatars, isLoading } = useCollection<StockAvatar>(avatarsQuery);

    // Filter active items in-memory for immediate reliability
    const filteredAvatars = useMemo(() => {
        if (!stockAvatars) return [];
        return stockAvatars.filter(avatar => avatar.isActive !== false);
    }, [stockAvatars]);

    if (isLoading && !stockAvatars) {
        return (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
                {[...Array(10)].map((_, i) => <Skeleton key={i} className="aspect-square rounded-2xl" />)}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5 max-h-[50vh] overflow-y-auto no-scrollbar pr-1">
            {filteredAvatars.map((avatar) => {
                const isSelected = currentAvatarUrl === avatar.mediaUrl;
                return (
                    <button
                        key={avatar.id}
                        type="button"
                        className={cn(
                            "relative aspect-square rounded-2xl border-2 transition-all duration-300 group overflow-hidden bg-white/5",
                            isSelected ? "border-primary shadow-lg shadow-primary/20 scale-95" : "border-transparent hover:border-white/20"
                        )}
                        onClick={() => onSelect(avatar.mediaUrl)}
                    >
                        <Avatar className="h-full w-full rounded-none">
                            <AvatarImage src={avatar.mediaUrl} alt="Stock Avatar" className="object-cover transition-transform group-hover:scale-110" />
                            <AvatarFallback className="bg-muted" />
                        </Avatar>
                        {isSelected && (
                            <div className="absolute inset-0 bg-primary/10 flex items-center justify-center backdrop-blur-[1px]">
                                <div className="bg-background rounded-full p-0.5 shadow-lg">
                                    <CheckCircle2 className="h-4 w-4 text-primary" />
                                </div>
                            </div>
                        )}
                    </button>
                );
            })}
            {!isLoading && filteredAvatars.length === 0 && (
                <div className="col-span-full py-12 text-center flex flex-col items-center gap-3">
                    <UserCircle2 className="h-10 w-10 text-muted-foreground/20" />
                    <p className="text-[10px] text-muted-foreground italic uppercase font-bold tracking-widest">
                        No official icons available.
                    </p>
                </div>
            )}
        </div>
    );
}
