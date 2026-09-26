
'use client';

import Image from 'next/image';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, doc, writeBatch, deleteDoc, updateDoc } from 'firebase/firestore';
import { Banner } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { ArrowUp, ArrowDown, Trash2, Loader2, Video, ExternalLink } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

function getYouTubeId(url: string) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}

export function BannersList() {
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const [loadingState, setLoadingState] = useState<{ [key: string]: boolean }>({});

    const bannersRef = useMemoFirebase(() => collection(firestore, 'banners'), [firestore]);
    const { data: banners, isLoading } = useCollection<Banner>(bannersRef);

    const sortedBanners = useMemoFirebase(() => banners?.sort((a, b) => a.order - b.order) || [], [banners]);

    const setLoading = (id: string, isLoading: boolean) => {
        setLoadingState(prev => ({ ...prev, [id]: isLoading }));
    };

    const handleToggleActive = async (banner: Banner) => {
        setLoading(banner.id, true);
        const bannerRef = doc(firestore, 'banners', banner.id);
        try {
            await updateDoc(bannerRef, { isActive: !banner.isActive });
            toast({ title: 'Success', description: 'Banner status updated.' });
        } catch (error) {
            toast({ title: 'Error', description: 'Failed to update banner status.', variant: 'destructive' });
        } finally {
            setLoading(banner.id, false);
        }
    };

    const handleDelete = async (bannerId: string) => {
        setLoading(bannerId, true);
        const bannerRef = doc(firestore, 'banners', bannerId);
        try {
            await deleteDoc(bannerRef);
            toast({ title: 'Success', description: 'Banner deleted.' });
        } catch (error) {
            toast({ title: 'Error', description: 'Failed to delete banner.', variant: 'destructive' });
        } finally {
            setLoading(bannerId, false);
        }
    };

    const handleReorder = async (currentIndex: number, direction: 'up' | 'down') => {
        const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
        if (newIndex < 0 || newIndex >= sortedBanners.length) return;

        const banner1 = sortedBanners[currentIndex];
        const banner2 = sortedBanners[newIndex];

        setLoading(banner1.id, true);
        setLoading(banner2.id, true);

        const batch = writeBatch(firestore);
        const banner1Ref = doc(firestore, 'banners', banner1.id);
        const banner2Ref = doc(firestore, 'banners', banner2.id);

        batch.update(banner1Ref, { order: banner2.order });
        batch.update(banner2Ref, { order: banner1.order });

        try {
            await batch.commit();
            toast({ title: 'Success', description: 'Banners reordered.' });
        } catch (error) {
            toast({ title: 'Error', description: 'Failed to reorder banners.', variant: 'destructive' });
        } finally {
            setLoading(banner1.id, false);
            setLoading(banner2.id, false);
        }
    };

    if (isLoading) {
        return <div className="flex justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Manage Banners</CardTitle>
                <CardDescription>Activate, deactivate, reorder, and delete existing banners.</CardDescription>
            </CardHeader>
            <CardContent>
                {sortedBanners.length === 0 ? (
                    <p className="text-muted-foreground text-center">No banners have been uploaded yet.</p>
                ) : (
                    <div className="space-y-4">
                        {sortedBanners.map((banner, index) => (
                            <div key={banner.id} className="flex items-center gap-4 p-2 border rounded-lg">
                                <div className="flex-shrink-0 w-24 h-16 relative bg-muted rounded-md overflow-hidden flex items-center justify-center">
                                    {banner.mediaType === 'image' ? (
                                        <Image src={banner.mediaUrl} alt="Banner" layout="fill" objectFit="cover" />
                                    ) : banner.mediaType === 'video' ? (
                                        <video src={banner.mediaUrl} muted className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="flex flex-col items-center justify-center text-primary">
                                            <Video className="h-6 w-6" />
                                            <span className="text-[10px] font-bold">Video</span>
                                        </div>
                                    )}
                                </div>
                                <div className="flex-grow min-w-0">
                                    <p className="text-sm font-medium truncate capitalize">{banner.mediaType}</p>
                                    <p className="text-[10px] text-muted-foreground truncate">{banner.mediaUrl}</p>
                                    {banner.linkUrl && (
                                        <p className="text-[10px] text-primary flex items-center gap-1 font-bold mt-1 truncate">
                                            <ExternalLink className="h-2.5 w-2.5" />
                                            {banner.linkUrl}
                                        </p>
                                    )}
                                </div>
                                <div className="flex items-center gap-4 shrink-0">
                                    <div className="flex items-center space-x-2">
                                        <Switch
                                            checked={banner.isActive}
                                            onCheckedChange={() => handleToggleActive(banner)}
                                            disabled={loadingState[banner.id]}
                                        />
                                        <span className="text-xs hidden sm:inline">{banner.isActive ? 'Active' : 'Inactive'}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6"
                                            onClick={() => handleReorder(index, 'up')}
                                            disabled={index === 0 || loadingState[banner.id]}
                                        >
                                            <ArrowUp className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6"
                                            onClick={() => handleReorder(index, 'down')}
                                            disabled={index === sortedBanners.length - 1 || loadingState[banner.id]}
                                        >
                                            <ArrowDown className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button
                                                variant="destructive"
                                                size="icon"
                                                className="h-8 w-8"
                                                disabled={loadingState[banner.id]}
                                            >
                                                {loadingState[banner.id] ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                                            </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    This action cannot be undone. This will permanently delete this banner.
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction onClick={() => handleDelete(banner.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                                    Delete
                                                </AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

