
'use client';

import Image from 'next/image';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, doc, writeBatch, deleteDoc, updateDoc, query, orderBy } from 'firebase/firestore';
import type { StockPoster } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { ArrowUp, ArrowDown, Trash2, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useState, useMemo } from 'react';

export function PostersList() {
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const [loadingState, setLoadingState] = useState<{ [key: string]: boolean }>({});

    const postersRef = useMemoFirebase(() => collection(firestore, 'stockPosters'), [firestore]);
    const postersQuery = useMemoFirebase(() => query(postersRef, orderBy('order', 'asc')), [postersRef]);
    const { data: posters, isLoading } = useCollection<StockPoster>(postersQuery);

    const setLoading = (id: string, isLoading: boolean) => {
        setLoadingState(prev => ({ ...prev, [id]: isLoading }));
    };

    const handleToggleActive = async (poster: StockPoster) => {
        setLoading(poster.id, true);
        const posterRef = doc(firestore, 'stockPosters', poster.id);
        try {
            await updateDoc(posterRef, { isActive: !poster.isActive });
            toast({ title: 'Success', description: 'Poster status updated.' });
        } catch (error) {
            toast({ title: 'Error', description: 'Failed to update poster status.', variant: 'destructive' });
        } finally {
            setLoading(poster.id, false);
        }
    };

    const handleDelete = async (posterId: string) => {
        if (!window.confirm('Are you sure? This will remove the poster from the library.')) return;
        setLoading(posterId, true);
        const posterRef = doc(firestore, 'stockPosters', posterId);
        try {
            await deleteDoc(posterRef);
            toast({ title: 'Success', description: 'Poster removed.' });
        } catch (error) {
            toast({ title: 'Error', description: 'Failed to delete poster.', variant: 'destructive' });
        } finally {
            setLoading(posterId, false);
        }
    };

    const handleReorder = async (currentIndex: number, direction: 'up' | 'down') => {
        const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
        if (!posters || newIndex < 0 || newIndex >= posters.length) return;

        const poster1 = posters[currentIndex];
        const poster2 = posters[newIndex];

        setLoading(poster1.id, true);
        setLoading(poster2.id, true);

        const batch = writeBatch(firestore);
        const poster1Ref = doc(firestore, 'stockPosters', poster1.id);
        const poster2Ref = doc(firestore, 'stockPosters', poster2.id);

        batch.update(poster1Ref, { order: poster2.order });
        batch.update(poster2Ref, { order: poster1.order });

        try {
            await batch.commit();
            toast({ title: 'Success', description: 'Library order updated.' });
        } catch (error) {
            toast({ title: 'Error', description: 'Failed to reorder.', variant: 'destructive' });
        } finally {
            setLoading(poster1.id, false);
            setLoading(poster2.id, false);
        }
    };

    if (isLoading && !posters) {
        return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Library Management</CardTitle>
                <CardDescription>Organize and control availability of stock posters.</CardDescription>
            </CardHeader>
            <CardContent>
                {posters && posters.length === 0 ? (
                    <div className="py-20 text-center border-2 border-dashed rounded-xl bg-white/[0.02]">
                        <p className="text-muted-foreground text-sm font-bold uppercase tracking-widest">Library is empty.</p>
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {posters?.map((poster, index) => (
                            <Card key={poster.id} className="overflow-hidden border-white/5 bg-white/[0.02] group">
                                <div className="relative aspect-video w-full overflow-hidden">
                                    <Image src={poster.mediaUrl} alt={poster.name || 'Poster'} fill className="object-cover transition-transform group-hover:scale-105" />
                                    {!poster.isActive && <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center font-black text-xs uppercase tracking-widest text-white/40">Inactive</div>}
                                </div>
                                <div className="p-3 space-y-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="text-xs font-bold truncate flex-grow">{poster.name || 'Untitled Poster'}</p>
                                        <div className="flex items-center gap-1">
                                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleReorder(index, 'up')} disabled={index === 0 || loadingState[poster.id]}><ArrowUp className="h-3.5 w-3.5" /></Button>
                                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleReorder(index, 'down')} disabled={index === (posters.length - 1) || loadingState[poster.id]}><ArrowDown className="h-3.5 w-3.5" /></Button>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between border-t border-white/5 pt-2">
                                        <div className="flex items-center gap-2">
                                            <Switch
                                                checked={poster.isActive}
                                                onCheckedChange={() => handleToggleActive(poster)}
                                                disabled={loadingState[poster.id]}
                                            />
                                            <span className="text-[10px] font-black uppercase tracking-tighter text-muted-foreground">{poster.isActive ? 'Active' : 'Hidden'}</span>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-destructive hover:bg-destructive/10"
                                            onClick={() => handleDelete(poster.id)}
                                            disabled={loadingState[poster.id]}
                                        >
                                            {loadingState[poster.id] ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
