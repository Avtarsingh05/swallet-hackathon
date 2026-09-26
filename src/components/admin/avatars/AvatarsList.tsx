'use client';

import Image from 'next/image';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, doc, writeBatch, deleteDoc, updateDoc } from 'firebase/firestore';
import type { StockAvatar } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { ArrowUp, ArrowDown, Trash2, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useState, useMemo } from 'react';

export function AvatarsList() {
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const [loadingState, setLoadingState] = useState<{ [key: string]: boolean }>({});

    const avatarsRef = useMemoFirebase(() => collection(firestore, 'stockAvatars'), [firestore]);
    const { data: avatars, isLoading } = useCollection<StockAvatar>(avatarsRef);

    const sortedAvatars = useMemo(() => avatars?.sort((a, b) => a.order - b.order) || [], [avatars]);

    const setLoading = (id: string, isLoading: boolean) => {
        setLoadingState(prev => ({ ...prev, [id]: isLoading }));
    };

    const handleToggleActive = async (avatar: StockAvatar) => {
        setLoading(avatar.id, true);
        const avatarRef = doc(firestore, 'stockAvatars', avatar.id);
        try {
            await updateDoc(avatarRef, { isActive: !avatar.isActive });
            toast({ title: 'Success', description: 'Avatar status updated.' });
        } catch (error) {
            toast({ title: 'Error', description: 'Failed to update avatar status.', variant: 'destructive' });
        } finally {
            setLoading(avatar.id, false);
        }
    };

    const handleDelete = async (avatarId: string) => {
        if (!window.confirm('Are you sure you want to delete this avatar?')) return;
        setLoading(avatarId, true);
        const avatarRef = doc(firestore, 'stockAvatars', avatarId);
        try {
            await deleteDoc(avatarRef);
            toast({ title: 'Success', description: 'Avatar deleted.' });
        } catch (error) {
            toast({ title: 'Error', description: 'Failed to delete avatar.', variant: 'destructive' });
        } finally {
            setLoading(avatarId, false);
        }
    };

    const handleReorder = async (currentIndex: number, direction: 'up' | 'down') => {
        const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
        if (newIndex < 0 || newIndex >= sortedAvatars.length) return;

        const avatar1 = sortedAvatars[currentIndex];
        const avatar2 = sortedAvatars[newIndex];

        setLoading(avatar1.id, true);
        setLoading(avatar2.id, true);

        const batch = writeBatch(firestore);
        const avatar1Ref = doc(firestore, 'stockAvatars', avatar1.id);
        const avatar2Ref = doc(firestore, 'stockAvatars', avatar2.id);

        batch.update(avatar1Ref, { order: avatar2.order });
        batch.update(avatar2Ref, { order: avatar1.order });

        try {
            await batch.commit();
            toast({ title: 'Success', description: 'Avatars reordered.' });
        } catch (error) {
            toast({ title: 'Error', description: 'Failed to reorder avatars.', variant: 'destructive' });
        } finally {
            setLoading(avatar1.id, false);
            setLoading(avatar2.id, false);
        }
    };

    if (isLoading) {
        return <div className="flex justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Manage Stock Avatars</CardTitle>
                <CardDescription>Activate, deactivate, reorder, and delete existing avatars.</CardDescription>
            </CardHeader>
            <CardContent>
                {sortedAvatars.length === 0 ? (
                    <p className="text-muted-foreground text-center">No stock avatars have been uploaded yet.</p>
                ) : (
                    <div className="space-y-4">
                        {sortedAvatars.map((avatar, index) => (
                            <div key={avatar.id} className="flex items-center gap-4 p-2 border rounded-lg">
                                <div className="flex-shrink-0 w-16 h-16 relative bg-muted rounded-full overflow-hidden">
                                    <Image src={avatar.mediaUrl} alt="Avatar" layout="fill" objectFit="cover" />
                                </div>
                                <div className="flex-grow">
                                    <p className="text-xs text-muted-foreground truncate">{avatar.mediaUrl}</p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center space-x-2">
                                        <Switch
                                            checked={avatar.isActive}
                                            onCheckedChange={() => handleToggleActive(avatar)}
                                            disabled={loadingState[avatar.id]}
                                        />
                                        <span>{avatar.isActive ? 'Active' : 'Inactive'}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6"
                                            onClick={() => handleReorder(index, 'up')}
                                            disabled={index === 0 || loadingState[avatar.id]}
                                        >
                                            <ArrowUp className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6"
                                            onClick={() => handleReorder(index, 'down')}
                                            disabled={index === sortedAvatars.length - 1 || loadingState[avatar.id]}
                                        >
                                            <ArrowDown className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    <Button
                                        variant="destructive"
                                        size="icon"
                                        className="h-8 w-8"
                                        onClick={() => handleDelete(avatar.id)}
                                        disabled={loadingState[avatar.id]}
                                    >
                                        {loadingState[avatar.id] ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
