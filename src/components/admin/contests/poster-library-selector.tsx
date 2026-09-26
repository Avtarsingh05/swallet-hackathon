'use client';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { StockPoster } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { CheckCircle2, ImageIcon, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';

interface PosterLibrarySelectorProps {
    currentUrl?: string;
    onSelect: (url: string) => void;
}

export function PosterLibrarySelector({ currentUrl, onSelect }: PosterLibrarySelectorProps) {
    const { firestore } = useFirebase();
    const [searchQuery, setSearchQuery] = useState('');

    const postersRef = useMemoFirebase(() => collection(firestore, 'stockPosters'), [firestore]);
    
    // Removed the 'where' clause to avoid composite index requirements.
    // We filter isActive in-memory for immediate reliability.
    const postersQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(postersRef, orderBy('order', 'asc'));
    }, [firestore, postersRef]);

    const { data: posters, isLoading } = useCollection<StockPoster>(postersQuery);

    const filteredPosters = useMemo(() => {
        if (!posters) return [];
        return posters.filter(p => 
            p.isActive !== false && 
            p.name?.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [posters, searchQuery]);

    if (isLoading && !posters) {
        return (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[...Array(6)].map((_, i) => <Skeleton key={i} className="aspect-video rounded-xl" />)}
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                    placeholder="Search posters..." 
                    className="pl-9 h-10 bg-white/5"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            <ScrollArea className="h-72">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pr-3">
                    {filteredPosters.map((poster) => {
                        const isSelected = currentUrl === poster.mediaUrl;
                        return (
                            <button
                                key={poster.id}
                                type="button"
                                className={cn(
                                    "relative aspect-video rounded-xl border-2 transition-all duration-300 group overflow-hidden bg-white/5",
                                    isSelected ? "border-primary shadow-lg shadow-primary/20 scale-95" : "border-transparent hover:border-white/20"
                                )}
                                onClick={() => onSelect(poster.mediaUrl)}
                            >
                                <Image src={poster.mediaUrl} alt={poster.name || 'Poster'} fill className="object-cover transition-transform group-hover:scale-110" />
                                <div className="absolute bottom-0 left-0 right-0 p-1.5 bg-black/60 backdrop-blur-sm">
                                    <p className="text-[8px] font-black uppercase truncate text-white">{poster.name || 'Stock Poster'}</p>
                                </div>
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
                    {!isLoading && filteredPosters.length === 0 && (
                        <div className="col-span-full py-12 text-center text-[10px] text-muted-foreground italic uppercase font-bold tracking-widest border-2 border-dashed rounded-xl">
                            <ImageIcon className="h-8 w-8 mx-auto mb-2 opacity-20" />
                            {searchQuery ? "No matches found." : "Library is empty or loading..."}
                        </div>
                    )}
                </div>
            </ScrollArea>
        </div>
    );
}
